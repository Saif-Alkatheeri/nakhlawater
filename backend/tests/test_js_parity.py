"""The phone (frontend/model.js) and the server must give identical answers.

Runs 1,000 random farms plus edge cases through both and compares every
number, start time, status and warning exactly.
"""

import asyncio
import json
import os
import random
import shutil
import subprocess
from pathlib import Path

import pytest

from app import main
from app.weather import climatology_et0, parse_open_meteo

RUNNER = Path(__file__).resolve().parents[2] / "tests-js" / "run_model.mjs"
NODE = shutil.which("node")


def _weather(et0: float, fallback: bool = False) -> dict:
    return {"et0_mm_day": et0, "past_7_days_mm_day": None, "daily": [], "source": "test", "is_fallback": fallback}


def _farm(rnd: random.Random) -> dict:
    lon, lat = rnd.uniform(53.2, 55.9), rnd.uniform(22.8, 24.5)
    w, h = rnd.uniform(0.0003, 0.01), rnd.uniform(0.0003, 0.01)
    ring = [[lon, lat], [lon + w, lat], [lon + w * rnd.uniform(0.6, 1), lat + h], [lon, lat + h]]
    return {"type": "Polygon", "coordinates": [[*ring, ring[0]]]}


def _cases() -> list[dict]:
    rnd = random.Random(2512)
    out = []
    for _ in range(1000):
        body = {
            "farm": _farm(rnd),
            "palm_count": rnd.choice([1, rnd.randint(2, 300), rnd.randint(300, 20000)]),
            "palm_size": rnd.choice(["normal", "big"]),
            "ec_w": rnd.choice([None, round(rnd.uniform(0, 30), 1), rnd.uniform(0, 30)]),
        }
        if rnd.random() < 0.85:
            body["bucket"] = {
                "bucket_l": rnd.choice([5, 10, 12.5, 20]),
                "seconds": round(rnd.uniform(2, 600), 1),
                "outlets_per_palm": rnd.randint(1, 6),
            }
            body["routine"] = {
                "minutes_per_session": rnd.choice([None, rnd.randint(1, 240), 7.5]),
                "sessions_per_week": rnd.randint(1, 14),
                "valves": rnd.choice([1, 2, 3, 4, 12, 50]),
                "start": f"{rnd.randint(0, 23):02d}:{rnd.randint(0, 59):02d}",
            }
        out.append({"body": body, "weather": _weather(round(rnd.uniform(1.5, 12), 2), rnd.random() < 0.2)})
    # The limits of the salinity and safe-range rules.
    for ec in (0, 3.5, 5.3, 8.83, 8.84, 10, 26.5, 30):
        out.append({"body": {"farm": _farm(rnd), "palm_count": 40, "ec_w": ec}, "weather": _weather(3.1)})
    return out


@pytest.mark.skipif(NODE is None and not os.environ.get("CI"), reason="Node.js is not installed")
def test_phone_and_server_give_identical_answers(monkeypatch):
    cases = _cases()
    done = subprocess.run([NODE, str(RUNNER)], input=json.dumps(cases), capture_output=True, text=True,
                          encoding="utf-8", timeout=60, check=True)
    phone = json.loads(done.stdout)
    assert len(phone) == len(cases)

    async def server(case: dict) -> dict:
        async def fixed(*_args, **_kwargs):
            return case["weather"]
        monkeypatch.setattr(main, "get_week_et0", fixed)
        return await main.analyze(main.AnalyzeRequest(**case["body"]))

    async def run_all():
        return [await server(c) for c in cases]

    statuses = set()
    for case, js, py in zip(cases, phone, asyncio.run(run_all())):
        # The app translates source texts itself, so only the list must match.
        for side in (js, py):
            side["result"]["sources"] = [s["item"] for s in side["result"]["sources"]]
        assert js == py, case
        statuses.add(py["current"]["status"] if py["current"] else None)
    assert statuses == {None, "under", "within", "over"}  # the cases cover every outcome


@pytest.mark.skipif(NODE is None and not os.environ.get("CI"), reason="Node.js is not installed")
def test_phone_reads_the_weather_like_the_server():
    from datetime import date

    rnd = random.Random(7)
    today = date(2026, 12, 8)
    data = {"daily": {
        "time": [f"2026-12-{d:02d}" for d in range(1, 15)],
        "et0_fao_evapotranspiration": [round(rnd.uniform(2, 9), 2) for _ in range(13)] + [None],
    }}
    js = "const M=require(process.argv[1]);const d=JSON.parse(process.argv[2]);" \
         "console.log(JSON.stringify([M.parseOpenMeteo(d,'2026-12-08'),...Array.from({length:12},(_,m)=>" \
         "M.typicalWeather('2026-'+String(m+1).padStart(2,'0')+'-05'))]))"
    model = RUNNER.parents[1] / "frontend" / "model.js"
    done = subprocess.run([NODE, "-e", js, str(model), json.dumps(data)], capture_output=True, text=True,
                          encoding="utf-8", timeout=30, check=True)
    live, *typical = json.loads(done.stdout)
    assert live == parse_open_meteo(data, today)
    assert typical == [climatology_et0(date(2026, m, 5)) for m in range(1, 13)]
