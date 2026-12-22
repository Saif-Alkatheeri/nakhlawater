from datetime import date

import httpx
import pytest
import respx
from fastapi.testclient import TestClient

from app import main
from app.geo import area_m2, centroid
from app.weather import OPEN_METEO_URL, WeatherCache, get_week_et0

TODAY = date(2026, 12, 8)

FAKE = {
    "daily": {
        "time": [f"2026-12-{d:02d}" for d in range(1, 15)],
        # 7 past days at 2.0, 7 coming days at 3.0
        "et0_fao_evapotranspiration": [2.0] * 7 + [3.0] * 7,
    }
}

# ~100 m x 100 m square near Liwa (about 1 ha)
SQUARE = {
    "type": "Polygon",
    "coordinates": [[
        [53.770, 23.100], [53.77098, 23.100], [53.77098, 23.1009],
        [53.770, 23.1009], [53.770, 23.100],
    ]],
}


@pytest.mark.anyio
@respx.mock
async def test_parses_forecast_mean_and_caches():
    route = respx.get(OPEN_METEO_URL).mock(return_value=httpx.Response(200, json=FAKE))
    cache = WeatherCache(":memory:")
    w = await get_week_et0(23.1, 53.77, cache=cache, today=TODAY)
    assert w["et0_mm_day"] == 3.0
    assert w["past_7_days_mm_day"] == 2.0
    assert w["is_fallback"] is False
    await get_week_et0(23.1, 53.77, cache=cache, today=TODAY)
    assert route.call_count == 1  # second call served from cache


@pytest.mark.anyio
@respx.mock
async def test_falls_back_to_climatology_when_api_down():
    respx.get(OPEN_METEO_URL).mock(side_effect=httpx.ConnectError("offline"))
    w = await get_week_et0(23.1, 53.77, today=TODAY)
    assert w["is_fallback"] is True
    assert w["et0_mm_day"] == 3.1  # December climatology


def test_area_and_centroid():
    assert area_m2(SQUARE) == pytest.approx(10_000, rel=0.02)
    lat, lon = centroid(SQUARE)
    assert lat == pytest.approx(23.10045) and lon == pytest.approx(53.77049)


@respx.mock
def test_analyze_endpoint(monkeypatch):
    respx.get(OPEN_METEO_URL).mock(return_value=httpx.Response(200, json=FAKE))
    monkeypatch.setattr(main, "_cache", WeatherCache(":memory:"))
    client = TestClient(main.app)
    assert client.get("/health").json()["status"] == "ok"
    r = client.post("/analyze", json={"farm": SQUARE, "palm_count": 120, "ec_w": 4.0})
    assert r.status_code == 200
    body = r.json()
    assert body["farm"]["area_ha"] == pytest.approx(1.0, abs=0.05)
    assert body["result"]["per_palm_l_week"]["low"] < body["result"]["per_palm_l_week"]["high"]
    assert "ec_estimated" not in body["warnings"]


@respx.mock
def test_analyze_with_bucket_test_gives_schedule_and_savings(monkeypatch):
    respx.get(OPEN_METEO_URL).mock(return_value=httpx.Response(200, json=FAKE))
    monkeypatch.setattr(main, "_cache", WeatherCache(":memory:"))
    client = TestClient(main.app)
    r = client.post("/analyze", json={
        "farm": SQUARE, "palm_count": 120, "ec_w": 4.0,
        "bucket": {"bucket_l": 10, "seconds": 60, "outlets_per_palm": 2},
        "routine": {"minutes_per_session": 60, "sessions_per_week": 7, "valves": 3, "start": "05:30"},
    })
    assert r.status_code == 200
    body = r.json()
    sched = body["schedule"]
    assert sched["palm_lpm"] == 20
    assert len(sched["slots"]) == 3 and sched["slots"][0]["start"] == "05:30"
    assert body["current"]["status"] == "over"  # 60 min x 20 L/min x 7 = 8,400 L/week
    assert body["savings"]["percent"] > 50
    assert body["savings"]["pump_hours_week_saved"] > 0


def test_analyze_rejects_bad_start_time():
    client = TestClient(main.app)
    r = client.post("/analyze", json={
        "farm": SQUARE, "palm_count": 10,
        "bucket": {"bucket_l": 10, "seconds": 60},
        "routine": {"start": "25:00"},
    })
    assert r.status_code == 422


def test_zones_endpoint_returns_status(monkeypatch):
    calls = {}

    def fake(geometry, cache=None):
        calls["farm"] = geometry
        return {"status": "ok", "image": {"date": "2026-12-06"}, "cells": None}

    monkeypatch.setattr(main.ndvi, "analyze_zones", fake)
    client = TestClient(main.app)
    r = client.post("/zones", json={"farm": SQUARE})
    assert r.status_code == 200 and r.json()["status"] == "ok"
    assert calls["farm"] == SQUARE


def test_zones_refuses_huge_farm():
    big = {"type": "Polygon", "coordinates": [[[53.0, 23.0], [53.5, 23.0], [53.5, 23.5], [53.0, 23.0]]]}
    r = TestClient(main.app).post("/zones", json={"farm": big})
    assert r.json()["status"] == "too_large"


def test_analyze_rejects_bad_polygon():
    client = TestClient(main.app)
    r = client.post("/analyze", json={"farm": {"type": "Point"}, "palm_count": 10})
    assert r.status_code == 422


def test_latest_image_endpoint(monkeypatch):
    calls = []

    def fake(lat, lon):
        calls.append((lat, lon))
        return {"status": "ok", "id": "S2X", "collection": "sentinel-2-l2a", "date": "2026-12-06"}

    monkeypatch.setattr(main.ndvi, "latest_scene", fake)
    main._latest_cache.clear()
    client = TestClient(main.app)
    r = client.get("/latest-image", params={"lat": 23.14, "lon": 53.77})
    assert r.status_code == 200 and r.json()["id"] == "S2X"
    client.get("/latest-image", params={"lat": 23.141, "lon": 53.771})   # same ~5 km area
    assert len(calls) == 1                                                 # served from cache
    assert client.get("/latest-image", params={"lat": 123, "lon": 53}).status_code == 422


# Same four corners as a square, tapped in the wrong order: an hourglass.
BOW_TIE = {"type": "Polygon", "coordinates": [[
    [53.770, 23.100], [53.771, 23.101], [53.771, 23.100], [53.770, 23.101], [53.770, 23.100]]]}


def test_crossed_outline_is_rejected():
    from app.geo import check_simple
    check_simple(SQUARE)  # a normal outline passes
    with pytest.raises(ValueError, match="crosses itself"):
        check_simple(BOW_TIE)
    client = TestClient(main.app)
    assert client.post("/analyze", json={"farm": BOW_TIE, "palm_count": 10}).status_code == 422
    assert client.post("/zones", json={"farm": BOW_TIE}).status_code == 422


@pytest.fixture
def anyio_backend():
    return "asyncio"


ITEM = "S2C_MSIL2A_20261206T070251_R063_T39QYF_20261206T102401"


@respx.mock
def test_week_tile_proxy_caches(monkeypatch):
    monkeypatch.setattr(main, "_tile_cache", main.OrderedDict())
    monkeypatch.setattr(main, "_tile_client", None)
    route = respx.get(url__startswith=main.PC_TILE_URL.split("{")[0]).mock(
        return_value=httpx.Response(200, content=b"\x89PNG fake", headers={"content-type": "image/png"})
    )
    client = TestClient(main.app)
    for _ in range(2):
        r = client.get(f"/week-tile/14/10638/7110.png?item={ITEM}")
        assert r.status_code == 200
        assert r.content == b"\x89PNG fake"
        assert "immutable" in r.headers["cache-control"]
    assert route.call_count == 1  # second request served from cache
    sent = route.calls[0].request.url
    assert sent.params["item"] == ITEM and sent.params.get_list("assets") == ["B04", "B03", "B02"]


@respx.mock
def test_week_tile_upstream_error_is_502(monkeypatch):
    monkeypatch.setattr(main, "_tile_cache", main.OrderedDict())
    monkeypatch.setattr(main, "_tile_client", None)
    respx.get(url__startswith=main.PC_TILE_URL.split("{")[0]).mock(
        return_value=httpx.Response(500, json={"detail": "boom"})
    )
    r = TestClient(main.app).get(f"/week-tile/14/10638/7110.png?item={ITEM}")
    assert r.status_code == 502


@pytest.mark.parametrize(
    "path",
    [
        "/week-tile/14/10638/7110.png?item=../../etc/passwd",
        f"/week-tile/20/1/1.png?item={ITEM}",
        f"/week-tile/14/99999/7110.png?item={ITEM}",
    ],
)
def test_week_tile_rejects_bad_requests(path):
    assert TestClient(main.app).get(path).status_code == 422


def test_analyze_rejects_unknown_palm_size():
    r = TestClient(main.app).post("/analyze", json={"farm": SQUARE, "palm_count": 10, "palm_size": "huge"})
    assert r.status_code == 422
