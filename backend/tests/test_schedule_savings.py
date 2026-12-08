import pytest

from app.savings import BucketTest, CurrentRoutine, compare, current_use_l_per_palm_week, savings
from app.schedule import build_schedule


def test_bucket_flow():
    b = BucketTest(bucket_l=10, seconds=60, outlets_per_palm=4)
    assert b.outlet_lpm == pytest.approx(10)
    assert b.palm_lpm == pytest.approx(40)


def test_bucket_rejects_zero():
    with pytest.raises(ValueError):
        BucketTest(bucket_l=10, seconds=0)


def test_current_use():
    b = BucketTest(10, 60, 1)  # 10 L/min per palm
    assert current_use_l_per_palm_week(b, CurrentRoutine(30, 7)) == pytest.approx(2100)


@pytest.mark.parametrize("cur,status", [(500, "under"), (800, "within"), (2000, "over")])
def test_compare(cur, status):
    assert compare(cur, 600, 1100) == status


def test_schedule_minutes_and_slots():
    s = build_schedule(safe_low_l_week=600, safe_high_l_week=1100, palm_lpm=10,
                       sessions_per_week=7, valves=3, start="06:00")
    # target 850 L/week / (10 L/min * 7) = 12.1 min -> rounded up to 13
    assert s["minutes_per_valve"] == 13
    assert s["min_safe_minutes"] == 9  # 600 / 70 = 8.6 -> 9
    assert [x["start"] for x in s["slots"]] == ["06:00", "06:13", "06:26"]
    assert s["ends"] == "06:39"
    assert s["actual_l_per_palm_week"] >= 600  # never below the safe minimum


def test_long_runs_round_to_five_minutes():
    s = build_schedule(safe_low_l_week=1000, safe_high_l_week=1400, palm_lpm=4, sessions_per_week=7)
    # 1200 / 28 = 42.9 -> 45
    assert s["minutes_per_valve"] == 45


def test_schedule_rejects_bad_start():
    with pytest.raises(ValueError):
        build_schedule(safe_low_l_week=1, safe_high_l_week=2, palm_lpm=1, start="6am")


def test_savings_and_pump_hours():
    s = savings(current_l_week=2100, target_l_week=850, palm_count=100,
                current_minutes=30, target_minutes=15, sessions_per_week=7, valves=2)
    assert s["percent"] == pytest.approx(59.5, abs=0.1)
    assert s["farm_m3_week"] == pytest.approx(125.0)
    assert s["pump_hours_week_now"] == 7.0
    assert s["pump_hours_week_saved"] == 3.5
