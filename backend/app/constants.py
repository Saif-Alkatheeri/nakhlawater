"""Calibration constants for the NakhlaWater model.

Every number used by the model lives here with its source, so judges,
farmers and reviewers can check each assumption. Ranges are used
wherever the literature gives a range.
"""

# --- Palm water use (mature palm, Liwa / UAE conditions) -------------------
# Sap-flow measurements in the UAE: about 60-80 L/palm/day in winter and
# about 180 L/palm/day in summer (ICBA study, reported by The National,
# 25 Feb 2022). Cross-check: Al-Muaini et al. 2019a (Agricultural Water
# Management 211, 123-131) measured up to 190 L/day in mid-summer for Lulu
# palms on 5 dS/m water.
#
# We scale palm use with this week's reference evapotranspiration (ET0) by
# a "litres per mm of ET0" coefficient. Typical Liwa ET0 is ~3-3.5 mm/day
# in Dec-Jan and ~9-9.5 mm/day in Jun-Jul, so:
#   winter: 60 / 3.5 = 17   and   80 / 3.0 = 27
#   summer: 180 / 9.5 = 19   and   180 / 9.0 = 20
# A 17-24 L/mm range reproduces both the winter and summer measurements.
PALM_L_PER_MM_ET0_LOW = 17.0
PALM_L_PER_MM_ET0_HIGH = 24.0

# Over a year of typical Liwa weather (mean ET0 6.15 mm/day) 17-24 L/mm gives
# about 38,000-54,000 L per palm. Research-station palms used 43,100 L
# (Khalas), 50,000 L (Lulu) and 57,300 L (Shahlah): Al-Muaini et al. 2019b,
# Agricultural Water Management 222, 213-220.
#
# BIG palms drink more. On 10 commercial farms in Abu Dhabi the median palm
# used 70,000 L a year, about twice the authors' research station, because
# water use follows how much light the crown catches (Al-Muaini et al. 2019c,
# Agricultural Water Management 223, 105702). 70,000 L / (6.15 x 365) = 31 L
# per mm, so the "big" range is centred on 31 and starts where normal ends.
# About 10% of palms on those farms used over 100,000 L; this range does not
# cover them (it ends at about 85,000 L).
PALM_L_PER_MM_ET0 = {
    "normal": (PALM_L_PER_MM_ET0_LOW, PALM_L_PER_MM_ET0_HIGH),
    "big": (24.0, 38.0),
}

SAP_FLOW_SOURCE = (
    "Sap-flow measurements in the UAE: ~60-80 L/palm/day winter, ~180 L/palm/day summer "
    "(ICBA study, 2022); up to 190 L/day in mid-summer (Al-Muaini et al. 2019, AWM 211)"
)
BIG_PALM_SOURCE = (
    "Big palms on 10 commercial Abu Dhabi farms: median 70,000 L/palm/year, about twice a "
    "research station (Al-Muaini et al. 2019, AWM 223, 105702)"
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
# Liwa groundwater salinity varies widely between wells: about 1,000 to over
# 22,000 ppm on farms described by IWMI (2016, p. 40-41). Without a test we use
# 4-8 dS/m. That range is our own choice, and is always marked as an estimate.
DEFAULT_ECW_LOW = 4.0
DEFAULT_ECW_HIGH = 8.0
DEFAULT_ECW_SOURCE = (
    "Our estimate for Liwa, where wells vary widely (IWMI 2016); measure the "
    "irrigation water (ADAFSA test or EC meter) for a reliable result"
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
