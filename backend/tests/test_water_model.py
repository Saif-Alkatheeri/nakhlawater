import pytest

from app import constants as C
from app.water_model import leaching_fraction, palm_need_l_per_day, recommend, salinity_risk


def test_fao_table_reproduced_at_low_end():
    # FAO Table 39: ECw 3.5 -> 7%, 5.3 -> 11%, 10 -> 21%
    assert leaching_fraction(3.5).low == pytest.approx(0.07, abs=0.005)
    assert leaching_fraction(5.3).low == pytest.approx(0.11, abs=0.005)
    assert leaching_fraction(10).low == pytest.approx(0.21, abs=0.005)


def test_leaching_rises_with_salinity():
    lrs = [leaching_fraction(ec) for ec in (0, 2, 4, 6, 8, 12)]
    for a, b in zip(lrs, lrs[1:]):
        assert b.low >= a.low and b.high >= a.high


def test_leaching_capped_for_extreme_water():
    lr = leaching_fraction(40)
    assert lr.high == C.LR_MAX


def test_fresh_water_needs_no_leaching():
    lr = leaching_fraction(0)
    assert lr.low == 0 and lr.high == 0


@pytest.mark.parametrize("et0,lo,hi", [(3.3, 60, 80), (9.2, 180, 180)])
def test_palm_need_brackets_icba_sap_flow(et0, lo, hi):
    need = palm_need_l_per_day(et0)
    # The ICBA measured values must sit inside our range (winter 60-80, summer ~180)
    assert need.low <= hi and need.high >= lo


def test_recommend_ranges_are_ordered():
    r = recommend(100, 3.3, 4.0)
    for key in ("per_palm_l_day", "per_palm_l_week", "farm_l_week"):
        assert r[key]["low"] <= r[key]["high"]
    assert r["per_palm_l_week"]["low"] == pytest.approx(r["per_palm_l_day"]["low"] * 7, abs=0.5)


def test_safe_water_exceeds_bare_palm_need():
    r = recommend(1, 3.3, 4.0)
    assert r["per_palm_l_day"]["low"] > r["breakdown_l_day"]["palm_need"]["low"]
    assert r["breakdown_l_day"]["leaching"]["low"] > 0


def test_total_close_to_ead_one_point_five_x_etc():
    # EAD-funded research: about 1.5x ETc. Mid of our range should be in 1.2-1.7x.
    r = recommend(1, 5.0, 4.0)
    need_mid = sum(r["breakdown_l_day"]["palm_need"].values()) / 2
    total_mid = sum(r["per_palm_l_day"].values()) / 2
    assert 1.2 <= total_mid / need_mid <= 1.7


def test_unknown_ec_uses_default_and_low_confidence():
    r = recommend(50, 3.3)
    assert r["ecw"]["measured"] is False
    assert r["ecw"]["low"] == C.DEFAULT_ECW_LOW
    assert r["confidence"] == "low"
    assert any(s["item"] == "ecw" for s in r["sources"])


def test_measured_ec_live_weather_is_medium_confidence():
    assert recommend(50, 3.3, 3.0)["confidence"] == "medium"
    assert recommend(50, 3.3, 3.0, et0_is_fallback=True)["confidence"] == "low"


@pytest.mark.parametrize("ec,level", [(2, "ok"), (4.5, "caution"), (8, "high"), (14, "severe")])
def test_salinity_levels(ec, level):
    assert salinity_risk(ec)["level"] == level


def test_rejects_bad_input():
    with pytest.raises(ValueError):
        recommend(0, 3.0, 2.0)
    with pytest.raises(ValueError):
        recommend(10, 3.0, -1)


LIWA_YEAR = sum(C.LIWA_MONTHLY_ET0.values()) / 12 * 365


def test_normal_palms_cover_the_research_station():
    need = palm_need_l_per_day(1)
    lo, hi = need.low * LIWA_YEAR, need.high * LIWA_YEAR
    assert lo < 43_100 < hi and lo < 50_000 < hi       # Khalas, Lulu (AWM 222)
    assert hi == pytest.approx(57_300, rel=0.07)       # Shahlah: just above, see METHOD


def test_big_palms_are_centred_on_the_commercial_farm_median():
    need = palm_need_l_per_day(1, "big")
    mid = (need.low + need.high) / 2 * LIWA_YEAR
    assert mid == pytest.approx(70_000, rel=0.02)      # 10 commercial farms (AWM 223)
    assert need.low == palm_need_l_per_day(1).high     # no gap after "normal"


def test_big_palms_never_get_less_water():
    for ec in (None, 2, 5, 9):
        normal, big = recommend(10, 4.0, ec), recommend(10, 4.0, ec, palm_size="big")
        assert big["per_palm_l_week"]["low"] > normal["per_palm_l_week"]["low"]
        assert big["per_palm_l_week"]["high"] > normal["per_palm_l_week"]["high"]
        assert big["leaching_fraction"] == normal["leaching_fraction"]
    assert recommend(10, 4.0, 4)["palm_size"] == "normal"


def test_big_palms_stay_near_one_point_five_x_etc():
    r = recommend(1, 5.0, 4.0, palm_size="big")
    need_mid = sum(r["breakdown_l_day"]["palm_need"].values()) / 2
    assert 1.2 <= sum(r["per_palm_l_day"].values()) / 2 / need_mid <= 1.7
