# NakhlaWater method

This document explains every number NakhlaWater shows, where it comes from, and what it cannot tell you.
All constants live in [`backend/app/constants.py`](../backend/app/constants.py), each with its source. The app runs the same model on the phone ([`frontend/model.js`](../frontend/model.js)); a test runs 1,008 farms through both and requires identical answers.

## 1. The question

> What is the **smallest** amount of water that is still **safe** for these palms, given how salty this farm's water is?

"Safe" means two things at once:

1. The palm gets the water it transpires, so there is no drought stress.
2. Enough extra water passes through the root zone to carry the salt in the irrigation water below the roots (**leaching**). Without it, salt accumulates every week.

## 2. Palm water need

Palm water use has been measured in the UAE with sap-flow sensors: about **60–80 L/palm/day in winter** and about **180 L/palm/day in summer** (ICBA study, reported by The National, 2022). A separate four-year study measured up to **190 L/day** in mid-summer for Lulu palms on 5 dS/m water (Al-Muaini et al. 2019a).

To follow the weather week by week, we scale with the reference evapotranspiration (ET0, FAO-56 Penman-Monteith) for the farm's location, taken from Open-Meteo (the mean of the next 7 days). If the weather service cannot be reached, the app uses weather saved on the phone in the last 3 days, or typical Liwa weather for the month with **low** confidence, and says which:

```
palm need (L/day) = k × ET0 (mm/day),   k = 17–24 L per mm
```

`k` is calibrated so that typical Liwa ET0 reproduces the measured values:

| Season | Typical Liwa ET0 | k = 17 | k = 24 | Measured |
|---|---|---|---|---|
| Winter (Dec–Jan) | 3.0–3.5 mm/day | 51–60 L | 72–84 L | 60–80 L |
| Summer (Jun–Jul) | 9.0–9.5 mm/day | 153–162 L | 216–228 L | ~180 L |

### Normal and big palms

Water use follows how much light the crown catches, so big, full palms drink more. The app asks which kind the farm has.

| | k (L per mm) | Per year in typical Liwa weather | Measured |
|---|---|---|---|
| **Normal** | 17–24 | about 38,000–54,000 L | 43,100 L (Khalas), 50,000 L (Lulu), 57,300 L (Shahlah), on 5 dS/m water at a research station (Al-Muaini et al. 2019b) |
| **Big and full** | 24–38 | about 54,000–85,000 L | median **70,000 L** on 10 commercial farms in Abu Dhabi (Al-Muaini et al. 2019c) |

- Typical Liwa weather here is the app's monthly table (mean ET0 6.15 mm/day, 2,245 mm a year). 70,000 L / 2,245 mm = 31 L per mm, the middle of the "big" range.
- The **width** of the "big" range is our choice, not the paper's: it starts where "normal" ends and is the same distance above 31 as below it.
- About 10% of palms on those commercial farms used **more than 100,000 L**. The "big" range does not cover them.
- We read the abstracts of these three papers, not the full texts.

**Before 23 December 2026 the app had only the "normal" range**, so it could have advised too little water for a farm with big palms.

This is for **mature palms**. Young palms need less; that is not modelled yet.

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

  The ICBA date palm guide (2023) gives this same formula for surface irrigation. It also gives one for drip systems, `ECw / (2 × max ECe)`, which asks for less washing. We keep the surface formula for the high end, to be careful.

Applied water must then be `need / (1 − LR)`. LR is capped at 50%.

If the farm has no water test, we use **ECw 4–8 dS/m** (about 2,600–5,100 ppm). **This range is our own choice**, not a figure from a report. The IWMI report on Liwa (2016, p. 40–41) describes farms from about 1,000 ppm to over 22,000 ppm, and says farms with only date palms are mostly in areas above 5,000 ppm (p. 38). Such a farm can be saltier than our range, so a water test matters. Without one, the result is labelled as an estimate and confidence drops to **low**.

## 4. Safety margin

The ICBA date palm guide (2023) says to use a **10–25%** safety factor under saline conditions, as a buffer in case watering is not regularly adjusted to the weather. The low end of our range uses 10% and the high end 25%.

## 5. Putting it together

```
low  = (k_low  × ET0) / (1 − LR_low)  × 1.10
high = (k_high × ET0) / (1 − LR_high) × 1.25
```

**Cross-check:** all three Al-Muaini et al. papers recommend 1.5 × crop need (25% for safety and 25% for leaching). The first puts the saving at 25–50% of current practice; that is their result, not ours. The middle of our range typically falls at 1.3–1.5 × need. A test checks that it stays within 1.2–1.7×.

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

## 8. Satellite check (relative only)

Sentinel-2 L2A imagery (10 m, a new pass every ~5 days) is read from Microsoft Planetary Computer, which is free and needs no key. Only the farm's small window is downloaded.

1. **Image choice:** the newest scene with < 20% cloud. Scenes up to 10 days old are labelled *recent*; 11–30 days old, *older*. If there is none within 30 days, there is no satellite view, and the water estimate uses weather only.
2. **Several dates combined:** up to 3 clear dates from the 12 days up to the newest, on the same Sentinel-2 tile (so the pixels line up exactly), are combined per pixel with the **median**. Over Liwa a clear pass arrives every 2–5 days. On a real Liwa farm, single dates swung between NDVI 0.47 and 0.63 because of dust, haze and thin cloud, while the farm itself did not change. The median of 3 dates removes such one-day outliers, and a pixel clouded on one date is filled from the others. The app shows the date range used.
3. **NDVI** = (NIR − Red) / (NIR + Red) from bands B08 and B04. The pixel values are corrected for the +1000 offset Sentinel-2 has added since processing baseline 04.00 (2022); without that correction NDVI is badly compressed. Cloud, cloud-shadow and no-data pixels are removed using the scene classification band (SCL).
4. **Edge pixels skipped:** a 10 m pixel on the outline is partly sand from outside the farm and would look falsely weak. Only pixels lying fully inside the farm (centre ≥ 5 m from the outline) are used, unless that leaves fewer than 12 pixels or under 40% of the farm, e.g. on a very narrow plot.
5. **Zones:** the farm is split into ~30 m cells (3 × 3 pixels), clipped to the outline. A cell counts as **weaker** only if it is both ≥ 0.05 NDVI and ≥ 15% below the **farm's own median**; **stronger** uses the same rule upwards. Small noise is never flagged.
6. **Sparse farms:** if the farm median NDVI is below 0.12, no zones are drawn. The app says instead that little green canopy is visible: the farm may be young, sparse or not irrigated, or the outline may be wrong.
7. **Trend:** the current combined view is compared with a view about a month earlier (25–45 days), combined the same way from up to 3 dates, using **exactly the same pixels** in both periods. A change of ±0.03 counts as greener or less green. Combining the earlier period matters: using one date there produced a false "less green" alarm on a real Liwa farm, because that date was an outlier.

**Background map photo.** The detailed photo under the farm outline is Esri World Imagery (Maxar). Esri serves different photos at different zoom levels: in Liwa the zoom-17 photo is the newest (2024, WorldView-3, 31 cm), while zoom 18 is an older photo (2019–2023). The app therefore only zooms into a sharper photo if it is **at least as new**, and shows the photo's month and year on the map. The photo is only for drawing the outline; the green/orange zones always come from this week's Sentinel-2 images.

**What a weaker zone can mean.** A 10 m pixel holds one or two palm crowns plus what is under them. Grass or fodder under the palms raises NDVI, and gaps or bare sand lower it. A "weaker" zone can therefore be weak palms, missing palms, or simply no ground cover, and the app says so: orange means *look here first*, never *these palms are sick*. The owner's walk-through is the ground truth, and our field tests record whether the orange zones match what the owner sees.

NDVI is **never converted into litres**: 10 m pixels mix palm canopy with sand. The satellite only tells the owner *where to look first* (drippers, hoses, soil), and always shows the image date.

## 9. Limitations

- Research values come mostly from 2016–2022 studies and vary between farms. That is why results are ranges.
- Very large palms (over about 85,000 L a year) may need more than the app says. The one-valve trial and soil check are there to catch this.
- Mature palms only. Soil type, intercrops and young offshoots are not modelled yet.
- The water-salinity default is a wide regional estimate. **Measure the water you irrigate with.**
- The efficiency of the irrigation system is not a separate step, although the ICBA guide includes it. The bucket test measures the water that reaches the palm, so losses in the pipes are already left out, but evaporation from wet soil is not counted separately.
- Leaching assumes the drainage below the root zone is adequate. Waterlogged or crusted soils need expert advice.
- Results are estimates and do not replace advice from ADAFSA extension services or an agronomist.

## Sources

- ICBA, 2023, *How much water do date palms need?* (date palm guide): https://www.biosaline.org/sites/default/files/2023-11/date-palm-guideline.pdf
- FAO, *Date Palm Cultivation*, Ch. VI, Tables 38–39: https://www.fao.org/3/Y4360E/y4360e0a.htm
- Ayers & Westcot, *Water quality for agriculture*, FAO Irrigation & Drainage Paper 29
- Al-Muaini et al. 2019a, *Irrigation management with saline groundwater of a date palm cultivar in the hyper-arid UAE*, Agricultural Water Management 211, 123–131: https://doi.org/10.1016/j.agwat.2018.09.042
- Al-Muaini et al. 2019b, *Water requirements for irrigation with saline groundwater of three date-palm cultivars*, Agricultural Water Management 222, 213–220: https://doi.org/10.1016/j.agwat.2019.05.022
- Al-Muaini et al. 2019c, *Water use and irrigation requirements for date palms on commercial farms in the hyper-arid UAE*, Agricultural Water Management 223, 105702: https://doi.org/10.1016/j.agwat.2019.105702
- ICBA sap-flow study, The National, 2022: https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms
- Fragaszy and McDonnell, IWMI, December 2016, *Oasis at a Crossroads: Agriculture and Groundwater in Liwa*: https://gw-mena.iwmi.org/wp-content/uploads/sites/3/2017/04/Rep.15-Groundwater-governance-in-Liwa-oasis-report_final_cover.pdf
- Open-Meteo, FAO-56 reference evapotranspiration: https://open-meteo.com/
- Copernicus Sentinel-2 L2A, via Microsoft Planetary Computer: https://planetarycomputer.microsoft.com/dataset/sentinel-2-l2a
