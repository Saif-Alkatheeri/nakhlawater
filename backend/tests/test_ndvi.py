from datetime import date

import numpy as np
import pytest

from app.ndvi import (
    SceneMeta,
    classify_cells,
    farm_key,
    select_previous,
    select_scene,
    to_ndvi,
    trend_direction,
)

TODAY = date(2026, 12, 8)


def s(day, cloud=1.0, id_=None):
    d = date.fromisoformat(day)
    return SceneMeta(id_ or day, d, cloud)


def test_select_newest_recent_scene():
    scene, fresh = select_scene([s("2026-12-01"), s("2026-12-06"), s("2026-11-21")], TODAY)
    assert scene.day == date(2026, 12, 6) and fresh == "recent"


def test_select_skips_cloudy_and_marks_older():
    scene, fresh = select_scene([s("2026-12-06", cloud=60), s("2026-11-20")], TODAY)
    assert scene.day == date(2026, 11, 20) and fresh == "older"


def test_select_none_when_too_old():
    scene, fresh = select_scene([s("2026-10-01")], TODAY)
    assert scene is None and fresh == "none"


def test_previous_scene_about_a_month_earlier():
    prev = select_previous([s("2026-11-26"), s("2026-11-01"), s("2026-10-10")], date(2026, 12, 6))
    assert prev.day == date(2026, 11, 1)


def test_ndvi_applies_boa_offset():
    # Reflectance red 0.05, nir 0.30 -> NDVI 0.714 only if the +1000 offset is removed
    red = np.array([[1500]], dtype="uint16")
    nir = np.array([[4000]], dtype="uint16")
    assert to_ndvi(red, nir)[0, 0] == pytest.approx(0.25 / 0.35, abs=1e-3)


def _farm(values):
    ndvi = np.array(values, dtype="float32")
    return ndvi, np.ones_like(ndvi, dtype=bool)


def test_classify_flags_weaker_and_stronger_cells():
    # 6x6 farm in 2x2-pixel cells: one weak corner, one strong corner, rest typical
    base = np.full((6, 6), 0.40, dtype="float32")
    base[0:2, 0:2] = 0.20   # weaker
    base[4:6, 4:6] = 0.60   # stronger
    ndvi, valid = base, np.ones_like(base, dtype=bool)
    res = classify_cells(ndvi, valid, cell_px=2)
    assert res["status"] == "ok"
    by_pos = {(c["row"], c["col"]): c["cls"] for c in res["cells"]}
    assert by_pos[(0, 0)] == "weaker"
    assert by_pos[(4, 4)] == "stronger"
    assert by_pos[(2, 2)] == "typical"


def test_small_noise_is_not_flagged():
    rng = np.random.default_rng(0)
    ndvi = 0.4 + rng.normal(0, 0.01, (9, 9)).astype("float32")
    res = classify_cells(ndvi, np.ones_like(ndvi, dtype=bool), cell_px=3)
    assert all(c["cls"] == "typical" for c in res["cells"])


def test_sparse_farm_is_reported_not_zoned():
    ndvi, valid = _farm(np.full((9, 9), 0.08))
    assert classify_cells(ndvi, valid)["status"] == "sparse"


def test_cloud_masked_pixels_are_ignored():
    ndvi = np.full((6, 6), 0.4, dtype="float32")
    ndvi[0:3, 0:3] = 0.0           # would be "weaker" ...
    valid = np.ones_like(ndvi, dtype=bool)
    valid[0:3, 0:3] = False        # ... but it is cloud, so it is dropped
    res = classify_cells(ndvi, valid, cell_px=3)
    assert all(c["cls"] == "typical" for c in res["cells"])
    assert len(res["cells"]) == 3


def test_trend_direction():
    assert trend_direction(0.40, 0.35) == "greener"
    assert trend_direction(0.30, 0.35) == "less_green"
    assert trend_direction(0.35, 0.34) == "stable"
    assert trend_direction(0.35, None) is None


def test_cells_are_clipped_to_farm_and_shares_sum_to_100():
    from affine import Affine
    from rasterio.crs import CRS

    from app.ndvi import area_shares, cells_to_geojson

    # 10 m grid in UTM 39N; farm covers only the left half of a 2-cell row
    tr = Affine(10, 0, 500000, 0, -10, 2560000)
    crs = CRS.from_epsg(32639)
    from rasterio.warp import transform_geom
    farm_utm = {"type": "Polygon", "coordinates": [[[500000, 2560000], [500045, 2560000],
                                                     [500045, 2559970], [500000, 2559970], [500000, 2560000]]]}
    farm = transform_geom(crs, "EPSG:4326", farm_utm)
    cells = [
        {"row": 0, "col": 0, "rows": 3, "cols": 3, "ndvi": 0.2, "diff": -0.1, "cls": "weaker"},
        {"row": 0, "col": 3, "rows": 3, "cols": 3, "ndvi": 0.4, "diff": 0.0, "cls": "typical"},
    ]
    fc = cells_to_geojson(cells, {"transform": tr, "crs": crs}, farm)
    areas = [f["properties"]["area_m2"] for f in fc["features"]]
    assert areas[0] == pytest.approx(900, rel=0.02)   # full 30x30 cell inside
    assert areas[1] == pytest.approx(450, rel=0.02)   # clipped to 15x30
    shares = area_shares(fc)
    assert shares["weaker"] == 67 and sum(shares.values()) == 100


def test_farm_key_stable():
    g = {"type": "Polygon", "coordinates": [[[53.1, 23.1], [53.2, 23.1], [53.2, 23.2], [53.1, 23.1]]]}
    assert farm_key(g) == farm_key(g) and len(farm_key(g)) == 16
