"""Turn a weekly water target into a simple valve schedule for the farm worker.

The recommendation is the MIDDLE of the safe range (the range reflects
uncertainty in the research), and the card also gives the shortest safe time,
below which salt starts to build up in the root zone.
"""

from __future__ import annotations

import math
from datetime import datetime, timedelta

def _round_minutes(x: float) -> int:
    """Round UP to a time a worker can follow: whole minutes below 30, else 5-minute steps."""
    step = 1 if x < 30 else 5
    return int(math.ceil(x / step) * step)


def minutes_per_session(l_per_palm_week: float, palm_lpm: float, sessions_per_week: int) -> float:
    if palm_lpm <= 0 or sessions_per_week <= 0:
        raise ValueError("flow and sessions must be positive")
    return l_per_palm_week / (palm_lpm * sessions_per_week)


def build_schedule(
    *,
    safe_low_l_week: float,
    safe_high_l_week: float,
    palm_lpm: float,
    sessions_per_week: int = 7,
    valves: int = 1,
    start: str = "06:00",
) -> dict:
    if valves < 1 or valves > 50:
        raise ValueError("valves must be 1-50")
    try:
        t0 = datetime.strptime(start, "%H:%M")
    except ValueError as e:
        raise ValueError("start must be HH:MM") from e

    target_l = (safe_low_l_week + safe_high_l_week) / 2
    run_min = _round_minutes(minutes_per_session(target_l, palm_lpm, sessions_per_week))
    # Shortest safe time: round UP so we never suggest under-leaching.
    min_safe = math.ceil(minutes_per_session(safe_low_l_week, palm_lpm, sessions_per_week))
    min_safe = min(min_safe, run_min)

    slots = []
    t = t0
    for v in range(1, valves + 1):
        slots.append({"valve": v, "start": t.strftime("%H:%M"), "minutes": run_min})
        t += timedelta(minutes=run_min)

    return {
        "sessions_per_week": sessions_per_week,
        "minutes_per_valve": run_min,
        "min_safe_minutes": min_safe,
        "target_l_per_palm_week": round(target_l, 1),
        "actual_l_per_palm_week": round(run_min * palm_lpm * sessions_per_week, 1),
        "slots": slots,
        "ends": t.strftime("%H:%M"),
    }
