"""Bucket test -> flow, current use, and savings versus the safe range.

The 1-minute bucket test: hold a bucket of known size under one outlet
(dripper, bubbler or hose) and time how long it takes to fill. That gives
litres per minute per outlet without any meter.

Assumptions (stated in the UI):
- every palm has the same number of outlets with similar flow;
- valves (zones) run one at a time, so pump hours = sum of valve run times.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class BucketTest:
    bucket_l: float
    seconds: float
    outlets_per_palm: int = 1

    def __post_init__(self) -> None:
        if self.bucket_l <= 0 or self.seconds <= 0 or self.outlets_per_palm <= 0:
            raise ValueError("bucket size, seconds and outlets per palm must be positive")

    @property
    def outlet_lpm(self) -> float:
        return self.bucket_l / self.seconds * 60

    @property
    def palm_lpm(self) -> float:
        return self.outlet_lpm * self.outlets_per_palm


@dataclass(frozen=True)
class CurrentRoutine:
    minutes_per_session: float
    sessions_per_week: int = 7

    def __post_init__(self) -> None:
        if self.minutes_per_session <= 0 or not 1 <= self.sessions_per_week <= 14:
            raise ValueError("minutes must be positive and sessions 1-14 per week")


def current_use_l_per_palm_week(bucket: BucketTest, routine: CurrentRoutine) -> float:
    return bucket.palm_lpm * routine.minutes_per_session * routine.sessions_per_week


def compare(current_l_week: float, safe_low: float, safe_high: float) -> str:
    """'under' risks salt build-up, 'over' wastes water, 'within' is fine."""
    if current_l_week < safe_low:
        return "under"
    if current_l_week > safe_high:
        return "over"
    return "within"


def savings(
    *,
    current_l_week: float,
    target_l_week: float,
    palm_count: int,
    current_minutes: float,
    target_minutes: float,
    sessions_per_week: int,
    valves: int,
) -> dict:
    saved_l = current_l_week - target_l_week
    pump_h_now = valves * current_minutes * sessions_per_week / 60
    pump_h_new = valves * target_minutes * sessions_per_week / 60
    return {
        "per_palm_l_week": round(saved_l, 1),
        "percent": round(100 * saved_l / current_l_week, 1) if current_l_week > 0 else 0.0,
        "farm_m3_week": round(saved_l * palm_count / 1000, 1),
        "pump_hours_week_now": round(pump_h_now, 1),
        "pump_hours_week_new": round(pump_h_new, 1),
        "pump_hours_week_saved": round(pump_h_now - pump_h_new, 1),
    }
