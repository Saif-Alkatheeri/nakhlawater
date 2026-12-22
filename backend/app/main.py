"""NakhlaWater API.

Run locally:  uvicorn app.main:app --reload   (from the backend folder)
Then open http://127.0.0.1:8000/ for the map.
"""

from __future__ import annotations

import re
from collections import OrderedDict
from pathlib import Path
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import constants as C
from . import ndvi
from .geo import area_m2, centroid, check_simple
from .savings import BucketTest, CurrentRoutine, compare, current_use_l_per_palm_week, savings
from .schedule import build_schedule
from .water_model import recommend
from .weather import WeatherCache, get_week_et0

app = FastAPI(title="NakhlaWater", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # public, read-only advisory API; no cookies or auth
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

_cache = WeatherCache()
_zones_cache = WeatherCache(table="zones", ttl_s=24 * 3600)
MAX_ZONES_AREA_M2 = 500 * 10_000  # 500 ha: keeps satellite reads small


class BucketIn(BaseModel):
    bucket_l: float = Field(..., gt=0, le=100)
    seconds: float = Field(..., gt=0, le=3600)
    outlets_per_palm: int = Field(1, ge=1, le=50)


class RoutineIn(BaseModel):
    minutes_per_session: float | None = Field(None, gt=0, le=600)
    sessions_per_week: int = Field(7, ge=1, le=14)
    valves: int = Field(1, ge=1, le=50)
    start: str = Field("06:00", pattern=r"^([01]\d|2[0-3]):[0-5]\d$")


class AnalyzeRequest(BaseModel):
    farm: dict = Field(..., description="GeoJSON Polygon geometry of the farm (lon/lat)")
    palm_count: int = Field(..., gt=0, le=100_000)
    ec_w: float | None = Field(None, ge=0, le=60, description="Irrigation water EC in dS/m")
    palm_size: Literal["normal", "big"] = "normal"
    bucket: BucketIn | None = None
    routine: RoutineIn = RoutineIn()


class ZonesRequest(BaseModel):
    farm: dict = Field(..., description="GeoJSON Polygon geometry of the farm (lon/lat)")


@app.post("/zones")
def zones(req: ZonesRequest) -> dict:
    """Sentinel-2 relative zones. Sync on purpose: FastAPI runs it in a worker thread,
    so a slow satellite read never blocks /analyze."""
    try:
        check_simple(req.farm)
        area = area_m2(req.farm)
        centroid(req.farm)
    except (ValueError, TypeError, KeyError, IndexError) as e:
        raise HTTPException(status_code=422, detail=f"Invalid farm polygon: {e}") from e
    if area > MAX_ZONES_AREA_M2:
        return {"status": "too_large", "source": ndvi.SOURCE}
    return ndvi.analyze_zones(req.farm, cache=_zones_cache)


_latest_cache: dict[str, tuple[float, dict]] = {}


@app.get("/latest-image")
def latest_image(lat: float, lon: float) -> dict:
    """Newest clear Sentinel-2 scene near a point, for the 'This week' map
    background (farms newer than the detailed photo). Cached ~6 h per ~5 km."""
    import time

    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        raise HTTPException(status_code=422, detail="lat/lon out of range")
    key = f"{round(lat * 20) / 20}:{round(lon * 20) / 20}"
    hit = _latest_cache.get(key)
    if hit and time.time() - hit[0] < 6 * 3600:
        return hit[1]
    out = ndvi.latest_scene(lat, lon)
    if out.get("status") == "ok":
        _latest_cache[key] = (time.time(), out)
    return out


PC_TILE_URL = (
    "https://planetarycomputer.microsoft.com/api/data/v1/item/tiles/WebMercatorQuad/{z}/{x}/{y}@1x"
)
# Red/green/blue bands stretched for bright desert. The ready-made "visual"
# image saturates on Liwa sand and looks almost white. 1000 = the Sentinel-2
# offset since 2022; 5500 keeps the brightest dunes.
PC_TILE_PARAMS = [
    ("collection", "sentinel-2-l2a"),
    ("assets", "B04"),
    ("assets", "B03"),
    ("assets", "B02"),
    ("rescale", "1000,5500"),
    ("color_formula", "Saturation 1.2"),
    ("nodata", "0"),
    ("format", "png"),
]
S2_ITEM_RE = re.compile(r"^S2[ABCD]_MSIL2A_\d{8}T\d{6}_R\d{3}_T\d{2}[A-Z]{3}_\d{8}T\d{6}$")
_tile_cache: OrderedDict[str, bytes] = OrderedDict()
TILE_CACHE_MAX = 400  # ~100 KB each, ~40 MB at most
_tile_client: httpx.AsyncClient | None = None


@app.get("/week-tile/{z}/{x}/{y}.png")
async def week_tile(z: int, x: int, y: int, item: str) -> Response:
    """'This week' background tiles, passed through from Planetary Computer.

    Going through our own server means the map still works in browsers or
    networks that block planetarycomputer.microsoft.com (ad and tracker
    blockers, some managed networks). A scene never changes, so tiles are
    cached here and in the browser."""
    if not S2_ITEM_RE.match(item) or not (8 <= z <= 16) or not (0 <= x < 2**z and 0 <= y < 2**z):
        raise HTTPException(status_code=422, detail="bad tile request")
    key = f"{item}/{z}/{x}/{y}"
    data = _tile_cache.get(key)
    if data is None:
        global _tile_client
        if _tile_client is None or _tile_client.is_closed:
            # One shared client keeps the connection open: no new TLS
            # handshake for each of the ~20 tiles a screen needs.
            _tile_client = httpx.AsyncClient(
                timeout=25, limits=httpx.Limits(max_connections=12, max_keepalive_connections=12)
            )
        try:
            r = await _tile_client.get(
                PC_TILE_URL.format(z=z, x=x, y=y), params=[("item", item), *PC_TILE_PARAMS]
            )
        except httpx.HTTPError as e:
            raise HTTPException(status_code=502, detail="satellite tile service unreachable") from e
        if r.status_code != 200 or not r.headers.get("content-type", "").startswith("image/"):
            raise HTTPException(status_code=502, detail=f"satellite tile service: {r.status_code}")
        data = r.content
        _tile_cache[key] = data
        while len(_tile_cache) > TILE_CACHE_MAX:
            _tile_cache.popitem(last=False)
    else:
        _tile_cache.move_to_end(key)
    return Response(
        content=data,
        media_type="image/png",
        headers={"Cache-Control": "public, max-age=604800, immutable"},
    )


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "version": app.version}


@app.post("/analyze")
async def analyze(req: AnalyzeRequest) -> dict:
    try:
        check_simple(req.farm)
        area = area_m2(req.farm)
        lat, lon = centroid(req.farm)
    except (ValueError, TypeError, KeyError, IndexError) as e:
        raise HTTPException(status_code=422, detail=f"Invalid farm polygon: {e}") from e

    weather = await get_week_et0(lat, lon, cache=_cache)
    result = recommend(
        req.palm_count,
        weather["et0_mm_day"],
        req.ec_w,
        palm_size=req.palm_size,
        et0_source=weather["source"],
        et0_is_fallback=weather["is_fallback"],
    )

    area_ha = area / 10_000
    warnings = []
    if area_ha > 0 and req.palm_count / area_ha > C.MAX_REASONABLE_PALMS_PER_HA:
        warnings.append("palm_density_high")
    if not result["ecw"]["measured"]:
        warnings.append("ec_estimated")
    if weather["is_fallback"]:
        warnings.append("weather_fallback")

    schedule = current = saved = None
    if req.bucket:
        bucket = BucketTest(req.bucket.bucket_l, req.bucket.seconds, req.bucket.outlets_per_palm)
        rt = req.routine
        wk = result["per_palm_l_week"]
        schedule = build_schedule(
            safe_low_l_week=wk["low"],
            safe_high_l_week=wk["high"],
            palm_lpm=bucket.palm_lpm,
            sessions_per_week=rt.sessions_per_week,
            valves=rt.valves,
            start=rt.start,
        )
        schedule["palm_lpm"] = round(bucket.palm_lpm, 2)
        schedule["outlet_lpm"] = round(bucket.outlet_lpm, 2)
        if rt.minutes_per_session:
            routine = CurrentRoutine(rt.minutes_per_session, rt.sessions_per_week)
            cur_l = current_use_l_per_palm_week(bucket, routine)
            current = {
                "l_per_palm_week": round(cur_l, 1),
                "status": compare(cur_l, wk["low"], wk["high"]),
                "minutes_per_session": rt.minutes_per_session,
            }
            saved = savings(
                current_l_week=cur_l,
                target_l_week=schedule["actual_l_per_palm_week"],
                palm_count=req.palm_count,
                current_minutes=rt.minutes_per_session,
                target_minutes=schedule["minutes_per_valve"],
                sessions_per_week=rt.sessions_per_week,
                valves=rt.valves,
            )
            if current["status"] == "under":
                warnings.append("under_leaching")

    return {
        "schedule": schedule,
        "current": current,
        "savings": saved,
        "farm": {
            "area_ha": round(area_ha, 2),
            "centroid": {"lat": round(lat, 5), "lon": round(lon, 5)},
            "palms_per_ha": round(req.palm_count / area_ha) if area_ha > 0 else None,
        },
        "weather": weather,
        "result": result,
        "warnings": warnings,
    }


_frontend = Path(__file__).resolve().parents[2] / "frontend"
if _frontend.is_dir():
    app.mount("/", StaticFiles(directory=_frontend, html=True), name="frontend")
