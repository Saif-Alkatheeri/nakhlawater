# NakhlaWater method

This document explains every number NakhlaWater shows, where it comes from, and what it cannot tell you.
All constants live in [`backend/app/constants.py`](../backend/app/constants.py), each with its source.

## 1. The question

> What is the **smallest** amount of water that is still **safe** for these palms, given how salty this farm's water is?

"Safe" means two things at once:

1. The palm gets the water it transpires, so there is no drought stress.
2. Enough extra water passes through the root zone to carry the salt in the irrigation water below the roots (**leaching**). Without it, salt accumulates every week.

## 2. Palm water need

Palm water use was measured directly on UAE farms with sap-flow sensors: about **60–80 L/palm/day in winter** and about **180 L/palm/day in summer** (ICBA; Al-Muaini et al. 2019).

To follow the weather week by week, we scale with the reference evapotranspiration (ET0, FAO-56 Penman-Monteith) for the farm's location, taken from Open-Meteo:

```
palm need (L/day) = k × ET0 (mm/day),   k = 17–24 L per mm
```

`k` is calibrated so that typical Liwa ET0 reproduces the measured values:

| Season | Typical Liwa ET0 | k = 17 | k = 24 | Measured |
|---|---|---|---|---|
| Winter (Dec–Jan) | 3.0–3.5 mm/day | 51–60 L | 72–84 L | 60–80 L |
| Summer (Jun–Jul) | 9.0–9.5 mm/day | 153–162 L | 216–228 L | ~180 L |

This is a **mature palm**. Young palms need less; that is not modelled yet.

## 3. Leaching (salt washing)

The leaching requirement LR is the fraction of applied water that must drain below the root zone.

- **Low estimate:** FAO date palm table (FAO *Date Palm Cultivation*, Table 39, after Arar 1975). Its LR values equal `ECw / ECdw` with a maximum drainage-water EC of 48 dS/m:

  | ECw (dS/m) | Yield loss | LR in table | ECw / 48 |
  |---|---|---|---|
  | 3.5 | 0% | 7% | 7.3% |
  | 5.3 | 10% | 11% | 11.0% |
  | 10 | 50% | 21% | 20.8% |

- **High estimate:** the FAO Irrigation & Drainage Paper 29 formula, using the same no-yield-loss soil threshold `ECe = 5.3 dS/m`:

  ```
  LR = ECw / (5 × ECe − ECw)
  ```

Applied water must then be `need / (1 − LR)`. LR is capped at 50%.

If the farm has no water test, we use a regional range of **ECw 4–8 dS/m** (Liwa wells vary widely; IWMI 2017). The result is then labelled as an estimate and confidence drops to **low**.

## 4. Safety margin

The ICBA date palm guideline adds a **10–25%** safety factor. The low end of our range uses 10% and the high end 25%.

## 5. Putting it together

```
low  = (k_low  × ET0) / (1 − LR_low)  × 1.10
high = (k_high × ET0) / (1 − LR_high) × 1.25
```

**Cross-check:** EAD-funded research recommends about 1.5 × crop need, including leaching. The middle of our range typically falls at 1.3–1.5 × need. A test checks that it stays within 1.2–1.7×.

### Worked example

ET0 = 4.2 mm/day (a December week), ECw = 5.2 dS/m:

| | Low | High |
|---|---|---|
| Palm need | 17 × 4.2 = 71.4 L | 24 × 4.2 = 100.8 L |
| LR | 5.2 / 48 = 10.8% | 5.2 / (26.5 − 5.2) = 24.4% |
| With leaching | 71.4 / 0.892 = 80.1 L | 100.8 / 0.756 = 133.4 L |
| With safety margin | × 1.10 = **88 L/day** | × 1.25 = **167 L/day** |
| Per week | **620 L** | **1,170 L** |

The app shows this as about 600–1,200 L per palm per week. Results are rounded to avoid false precision.

## 6. From litres to minutes: the bucket test

Most Liwa farms have no water meter. Instead, the farmer holds a bucket of known size under one outlet (dripper, bubbler or hose) and times how long it takes to fill:

```
outlet flow (L/min) = bucket litres / seconds × 60
palm flow (L/min)   = outlet flow × outlets per palm
minutes per valve   = target litres per week / (palm flow × days per week)
```

- **Target** = middle of the safe range, rounded **up** to whole minutes below 30 minutes and to 5-minute steps above.
- **Shortest safe time** = the low end of the range, rounded up. The worker card shows it as "never less than X min".
- **Assumptions:** each valve waters the same number of palms, and valves run one after another (pump hours = sum of valve times).

Example: a 10 L bucket filled in 75 s with 2 drippers per palm gives 16 L/min per palm. For 892 L/week over 7 days that is 7.96 min, so the card says **8 minutes per valve**, never less than **6**.

## 7. Current use and savings

If the farmer enters today's minutes per valve, NakhlaWater computes current litres per palm per week and compares them with the safe range:

- **over:** more than needed; water can be cut safely
- **within:** already inside the safe range
- **under:** below the safe minimum; salt may be accumulating (shown as a warning)

Savings are reported as % water, m³ per week for the whole farm, and **pump hours per week**. Many owners don't pay for the groundwater itself, but they do pay for pump energy and maintenance.

## 8. Satellite (planned, 15 Dec)

Sentinel-2 NDVI will be used **only for relative comparison**, to flag zones of the farm that look weaker than the rest and to track the trend. It will not be used for absolute litres, because 10 m pixels mix palm canopy with sand. The image date will always be shown.

## 9. Limitations

- Research values come mostly from 2016–2022 studies and vary between farms. That is why results are ranges.
- Mature palms only. Soil type, intercrops and young offshoots are not modelled yet.
- The water-salinity default is a wide regional estimate. **Measure your own well.**
- Leaching assumes the drainage below the root zone is adequate. Waterlogged or crusted soils need expert advice.
- Results are estimates and do not replace advice from ADAFSA extension services or an agronomist.

## Sources

- ICBA, *Date palm guideline*: https://iiqp.biosaline.org/sites/default/files/2023-11/date-palm-guideline.pdf
- FAO, *Date Palm Cultivation*, Ch. VI, Tables 38–39: https://www.fao.org/3/Y4360E/y4360e0a.htm
- Ayers & Westcot, *Water quality for agriculture*, FAO Irrigation & Drainage Paper 29
- Al-Muaini et al. 2019, *Agricultural Water Management*: https://www.sciencedirect.com/science/article/abs/pii/S0378377419305438
- ICBA sap-flow study, The National, 2022: https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms
- IWMI, *Groundwater governance in Liwa oasis*, 2017: https://gw-mena.iwmi.org/wp-content/uploads/sites/3/2017/04/Rep.15-Groundwater-governance-in-Liwa-oasis-report_final_cover.pdf
- Open-Meteo, FAO-56 reference evapotranspiration: https://open-meteo.com/
