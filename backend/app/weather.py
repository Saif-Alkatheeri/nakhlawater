"""This week's reference evapotranspiration (ET0) from Open-Meteo, with a cache.

Open-Meteo is free and needs no API key. ET0 is FAO-56 Penman-Monteith
(`et0_fao_evapotranspiration`, mm/day). We use the mean of the next 7 days
for the plan, and also return the past 7 days for context.
If the API cannot be reached we fall back to Liwa monthly climatology and say so.
"""

from __future__ import annotations

import json
import sqlite3
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import httpx

from . import constants as C

OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"
UAE_TZ = timezone(timedelta(hours=4), "GST")  # UAE: fixed UTC+4, no daylight saving
CACHE_TTL_S = 6 * 3600
DEFAULT_DB = Path(__file__).resolve().parent.parent / "data" / "cache.sqlite"


class WeatherCache:
    """Tiny SQLite key -> JSON cache with a time-to-live. Also used for satellite results."""

    def __init__(self, path: Path | str = DEFAULT_DB, table: str = "et0", ttl_s: int = CACHE_TTL_S):
        if not table.isidentifier():
            raise ValueError("bad table name")
        self.path = Path(path)
        self.table = table
        self.ttl_s = ttl_s
        if str(path) != ":memory:":
            self.path.parent.mkdir(parents=True, exist_ok=True)
        self._db = sqlite3.connect(str(path), check_same_thread=False)
        self._db.execute(
            f"CREATE TABLE IF NOT EXISTS {table} (key TEXT PRIMARY KEY, fetched REAL, payload TEXT)"
        )

    def get(self, key: str) -> dict | None:
        row = self._db.execute(f"SELECT fetched, payload FROM {self.table} WHERE key=?", (key,)).fetchone()
        if row and time.time() - row[0] < self.ttl_s:
            return json.loads(row[1])
        return None

    def put(self, key: str, payload: dict) -> None:
        self._db.execute(
            f"INSERT OR REPLACE INTO {self.table} VALUES (?, ?, ?)",
            (key, time.time(), json.dumps(payload)),
        )
        self._db.commit()


def _cache_key(lat: float, lon: float, today: date) -> str:
    # ~1 km grid is plenty: Open-Meteo's model grid is coarser than that.
    return f"{lat:.2f},{lon:.2f},{today.isoformat()}"


def climatology_et0(today: date) -> dict:
    et0 = C.LIWA_MONTHLY_ET0[today.month]
    return {
        "et0_mm_day": et0,
        "past_7_days_mm_day": None,
        "daily": [],
        "source": "Approximate Liwa monthly climatology (weather service unreachable)",
        "is_fallback": True,
    }


def _mean(values: list[float | None]) -> float | None:
    vals = [v for v in values if v is not None]
    return sum(vals) / len(vals) if vals else None


def parse_open_meteo(data: dict, today: date) -> dict:
    days = data["daily"]["time"]
    et0 = data["daily"]["et0_fao_evapotranspiration"]
    past = [v for d, v in zip(days, et0) if d < today.isoformat()]
    coming = [(d, v) for d, v in zip(days, et0) if d >= today.isoformat()][:7]
    coming_mean = _mean([v for _, v in coming])
    if coming_mean is None:
        raise ValueError("no forecast ET0 values")
    return {
        "et0_mm_day": round(coming_mean, 2),
        "past_7_days_mm_day": round(m, 2) if (m := _mean(past)) is not None else None,
        "daily": [{"date": d, "et0": v} for d, v in coming],
        "source": "Open-Meteo forecast, FAO-56 reference ET0, mean of next 7 days",
        "is_fallback": False,
    }


async def get_week_et0(
    lat: float,
    lon: float,
    *,
    cache: WeatherCache | None = None,
    client: httpx.AsyncClient | None = None,
    today: date | None = None,
) -> dict:
    today = today or datetime.now(UAE_TZ).date()
    key = _cache_key(lat, lon, today)
    if cache and (hit := cache.get(key)):
        return hit

    params = {
        "latitude": round(lat, 4),
        "longitude": round(lon, 4),
        "daily": "et0_fao_evapotranspiration",
        "past_days": 7,
        "forecast_days": 7,
        "timezone": "Asia/Dubai",
    }
    own_client = client is None
    client = client or httpx.AsyncClient(timeout=10)
    try:
        resp = await client.get(OPEN_METEO_URL, params=params)
        resp.raise_for_status()
        result = parse_open_meteo(resp.json(), today)
    except (httpx.HTTPError, KeyError, ValueError):
        return climatology_et0(today)
    finally:
        if own_client:
            await client.aclose()

    if cache:
        cache.put(key, result)
    return result
