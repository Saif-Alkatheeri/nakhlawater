"""Calibration constants for the NakhlaWater model.

Every number used by the model lives here with its source, so judges,
farmers and reviewers can check each assumption. Ranges are used
wherever the literature gives a range.
"""

# --- Palm water use (mature palm, Liwa / UAE conditions) -------------------
# ICBA sap-flow measurements on UAE farms: about 60-80 L/palm/day in winter
# and about 180 L/palm/day in summer.
# Sources: Al-Muaini et al. 2019 (Agricultural Water Management);
# The National, 25 Feb 2022 (ICBA sap-flow study).
#
# We scale palm use with this week's reference evapotranspiration (ET0) by
# a "litres per mm of ET0" coefficient. Typical Liwa ET0 is ~3-3.5 mm/day
# in Dec-Jan and ~9-9.5 mm/day in Jun-Jul, so:
#   winter: 60 / 3.5 = 17   and   80 / 3.0 = 27
#   summer: 180 / 9.5 = 19   and   180 / 9.0 = 20
# A 17-24 L/mm range reproduces both the winter and summer measurements.
PALM_L_PER_MM_ET0_LOW = 17.0
PALM_L_PER_MM_ET0_HIGH = 24.0

SAP_FLOW_SOURCE = (
    "ICBA sap-flow measurements on UAE farms (Al-Muaini et al. 2019): "
    "~60-80 L/palm/day winter, ~180 L/palm/day summer"
)

# --- Date palm salt tolerance (FAO) ---------------------------------------
# FAO, Date Palm Cultivation (Y4360E), Ch. VI, Table 39 (after Arar 1975):
#   0% yield loss:  ECe 5.3, ECw 3.5, LR 7%
#   10% yield loss: ECe 8.0, ECw 5.3, LR 11%
#   50% yield loss: ECe 16,  ECw 10,  LR 21%
#   maximum drainage-water EC (ECdw): 48
# The table's LR values equal ECw / ECdw (3.5/48 = 7%, 5.3/48 = 11%,
# 10/48 = 21%), which gives our LOW leaching estimate.
# Our HIGH estimate uses the FAO-29 (Ayers & Westcot) formula
#   LR = ECw / (5 * ECe_threshold - ECw)
# with the same no-yield-loss threshold ECe = 5.3.
ECE_NO_YIELD_LOSS = 5.3
EC_DRAINAGE_MAX = 48.0
ECW_NO_YIELD_LOSS = 3.5
ECW_10PCT_YIELD_LOSS = 5.3
ECW_50PCT_YIELD_LOSS = 10.0

FAO_SALT_SOURCE = (
    "FAO Date Palm Cultivation (Y4360E), Table 39: no yield loss at "
    "ECe 5.3 / ECw 3.5 dS/m with 7% leaching"
)
FAO29_LR_SOURCE = "FAO Irrigation & Drainage Paper 29 leaching formula LR = ECw/(5*ECe - ECw)"

# Cap so the model never divides by ~0 for extreme water.
LR_MAX = 0.5

# --- Safety margin (ICBA) ---------------------------------------------------
# The ICBA date palm guideline adds a 10-25% safety factor on top of crop
# need. EAD-funded research recommends about 1.5x ETc in total, which our
# range brackets as a cross-check.
SAFETY_FACTOR_LOW = 0.10
SAFETY_FACTOR_HIGH = 0.25
ICBA_SAFETY_SOURCE = "ICBA date palm guideline: 10-25% safety factor"

# --- Default water salinity when the farm has no test --------------------
# Liwa groundwater salinity varies widely between wells (IWMI 2017, Liwa
# groundwater governance report). Without a test we use a wide regional
# range and mark it clearly as an estimate.
DEFAULT_ECW_LOW = 4.0
DEFAULT_ECW_HIGH = 8.0
DEFAULT_ECW_SOURCE = (
    "Regional estimate for Liwa wells (IWMI 2017); measure your own well "
    "water (ADAFSA test or EC meter) for a reliable result"
)

# --- Fallback weather -------------------------------------------------------
# Approximate monthly mean ET0 for Liwa (mm/day), used only if Open-Meteo
# cannot be reached. Low confidence.
LIWA_MONTHLY_ET0 = {
    1: 3.0, 2: 3.8, 3: 5.0, 4: 6.6, 5: 8.2, 6: 9.2,
    7: 9.0, 8: 8.6, 9: 7.4, 10: 5.8, 11: 4.1, 12: 3.1,
}

# --- Farm sanity checks -----------------------------------------------------
# Typical palm spacing of 7-10 m gives ~100-200 palms/ha.
MAX_REASONABLE_PALMS_PER_HA = 400
