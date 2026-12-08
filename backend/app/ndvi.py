"""Sentinel-2 satellite view of the farm: which zones look weaker than the rest.

RELATIVE ONLY. 10 m pixels mix palm canopy with sand, so NDVI is never turned
into litres. We only compare parts of the same farm with each other (and the
farm with itself a month earlier) to tell the owner where to look first.

Data: Sentinel-2 L2A from Microsoft Planetary Computer (free, no key).
Only the farm's small window is read from the cloud-optimised GeoTIFFs.
"""

from __future__ import annotations

import hashlib
import json
import warnings
from dataclasses import dataclass
from datetime import date, datetime, timedelta

import numpy as np

STAC_URL = "https://planetarycomputer.microsoft.com/api/stac/v1"
COLLECTION = "sentinel-2-l2a"
MAX_CLOUD = 20          # % scene cloud cover
RECENT_DAYS = 10        # "recent" image, per project rule
MAX_AGE_DAYS = 30       # older than this: no satellite view
TREND_GAP_DAYS = (25, 45)
CELL_PX = 3             # 3 x 3 pixels of 10 m = ~30 m cells
MIN_CELL_PX = 3         # valid pixels needed inside a cell
SPARSE_NDVI = 0.12      # farm median below this: little green canopy
REL_DIFF = 0.05         # absolute NDVI difference to call a cell weaker/stronger
REL_FRAC = 0.15         # ... and at least 15% different from the farm median
TREND_DIFF = 0.03
COMPOSITE_MAX = 3       # combine up to 3 clear dates ...
COMPOSITE_DAYS = 12     # ... from the 12 days up to the newest, so one dusty or hazy day can't fake a weak zone
EDGE_BUFFER_M = 5       # half a pixel: skip edge pixels that mix the farm with sand outside
# Baseline 04.00+ (since 2022) L2A reflectance = (DN - 1000) / 10000
BOA_OFFSET = 1000
# Scene classification classes to drop: no data, saturated, dark/shadow,
# cloud shadow, medium/high cloud, cirrus.
SCL_BAD = (0, 1, 2, 3, 8, 9, 10)

# rasterio's geometry_mask warns about its own scratch raster even though we pass
# the transform explicitly (masks verified pixel-exact); keep the logs clean.
warnings.filterwarnings("ignore", message="Dataset has no geotransform", module="rasterio")

SOURCE = "Copernicus Sentinel-2 L2A via Microsoft Planetary Computer (NDVI, 10 m), relative comparison only"


# ---------------------------------------------------------------------------
# Pure logic (unit-tested, no network)
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class SceneMeta:
    id: str
    day: date
    cloud: float
    tile: str = ""   # MGRS tile: scenes on the same tile share one pixel grid


def select_scene(scenes: list[SceneMeta], today: date) -> tuple[SceneMeta | None, str]:
    """Newest clear scene; 'recent' if <= 10 days old, 'older' if <= 30, else none."""
    ok = [s for s in scenes if s.cloud < MAX_CLOUD and 0 <= (today - s.day).days <= MAX_AGE_DAYS]
    if not ok:
        return None, "none"
    # Farms near a tile edge appear on two tiles: prefer the one with more clear dates.
    per_tile = {t: sum(1 for s in ok if s.tile == t) for t in {s.tile for s in ok}}
    best = max(ok, key=lambda s: (s.day, per_tile[s.tile], -s.cloud))
    return best, "recent" if (today - best.day).days <= RECENT_DAYS else "older"


def select_previous(scenes: list[SceneMeta], current: date, tile: str | None = None) -> SceneMeta | None:
    """A clear scene about a month before the current one, for the trend.
    Prefers the same tile, so the same pixels can be compared."""
    lo, hi = TREND_GAP_DAYS
    ok = [s for s in scenes if s.cloud < MAX_CLOUD and lo <= (current - s.day).days <= hi]
    if not ok:
        return None
    target = (lo + hi) / 2
    return min(ok, key=lambda s: (tile is not None and s.tile != tile,
                                  abs((current - s.day).days - target), s.cloud))


def select_composite(scenes: list[SceneMeta], newest: SceneMeta) -> list[SceneMeta]:
    """The newest scene plus up to COMPOSITE_MAX-1 earlier clear dates on the same
    tile (same pixel grid) within COMPOSITE_DAYS. One scene per date, newest first."""
    picked = {newest.day: newest}
    for s in sorted(scenes, key=lambda s: (s.day, -s.cloud), reverse=True):
        if len(picked) >= COMPOSITE_MAX:
            break
        gap = (newest.day - s.day).days
        if s.tile == newest.tile and s.cloud < MAX_CLOUD and 0 < gap <= COMPOSITE_DAYS and s.day not in picked:
            picked[s.day] = s
    return sorted(picked.values(), key=lambda s: s.day, reverse=True)


def composite(ndvis: list[np.ndarray], valids: list[np.ndarray]) -> tuple[np.ndarray, np.ndarray]:
    """Per-pixel median over the dates where that pixel was clear. A single
    dusty, hazy or partly cloudy date then can't make a zone look weak."""
    stack = np.stack([np.where(v & np.isfinite(n), n, np.nan) for n, v in zip(ndvis, valids)])
    valid = np.isfinite(stack).any(axis=0)
    out = np.full(stack.shape[1:], np.nan, dtype="float32")
    if valid.any():
        out[valid] = np.nanmedian(stack[:, valid], axis=0)
    return out, valid


def pick_core(inside: np.ndarray, core: np.ndarray) -> np.ndarray:
    """Use only pixels fully inside the farm (core) unless that leaves too few,
    e.g. on a very narrow farm; then fall back to all pixels inside."""
    n_in, n_core = int(inside.sum()), int(core.sum())
    return core if n_core >= max(12, 0.4 * n_in) else inside


def to_ndvi(red_dn: np.ndarray, nir_dn: np.ndarray) -> np.ndarray:
    red = (red_dn.astype("float32") - BOA_OFFSET) / 10000
    nir = (nir_dn.astype("float32") - BOA_OFFSET) / 10000
    with np.errstate(divide="ignore", invalid="ignore"):
        ndvi = (nir - red) / (nir + red)
    ndvi[~np.isfinite(ndvi)] = np.nan
    return np.clip(ndvi, -1, 1)


def classify_cells(ndvi: np.ndarray, valid: np.ndarray, cell_px: int = CELL_PX) -> dict:
    """Split the farm into cells and label each relative to the farm's own median."""
    v = valid & np.isfinite(ndvi)
    if v.sum() == 0:
        return {"status": "no_valid_pixels", "median": None, "cells": []}
    median = float(np.median(ndvi[v]))
    rows, cols = ndvi.shape
    cells = []
    for r0 in range(0, rows, cell_px):
        for c0 in range(0, cols, cell_px):
            sub_v = v[r0:r0 + cell_px, c0:c0 + cell_px]
            n = int(sub_v.sum())
            if n < MIN_CELL_PX:
                continue
            mean = float(ndvi[r0:r0 + cell_px, c0:c0 + cell_px][sub_v].mean())
            diff = mean - median
            frac = diff / median if median > 0 else 0.0
            if diff <= -REL_DIFF and frac <= -REL_FRAC:
                cls = "weaker"
            elif diff >= REL_DIFF and frac >= REL_FRAC:
                cls = "stronger"
            else:
                cls = "typical"
            cells.append({"row": r0, "col": c0, "rows": cell_px, "cols": cell_px,
                          "ndvi": round(mean, 3), "diff": round(diff, 3), "cls": cls})
    if median < SPARSE_NDVI:
        status = "sparse"
    elif len(cells) < 4:
        status = "too_small"
    else:
        status = "ok"
    return {"status": status, "median": round(median, 3), "cells": cells}


def trend_direction(now_median: float | None, before_median: float | None) -> str | None:
    if now_median is None or before_median is None:
        return None
    d = now_median - before_median
    if d >= TREND_DIFF:
        return "greener"
    if d <= -TREND_DIFF:
        return "less_green"
    return "stable"


def farm_key(geometry: dict) -> str:
    coords = [[round(x, 5), round(y, 5)] for x, y in geometry["coordinates"][0]]
    return hashlib.sha1(json.dumps(coords).encode()).hexdigest()[:16]


# ---------------------------------------------------------------------------
# Network / raster I/O
# ---------------------------------------------------------------------------

GDAL_ENV = {
    "GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR",
    "GDAL_HTTP_TIMEOUT": "20",
    "GDAL_HTTP_MAX_RETRY": "2",
    "CPL_VSIL_CURL_ALLOWED_EXTENSIONS": ".tif",
}


def search_scenes(geometry: dict, today: date, days_back: int = MAX_AGE_DAYS + TREND_GAP_DAYS[1] + 5):
    import planetary_computer as pc
    from pystac_client import Client

    cat = Client.open(STAC_URL, modifier=pc.sign_inplace)
    # Privacy: search with a coarse box (rounded outward to 0.01°, ~1 km) instead of
    # sending the farm's exact outline to the catalogue.
    import math
    xs = [p[0] for p in geometry["coordinates"][0]]
    ys = [p[1] for p in geometry["coordinates"][0]]
    bbox = (math.floor(min(xs) * 100) / 100, math.floor(min(ys) * 100) / 100,
            math.ceil(max(xs) * 100) / 100, math.ceil(max(ys) * 100) / 100)
    search = cat.search(
        collections=[COLLECTION],
        bbox=bbox,
        datetime=f"{today - timedelta(days=days_back)}/{today}",
        query={"eo:cloud_cover": {"lt": MAX_CLOUD}},
        sortby=[{"field": "datetime", "direction": "desc"}],
        max_items=40,
    )
    items = {}
    for it in search.items():
        items[it.id] = it
    metas = [SceneMeta(it.id, it.datetime.date(), float(it.properties.get("eo:cloud_cover", 100)),
                       str(it.properties.get("s2:mgrs_tile", ""))) for it in items.values()]
    return items, metas


def latest_scene(lat: float, lon: float, today: date | None = None) -> dict:
    """Newest clear scene over a point, for the 'this week' map background.
    Uses the same coarse ~1 km box as the zone search (privacy)."""
    from datetime import timezone

    today = today or datetime.now(timezone(timedelta(hours=4))).date()
    d = 0.001
    g = {"type": "Polygon", "coordinates": [[[lon - d, lat - d], [lon + d, lat - d], [lon + d, lat + d],
                                             [lon - d, lat + d], [lon - d, lat - d]]]}
    try:
        _, metas = search_scenes(g, today, days_back=MAX_AGE_DAYS)
    except Exception as e:
        return {"status": "unavailable", "reason": type(e).__name__}
    scene, freshness = select_scene(metas, today)
    if scene is None:
        return {"status": "no_image"}
    return {"status": "ok", "id": scene.id, "collection": COLLECTION, "date": scene.day.isoformat(),
            "age_days": (today - scene.day).days, "cloud_pct": round(scene.cloud, 1), "freshness": freshness}


def read_farm(item, geometry: dict) -> tuple[np.ndarray, np.ndarray, dict]:
    """NDVI window around the farm, validity mask (inside polygon, not cloud) and its transform."""
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.features import geometry_mask
    from rasterio.transform import array_bounds
    from rasterio.warp import transform_geom
    from rasterio.windows import from_bounds

    with rasterio.Env(**GDAL_ENV):
        with rasterio.open(item.assets["B04"].href) as r4, rasterio.open(item.assets["B08"].href) as r8:
            g = transform_geom("EPSG:4326", r4.crs, geometry)
            xs = [p[0] for p in g["coordinates"][0]]
            ys = [p[1] for p in g["coordinates"][0]]
            bounds = (min(xs) - 10, min(ys) - 10, max(xs) + 10, max(ys) + 10)
            win = from_bounds(*bounds, r4.transform).round_offsets().round_lengths()
            red = r4.read(1, window=win, boundless=True, fill_value=0)
            nir = r8.read(1, window=win, boundless=True, fill_value=0)
            tr = r4.window_transform(win)
            crs = r4.crs
        inside = geometry_mask([g], out_shape=red.shape, transform=tr, invert=True)
        # Pixels whose centre is at least half a pixel from the outline lie fully
        # inside the farm; edge pixels are part sand and would look falsely weak.
        from shapely.geometry import mapping, shape
        shrunk = shape(g).buffer(-EDGE_BUFFER_M)
        core = (geometry_mask([mapping(shrunk)], out_shape=red.shape, transform=tr, invert=True)
                if not shrunk.is_empty else np.zeros_like(inside))
        valid = pick_core(inside, core) & (red > 0) & (nir > 0)
        if "SCL" in item.assets:
            with rasterio.open(item.assets["SCL"].href) as rs:
                # Same ground area as the 10 m window, resampled from the 20 m SCL band.
                west, south, east, north = array_bounds(red.shape[0], red.shape[1], tr)
                swin = from_bounds(west, south, east, north, rs.transform)
                scl = rs.read(1, window=swin, out_shape=red.shape, boundless=True, fill_value=0,
                              resampling=Resampling.nearest)
            valid &= ~np.isin(scl, SCL_BAD)
    return to_ndvi(red, nir), valid, {"transform": tr, "crs": crs}


def cells_to_geojson(cells: list[dict], georef: dict, farm: dict) -> dict:
    """Cell squares clipped to the farm outline, back in lon/lat."""
    from rasterio.transform import xy
    from rasterio.warp import transform_geom
    from shapely.geometry import box, mapping, shape

    tr, crs = georef["transform"], georef["crs"]
    farm_proj = shape(transform_geom("EPSG:4326", crs, farm))
    feats = []
    for c in cells:
        x0, y0 = xy(tr, c["row"], c["col"], offset="ul")
        x1, y1 = xy(tr, c["row"] + c["rows"], c["col"] + c["cols"], offset="ul")
        clipped = box(min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1)).intersection(farm_proj)
        if clipped.is_empty or clipped.area < 1:
            continue
        g = transform_geom(crs, "EPSG:4326", mapping(clipped), precision=6)
        feats.append({"type": "Feature", "geometry": g,
                      "properties": {"cls": c["cls"], "ndvi": c["ndvi"], "diff": c["diff"],
                                     "area_m2": round(clipped.area)}})
    return {"type": "FeatureCollection", "features": feats}


def area_shares(fc: dict) -> dict:
    """Share of the farm area in each class, in % (weighted by clipped cell area)."""
    tot = sum(f["properties"]["area_m2"] for f in fc["features"]) or 1
    return {k: round(100 * sum(f["properties"]["area_m2"] for f in fc["features"]
                               if f["properties"]["cls"] == k) / tot)
            for k in ("weaker", "typical", "stronger")}


def analyze_zones(geometry: dict, today: date | None = None, cache=None) -> dict:
    """Full satellite view for one farm. Never raises: returns a status instead."""
    from datetime import timezone

    today = today or datetime.now(timezone(timedelta(hours=4))).date()
    try:
        items, metas = search_scenes(geometry, today)
    except Exception as e:  # network / service problem
        return {"status": "unavailable", "reason": type(e).__name__, "source": SOURCE}

    scene, freshness = select_scene(metas, today)
    if scene is None:
        return {"status": "no_image", "source": SOURCE}

    key = f"v3:{farm_key(geometry)}:{scene.id}"
    if cache and (hit := cache.get(key)):
        return hit

    try:
        from concurrent.futures import ThreadPoolExecutor

        used = select_composite(metas, scene)
        prev = select_previous(metas, used[-1].day, tile=scene.tile)
        # The month-earlier view is combined the same way: one odd date must
        # not raise a false "less green" alarm (seen on a real Liwa farm).
        prev_used = select_composite(metas, prev) if prev is not None else []
        to_read = used + prev_used
        with ThreadPoolExecutor(max_workers=len(to_read)) as pool:
            reads = list(pool.map(lambda s: read_farm(items[s.id], geometry), to_read))
        shape0 = reads[0][0].shape
        # Same tile = same grid; anything else is skipped rather than misaligned.
        pairs = [(s, r) for s, r in zip(used, reads) if r[0].shape == shape0]
        used = [s for s, _ in pairs]
        cur = [r for _, r in pairs]
        georef = cur[0][2]
        ndvi, valid = composite([r[0] for r in cur], [r[1] for r in cur])
        res = classify_cells(ndvi, valid)
        trend = None
        prev_pairs = [(s, r) for s, r in zip(prev_used, reads[-len(prev_used):])] if prev_used else []
        same_grid = [(s, r) for s, r in prev_pairs if s.tile == scene.tile and r[0].shape == shape0]
        if same_grid:
            # Compare the very same pixels in both periods.
            p_ndvi, p_valid = composite([r[0] for _, r in same_grid], [r[1] for _, r in same_grid])
            both = valid & p_valid
            now_med = float(np.median(ndvi[both])) if both.any() else None
            p_med = float(np.median(p_ndvi[both])) if both.any() else None
            trend = {
                "previous_date": same_grid[0][0].day.isoformat(),
                "previous_dates": [s.day.isoformat() for s, _ in same_grid],
                "previous_median": round(p_med, 3) if p_med is not None else None,
                "direction": trend_direction(now_med, p_med),
            }
    except Exception as e:
        return {"status": "unavailable", "reason": type(e).__name__, "source": SOURCE}

    if res["status"] == "no_valid_pixels":
        return {"status": "no_image", "source": SOURCE}
    counts = {k: sum(1 for c in res["cells"] if c["cls"] == k) for k in ("weaker", "typical", "stronger")}
    cells_fc = cells_to_geojson(res["cells"], georef, geometry) if res["status"] == "ok" else None
    confidence = "medium" if freshness == "recent" and res["status"] == "ok" else "low"
    out = {
        "status": res["status"],
        "image": {
            "id": scene.id,
            "date": scene.day.isoformat(),
            "age_days": (today - scene.day).days,
            "cloud_pct": round(scene.cloud, 1),
            "freshness": freshness,
            # All dates combined into this view (newest first).
            "dates": [s.day.isoformat() for s in used],
        },
        "edge_pixels_skipped": True,
        "farm_ndvi_median": res["median"],
        "trend": trend,
        "counts": counts,
        "area_pct": area_shares(cells_fc) if cells_fc else None,
        "cells": cells_fc,
        "confidence": confidence,
        "source": SOURCE,
    }
    if cache:
        cache.put(key, out)
    return out
