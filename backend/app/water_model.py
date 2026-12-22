"""Minimum SAFE water for date palms: palm need + leaching + safety margin.

Pure functions, no I/O, so the method is easy to test and audit.
All results are low/high ranges: we never claim more precision than the
underlying research supports.
"""

from __future__ import annotations

from dataclasses import dataclass

from . import constants as C


@dataclass(frozen=True)
class Range:
    low: float
    high: float

    def __post_init__(self) -> None:
        if self.low > self.high:
            raise ValueError(f"low ({self.low}) > high ({self.high})")

    def scale(self, k: float) -> "Range":
        return Range(self.low * k, self.high * k)

    def rounded(self, ndigits: int = 1) -> dict:
        return {"low": round(self.low, ndigits), "high": round(self.high, ndigits)}


def palm_need_l_per_day(et0_mm_day: float, palm_size: str = "normal") -> Range:
    """Water a mature palm transpires per day at this ET0 (calibrated to UAE measurements)."""
    if et0_mm_day < 0:
        raise ValueError("ET0 cannot be negative")
    k_low, k_high = C.PALM_L_PER_MM_ET0[palm_size]
    return Range(k_low * et0_mm_day, k_high * et0_mm_day)


def _lr_fao_table(ecw: float) -> float:
    """LR = ECw / ECdw, which reproduces FAO Table 39 (7% at ECw 3.5)."""
    return min(ecw / C.EC_DRAINAGE_MAX, C.LR_MAX)


def _lr_fao29(ecw: float) -> float:
    """LR = ECw / (5*ECe_t - ECw), FAO-29 formula with the date palm threshold."""
    denom = 5 * C.ECE_NO_YIELD_LOSS - ecw
    if denom <= 0:
        return C.LR_MAX
    return min(ecw / denom, C.LR_MAX)


def leaching_fraction(ecw_low: float, ecw_high: float | None = None) -> Range:
    """Leaching fraction range for water with salinity ECw (dS/m).

    The low end uses the gentler FAO-table method at the lowest ECw; the high end
    uses the stricter FAO-29 formula at the highest ECw.
    """
    if ecw_high is None:
        ecw_high = ecw_low
    if ecw_low < 0 or ecw_high < ecw_low:
        raise ValueError("ECw must be >= 0 and low <= high")
    return Range(_lr_fao_table(ecw_low), _lr_fao29(ecw_high))


def salinity_risk(ecw_high: float) -> dict:
    """Plain-language risk level based on FAO yield-loss thresholds for water EC."""
    if ecw_high <= C.ECW_NO_YIELD_LOSS:
        return {"level": "ok", "key": "salinity_ok"}
    if ecw_high <= C.ECW_10PCT_YIELD_LOSS:
        return {"level": "caution", "key": "salinity_caution"}
    if ecw_high <= C.ECW_50PCT_YIELD_LOSS:
        return {"level": "high", "key": "salinity_high"}
    return {"level": "severe", "key": "salinity_severe"}


def recommend(
    palm_count: int,
    et0_mm_day: float,
    ecw: float | None = None,
    *,
    palm_size: str = "normal",
    et0_source: str = "",
    et0_is_fallback: bool = False,
) -> dict:
    """Minimum safe irrigation for one farm for the coming week."""
    if palm_count <= 0:
        raise ValueError("palm_count must be positive")

    ecw_measured = ecw is not None
    if ecw_measured:
        if ecw < 0:
            raise ValueError("ECw cannot be negative")
        ecw_range = Range(ecw, ecw)
    else:
        ecw_range = Range(C.DEFAULT_ECW_LOW, C.DEFAULT_ECW_HIGH)

    need = palm_need_l_per_day(et0_mm_day, palm_size)
    lr = leaching_fraction(ecw_range.low, ecw_range.high)

    # Low path: lower need, gentler leaching, smaller safety margin.
    low_with_leach = need.low / (1 - lr.low)
    low_total = low_with_leach * (1 + C.SAFETY_FACTOR_LOW)
    # High path: higher need, stricter leaching, larger safety margin.
    high_with_leach = need.high / (1 - lr.high)
    high_total = high_with_leach * (1 + C.SAFETY_FACTOR_HIGH)

    per_palm_day = Range(low_total, high_total)
    leaching_l = Range(low_with_leach - need.low, high_with_leach - need.high)
    safety_l = Range(low_total - low_with_leach, high_total - high_with_leach)

    if et0_is_fallback or not ecw_measured:
        confidence = "low"
    else:
        confidence = "medium"  # becomes "high" only after on-farm validation

    sources = [
        {"item": "palm_need_big", "source": C.BIG_PALM_SOURCE} if palm_size == "big"
        else {"item": "palm_need", "source": C.SAP_FLOW_SOURCE},
        {"item": "et0", "source": et0_source or "reference evapotranspiration (FAO-56)"},
        {"item": "leaching", "source": f"{C.FAO_SALT_SOURCE}; {C.FAO29_LR_SOURCE}"},
        {"item": "safety", "source": C.ICBA_SAFETY_SOURCE},
    ]
    if not ecw_measured:
        sources.append({"item": "ecw", "source": C.DEFAULT_ECW_SOURCE})

    return {
        "palm_count": palm_count,
        "palm_size": palm_size,
        "et0_mm_day": round(et0_mm_day, 2),
        "ecw": {**ecw_range.rounded(), "measured": ecw_measured},
        "leaching_fraction": lr.rounded(3),
        "per_palm_l_day": per_palm_day.rounded(),
        "per_palm_l_week": per_palm_day.scale(7).rounded(),
        "farm_l_week": per_palm_day.scale(7 * palm_count).rounded(0),
        "farm_m3_week": per_palm_day.scale(7 * palm_count / 1000).rounded(1),
        "breakdown_l_day": {
            "palm_need": need.rounded(),
            "leaching": leaching_l.rounded(),
            "safety": safety_l.rounded(),
        },
        "salinity": salinity_risk(ecw_range.high),
        "confidence": confidence,
        "sources": sources,
    }

