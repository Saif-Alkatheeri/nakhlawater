<div align="center">

# 🌴 NakhlaWater

**The least water that is still safe for your date palms.**

A free, no-hardware irrigation advisor for date palm farms in Liwa oasis, Al Dhafra, Abu Dhabi.

[![tests](https://github.com/Saif-Alkatheeri/nakhlawater/actions/workflows/tests.yml/badge.svg)](https://github.com/Saif-Alkatheeri/nakhlawater/actions/workflows/tests.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f6b3a.svg)](LICENSE)
![Python 3.12](https://img.shields.io/badge/python-3.12-2b7bb9.svg)
![Languages](https://img.shields.io/badge/worker%20card-EN%20·%20AR%20·%20UR%20·%20HI%20·%20ML%20·%20BN-d89b2b.svg)

*Tatweer Hackathon Edition 2 · Track 1: Environment, "Protecting Al Dhafra's water and nature"*

### 👉 [Try it live](https://saif-alkatheeri.github.io/nakhlawater/) · 🎬 [Demo video (3 min)](https://youtu.be/LBtQ01GgtDM) · 🧪 [Field test video](https://youtu.be/t-XQk-VLARg)

<img src="docs/qr.png" width="140" alt="QR code linking to saif-alkatheeri.github.io/nakhlawater" /><br/>
<sub>Scan on a phone. The page opens instantly; the free API server may need up to a minute to wake for the first calculation, and the page says so.</sub>

</div>

![NakhlaWater on a phone: farm with satellite zones, the "What to do this week" list, and the worker card in Urdu](docs/phone-flow.jpg)
<sub>Example inputs: 900 palms, irrigation water 4.5 dS/m, bucket test 10 L in 75 s with 2 drippers per palm, currently 20 min per valve every day.</sub>

## The problem

Liwa's aquifer holds most of Abu Dhabi's remaining fresh groundwater, and it is falling and getting saltier. UAE field studies found farms applying roughly **1.5–3× what date palms actually use**, and date palm irrigation accounts for about a third of the emirate's groundwater use.

The obvious fix, "use less water", has a trap: **Liwa's irrigation water is saline groundwater.** If a farm gives its palms only what they drink, the salt in that water stays in the root zone and the soil gets saltier every week. Overwatering wastes the aquifer; cutting too far salts the soil.

## What NakhlaWater does

It finds the **minimum safe water** for each farm, then turns it into a schedule the worker can follow.

```mermaid
flowchart LR
    A[Farm outline<br/>+ palm count] --> D
    B[Live weather<br/>ET0, Open-Meteo] --> D
    C[Water salinity<br/>EC test] --> D
    D["Safe water =<br/>palm need + salt washing + safety margin"] --> E[Litres per palm<br/>per week, as a range]
    F[1-minute<br/>bucket test] --> G
    E --> G[Minutes per valve]
    G --> H[Worker card<br/>6 languages · WhatsApp]
    E --> I[Savings vs today<br/>water · m³ · pump hours]
```

| | |
|---|---|
| ✅ **What to do this week** | plain steps at the top: "Set each valve to 8 min instead of 20 min", what that saves, a one-valve trial with a soil check before big cuts, which zones to inspect |
| 🗺️ **Draw your farm** | tap the corners on the map, or **walk the farm and tap 📍 at each corner** (GPS, best of several fixes); works for farms planted after the newest photo |
| 🖼️ **Honest map photos** | the detailed photo shows its date, and a **"This week"** switch shows the newest Sentinel-2 image; the app never zooms into an older photo just because it is sharper |
| 🌡️ **This week's weather** | FAO-56 reference evapotranspiration for the farm's exact location (Open-Meteo, no key) |
| 🧂 **Salinity-aware** | leaching requirement from the FAO date palm salt-tolerance table and the FAO-29 formula; catches a ppm reading typed in the dS/m box |
| 🛰️ **Satellite check** | the last 3 clear Sentinel-2 passes are combined per pixel (one dusty day can't fake a weak zone), edge pixels mixed with sand are skipped, and zones are flagged only relative to the same farm; one-month trend on the same pixels; never used for litres |
| 🪣 **No meter needed** | a 1-minute bucket test with a built-in stopwatch turns litres into minutes |
| 💰 **Shows the savings** | % water, m³ per week and **pump hours** saved, which is what owners actually pay for |
| 👷 **Worker schedule card** | "Valve 2 · 06:08 · 8 min" in English, Arabic, Urdu, Hindi, Malayalam or Bengali, shareable on WhatsApp |
| 📏 **Honest numbers** | every result is a range with its source and a confidence level; nothing is shown more precisely than the research supports |
| 🌐 **Arabic interface** | full right-to-left Arabic interface, *ماي النخل*, in light Emirati wording that Liwa owners use day to day |
<details open>
<summary><b>Satellite check on a real Liwa farm (Sentinel-2, 28 Nov – 6 Dec 2026, 3 passes combined)</b></summary>

![Orange cells mark parts of the farm that look weaker than the rest; the panel shows the image dates, the honest caveats and the one-month trend](docs/satellite.jpg)

</details>

<details>
<summary><b>Desktop view</b></summary>

![Desktop view with farm outline on satellite imagery and the result panel](docs/desktop.jpg)

</details>

## The method in one line

```
safe water / palm / day = (k × ET0) / (1 − LR) × (1 + safety)
```

| Part | Value | Source |
|---|---|---|
| `k × ET0`: palm need | k = 17–24 L per mm ET0, calibrated to UAE sap-flow measurements (60–80 L/day winter, ~180 L/day summer) | ICBA; Al-Muaini et al. 2019 |
| `LR`: salt washing | FAO date palm table (7% at ECw 3.5 dS/m) up to the FAO-29 formula with ECe = 5.3 dS/m | FAO Y4360E Table 39; FAO I&D Paper 29 |
| Safety margin | 10–25% | ICBA date palm guideline |

Full derivation, worked example and limitations: **[docs/METHOD.md](docs/METHOD.md)**

## Status

| Milestone | Status |
|---|---|
| Safe-water model with leaching, live ET0, map | ✅ done |
| Bucket test, savings, worker schedule card, WhatsApp share | ✅ done |
| Phone-first interface, Arabic interface, 6-language worker card | ✅ done (Arabic wording corrected by a local reviewer; a Pakistani worker said he understood the Urdu card) |
| Sentinel-2 satellite check: 3-pass median, edge-pixel handling, same-pixel trend (relative only) | ✅ done |
| "What to do this week" actions, GPS corner walking, "This week" background | ✅ done |
| Field tests with farm owners and workers ([results](docs/testing-results.md), [protocol](docs/field-testing.md)) | ✅ owner + worker tested 11 Dec |
| Several farms per phone, from tester feedback | ✅ done |
| Public deployment: [GitHub Pages](https://saif-alkatheeri.github.io/nakhlawater/) (page) + [Render](https://nakhlawater.onrender.com) (API, also serves the page) | ✅ live |
| [Demo video](https://youtu.be/LBtQ01GgtDM) | ✅ done |

## Next steps

- A one-week trial on a Liwa farm, measuring litres and pump hours before and after.
- Walk the satellite's weaker zones with the owner to confirm what is there.
- More farms and workers testing the card in their own language.

## Run it locally

Requires Python 3.12.

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m pytest                       # 60 tests
python -m uvicorn app.main:app --port 8000
```

Open http://127.0.0.1:8000. The API serves the frontend too.

### API

| Endpoint | |
|---|---|
| `GET /health` | status |
| `POST /analyze` | safe-water range, savings and schedule |
| `POST /zones` | satellite check for a farm outline: `{"farm": <GeoJSON Polygon>}` |
| `GET /latest-image?lat=&lon=` | newest clear Sentinel-2 scene near a point (for the "This week" background) |
| `GET /week-tile/{z}/{x}/{y}.png?item=` | that scene as map tiles, colour-stretched for bright sand and passed through our server (works where tracker blockers stop the satellite service), cached |

```json
{
  "farm": { "type": "Polygon", "coordinates": [[[53.77, 23.10], [53.771, 23.10], [53.771, 23.101], [53.77, 23.10]]] },
  "palm_count": 120,
  "ec_w": 4.0,
  "bucket": { "bucket_l": 10, "seconds": 75, "outlets_per_palm": 2 },
  "routine": { "minutes_per_session": 45, "sessions_per_week": 7, "valves": 4, "start": "06:00" }
}
```

Interactive API docs are at http://127.0.0.1:8000/docs.

## Project structure

```
backend/app/
  constants.py     every calibration number, with its citation
  water_model.py   palm need + leaching + safety → ranges
  weather.py       Open-Meteo ET0, SQLite cache, climatology fallback
  savings.py       bucket test → flow, current use, savings
  schedule.py      litres → minutes per valve, worker schedule
  ndvi.py          Sentinel-2 NDVI zones relative to the farm's own median
  main.py          FastAPI app
backend/tests/     60 tests (no network calls)
render.yaml        one-click free deployment (API + frontend)
frontend/          Leaflet map, phone-first UI, i18n (EN/AR + 6 card languages)
docs/              method, field-testing protocol, translations
```

## How NakhlaWater fits with existing tools

| | Needs hardware | Liwa | Salinity / leaching | Worker languages |
|---|---|---|---|---|
| DoE / ADAFSA smart meters | yes | not yet | no | no |
| EAD crop water calculator | no | generic, yearly | not farm-specific | no |
| Commercial sensor / satellite apps (e.g. CropX, Farmonaut) | often | generic | no | no |
| **NakhlaWater** | **no** | **yes** | **yes** | **yes** |

NakhlaWater **complements** smart meters: meters measure what a farm *uses*, while NakhlaWater estimates what it *needs*.

## Privacy

There are no accounts and no tracking. Farm data stays on the user's phone except when it is sent to compute a result. See [SECURITY.md](SECURITY.md).

## Key sources

- ICBA, *Date palm guideline*: [PDF](https://iiqp.biosaline.org/sites/default/files/2023-11/date-palm-guideline.pdf)
- FAO, *Date Palm Cultivation*, salt tolerance (Table 39): [link](https://www.fao.org/3/Y4360E/y4360e0a.htm)
- Al-Muaini et al. 2019, water use on UAE farms: [link](https://www.sciencedirect.com/science/article/abs/pii/S0378377419305438)
- ICBA sap-flow study (~3× overuse): [The National, 2022](https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms)
- IWMI, *Groundwater governance in Liwa oasis*: [PDF](https://gw-mena.iwmi.org/wp-content/uploads/sites/3/2017/04/Rep.15-Groundwater-governance-in-Liwa-oasis-report_final_cover.pdf)

> Results are estimates. They do not replace advice from ADAFSA extension services or an agronomist.

## Feedback and contributions

Farmers, agronomists and developers are welcome. [Open an issue](https://github.com/Saif-Alkatheeri/nakhlawater/issues) to report a wrong number, a confusing step or a translation fix (especially for the worker card languages), or send a pull request with the tests passing (`python -m pytest`).

## License

[MIT](LICENSE) © 2026 Saif Alkatheeri
