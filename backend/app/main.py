"""NakhlaWater API.

Run locally:  uvicorn app.main:app --reload   (from the backend folder)
Then open http://127.0.0.1:8000/ for the map.
"""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import constants as C
from .geo import area_m2, centroid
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


class AnalyzeRequest(BaseModel):
    farm: dict = Field(..., description="GeoJSON Polygon geometry of the farm (lon/lat)")
    palm_count: int = Field(..., gt=0, le=100_000)
    ec_w: float | None = Field(None, ge=0, le=60, description="Irrigation water EC in dS/m")


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "version": app.version}


@app.post("/analyze")
async def analyze(req: AnalyzeRequest) -> dict:
    try:
        area = area_m2(req.farm)
        lat, lon = centroid(req.farm)
    except (ValueError, TypeError, KeyError, IndexError) as e:
        raise HTTPException(status_code=422, detail=f"Invalid farm polygon: {e}") from e

    weather = await get_week_et0(lat, lon, cache=_cache)
    result = recommend(
        req.palm_count,
        weather["et0_mm_day"],
        req.ec_w,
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

    return {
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
