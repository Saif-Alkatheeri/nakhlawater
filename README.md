# NakhlaWater 🌴💧

**The least water that is still safe for your date palms.**

NakhlaWater is a free irrigation advisor for date palm farms in Liwa oasis (Al Dhafra, Abu Dhabi). It needs no sensors or other hardware.
Built for the Tatweer Hackathon Edition 2, Track 1: Environment ("Protecting Al Dhafra's water and nature").

![First working result: a 20 ha Liwa palm farm drawn on satellite imagery, with this week's safe water range](docs/first-result.jpg)

## The problem

UAE field studies found farms applying roughly 1.5–3× the palms' real water use. Date palm irrigation is about a third of Abu Dhabi's groundwater use, and Liwa's aquifer is falling and getting saltier.

The obvious fix, "use less water", has a trap. **Liwa well water is saline.** If you give a palm only what it drinks, the salt in that water stays in the root zone and the soil gets saltier every week. Too much water wastes the aquifer; too little salts the soil.

## What NakhlaWater does

It finds the **minimum safe water** for each farm:

```
safe water = palm need  +  salt-washing (leaching) water  +  safety margin
```

| Part | How it is calculated | Source |
|---|---|---|
| Palm need | UAE-measured palm water use (sap flow) scaled by this week's reference evapotranspiration (ET0). Calibrated so that winter and summer ET0 reproduce the measured ~60–80 L/palm/day (winter) and ~180 L/palm/day (summer). | ICBA sap flow (Al-Muaini et al. 2019); Open-Meteo FAO-56 ET0 |
| Salt washing | Leaching requirement from the water's salinity (EC). Low end: FAO date palm table (7% at ECw 3.5 dS/m, 11% at 5.3, 21% at 10). High end: FAO-29 formula `LR = ECw / (5·ECe − ECw)` with the date palm no-yield-loss threshold ECe = 5.3 dS/m. | FAO Date Palm Cultivation, Table 39; FAO Irrigation & Drainage Paper 29 |
| Safety margin | 10–25% | ICBA date palm guideline |

Results are always **ranges**, never single numbers, and every number shows its source and a **confidence level**.
Total water lands close to the ~1.5× crop need recommended by EAD-funded research, which serves as a cross-check.
All constants and their citations are in [`backend/app/constants.py`](backend/app/constants.py).

## What works now (Check-in 2, 10 Dec 2026)

- Draw your farm on satellite imagery, enter the palm count and the well-water salinity (EC in dS/m, or TDS in ppm).
- Live weekly ET0 for the farm's location from Open-Meteo, with a 6-hour cache. If the service is down, the app falls back to Liwa monthly climatology and says so.
- Safe water per palm per day and per week, plus a whole-farm m³ figure, all as ranges.
- A breakdown of palm need, salt washing and safety margin.
- A salinity warning based on FAO yield-loss thresholds, and a plain-language "Why not less?" explanation.
- If the salinity is unknown, a regional estimate is used, marked clearly, and confidence drops to "low".
- 21 automated tests (water model, weather parsing, cache, fallback, API).

## Roadmap

| By | What |
|---|---|
| 15 Dec | Sentinel-2 satellite view to flag weaker zones of the farm (relative comparison only, with image date) · 1-minute bucket test to measure current use → water and pump-cost savings · worker schedule card shareable on WhatsApp · **tested with real Liwa farmers and workers** |
| 19 Dec | Arabic, English, Urdu, Hindi, Malayalam · public deployment · 2-minute demo video |
| Field proof | Measured well-water EC on real farms · short trial: before/after liters and pump hours on one farm |

## Run it locally

Requires Python 3.12.

```powershell
cd backend
py -3.12 -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python -m pytest          # run the tests
.venv\Scripts\python -m uvicorn app.main:app --port 8000
```

Then open http://127.0.0.1:8000 for the map.

API: `GET /health` · `POST /analyze` with `{"farm": <GeoJSON Polygon>, "palm_count": 120, "ec_w": 4.0}`

## Stack

Python · FastAPI · httpx · SQLite cache · Leaflet · Esri World Imagery / OpenStreetMap · Open-Meteo. Everything is free, with no API keys.

## Key sources

- ICBA date palm guideline: https://iiqp.biosaline.org/sites/default/files/2023-11/date-palm-guideline.pdf
- FAO, Date Palm Cultivation, salt tolerance (Table 39): https://www.fao.org/3/Y4360E/y4360e0a.htm
- Al-Muaini et al. 2019, water use on UAE farms: https://www.sciencedirect.com/science/article/abs/pii/S0378377419305438
- ICBA sap-flow study (~3× overuse): https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms
- IWMI, groundwater governance in Liwa oasis: https://gw-mena.iwmi.org/wp-content/uploads/sites/3/2017/04/Rep.15-Groundwater-governance-in-Liwa-oasis-report_final_cover.pdf

Research figures mostly come from 2016–2022 studies and vary between farms, which is why NakhlaWater shows ranges.

> Results are estimates. They do not replace advice from ADAFSA extension services or an agronomist.

## License

MIT
