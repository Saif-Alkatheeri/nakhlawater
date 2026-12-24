<div align="center">

# 🌴 NakhlaWater

**The least water that is still safe for your date palms.**

A free, no-hardware irrigation advisor for date palm farms in Liwa oasis, Al Dhafra, Abu Dhabi.

[![tests](https://github.com/Saif-Alkatheeri/nakhlawater/actions/workflows/tests.yml/badge.svg)](https://github.com/Saif-Alkatheeri/nakhlawater/actions/workflows/tests.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f6b3a.svg)](LICENSE)
![Python 3.12](https://img.shields.io/badge/python-3.12-2b7bb9.svg)
![Languages](https://img.shields.io/badge/worker%20card-EN%20·%20AR%20·%20UR%20·%20HI%20·%20ML%20·%20BN-d89b2b.svg)

*Tatweer Hackathon Edition 2 · Track 1: Environment, "Protecting Al Dhafra's water and nature"*

### 👉 [Try it live](https://saif-alkatheeri.github.io/nakhlawater/) · 🎬 [Demo video (3 min, 19 Dec version)](https://youtu.be/LBtQ01GgtDM) · 🧪 [Field test video](https://youtu.be/t-XQk-VLARg)

### 🏅 Judges: [one page with proof, limits and next steps](https://saif-alkatheeri.github.io/nakhlawater/judges.html) · [full example in one tap](https://saif-alkatheeri.github.io/nakhlawater/?example)

<img src="docs/qr.png" width="140" alt="QR code linking to saif-alkatheeri.github.io/nakhlawater" /><br/>
<sub>Scan on a phone. The result is calculated on the phone, so it appears at once. Only the satellite check uses our free server, which may need up to a minute to wake.</sub>

</div>

![NakhlaWater on a phone: farm with satellite zones, the "too little, safe or too much" picture with this week's steps, and the worker card in Urdu](docs/phone-flow.jpg)
<sub>The live app on 23 December, showing the built-in example (a real palm block with made-up numbers). Inputs: 400 palms, irrigation water 4.5 dS/m, bucket test 10 L in 75 s with 2 drippers per palm, currently 4 valves of 20 min every day.</sub>

## The problem

In Mezaira'a, the centre of Liwa, **groundwater fell 4 to 8 metres between 2005 and 2013**. Salty water and salty soil are the main reason farmland is abandoned in Abu Dhabi, and in Liwa one worker often waters two or three farms ([IWMI, 2016](https://gw-mena.iwmi.org/wp-content/uploads/sites/3/2017/04/Rep.15-Groundwater-governance-in-Liwa-oasis-report_final_cover.pdf)). A UAE field study found **about three times** what date palms need being applied ([The National, 2022](https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms)), and around 60% of surface soil samples in Al Dhafra are already very highly saline ([Gulf News, 2025](https://gulfnews.com/uae/environment/abu-dhabi-turns-to-artificial-intelligence-to-tackle-soil-salinity-crisis-1.500278606)).

The obvious fix, "use less water", has a trap: **much of Liwa's groundwater is salty, and it is getting saltier.** One farm manager in Mezaira'a said his water went from 2,000 to 7,000 ppm in five years (IWMI, p. 41). If a farm with salty water gives its palms only what they drink, the salt in that water stays in the root zone and the soil gets saltier every week. Overwatering wastes the aquifer; cutting too far salts the soil.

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
| ✅ **What to do this week** | plain steps at the top: "Set each valve to 8 min instead of 20 min", what that saves, a one-valve trial with a soil check before big cuts (the worker card shows the same trial), which zones to inspect |
| 🗺️ **Draw your farm** | tap the corners on the map, or **walk the farm and tap 📍 at each corner** (GPS, best of several fixes); works for farms planted after the newest photo |
| 🖼️ **Honest map photos** | the detailed photo shows its date, and a **"This week"** switch shows the newest Sentinel-2 image; the app never zooms into an older photo just because it is sharper |
| 🌡️ **This week's weather** | FAO-56 reference evapotranspiration for the farm's location, fetched by the phone itself (Open-Meteo, no key). Without a connection it uses weather saved in the last 3 days, or typical weather for the month, and says so |
| 🌴 **Normal or big palms** | big, full palms can drink about twice as much as research-station palms, so the app asks |
| 🧂 **Salinity-aware** | leaching requirement from the FAO date palm salt-tolerance table and the FAO-29 formula; catches a ppm reading typed in the dS/m box |
| 🛰️ **Satellite check** | the last 3 clear Sentinel-2 passes are combined per pixel (one dusty day can't fake a weak zone), edge pixels mixed with sand are skipped, and zones are flagged only relative to the same farm; one-month trend on the same pixels; never used for litres |
| 🪣 **No meter needed** | a 1-minute bucket test with a built-in stopwatch turns litres into minutes |
| 💰 **Shows the savings** | % water, m³ per week and **pump hours** saved, which is what owners actually pay for |
| 👷 **Worker schedule card** | "Valve 2 · 06:08 · 8 min" in English, Arabic, Urdu, Hindi, Malayalam or Bengali, shareable on WhatsApp |
| ✈️ **Opens without internet** | after the first visit the app opens and calculates offline for saved farms, and can be added to the home screen; the map and satellite check still need a connection |
| 📱 **Works without our server** | the maths runs on the phone; a test runs 1,008 farms through the phone and the server and requires identical answers |
| 📏 **Honest numbers** | every result is a range with its source and a confidence level; nothing is shown more precisely than the research supports |
| 🌐 **Arabic interface** | full right-to-left Arabic interface, *ماي النخل*, in light Emirati wording that Liwa owners use day to day |
<details open>
<summary><b>Satellite check on the built-in example: a real palm block in Liwa (Sentinel-2, 16–21 Dec 2026, 3 passes combined)</b></summary>

![Orange cells mark parts of the farm that look weaker than the rest; the panel shows the image dates and what the check can and cannot tell](docs/satellite.jpg)

</details>

<details>
<summary><b>Desktop view (24 December, example numbers)</b></summary>

![Desktop view: the farm on the map, the "too little, safe or too much" picture and the steps for this week](docs/desktop.jpg)

</details>

## The method in one line

```
safe water / palm / day = (k × ET0) / (1 − LR) × (1 + safety)
```

| Part | Value | Source |
|---|---|---|
| `k × ET0`: palm need | k = 17–24 L per mm ET0 for normal palms (UAE sap-flow: 60–80 L/day winter, ~180 L/day summer); 24–38 for big, full palms (median 70,000 L/year on 10 commercial farms) | ICBA study 2022; Al-Muaini et al. 2019 |
| `LR`: salt washing | FAO date palm table (7% at ECw 3.5 dS/m) up to the FAO-29 formula with ECe = 5.3 dS/m | FAO Y4360E Table 39; FAO I&D Paper 29 |
| Safety margin | 10–25% | [ICBA date palm guide, 2023](https://www.biosaline.org/sites/default/files/2023-11/date-palm-guideline.pdf) |

Full derivation, worked example and limitations: **[docs/METHOD.md](docs/METHOD.md)**

## Status

| Milestone | Status |
|---|---|
| Safe-water model with leaching, live ET0, map | ✅ done |
| Bucket test, savings, worker schedule card, WhatsApp share | ✅ done |
| Phone-first interface, Arabic interface, 6-language worker card | ✅ done (Arabic wording corrected by a local reviewer; a Pakistani worker said he understood the Urdu card) |
| Sentinel-2 satellite check: 3-pass median, edge-pixel handling, same-pixel trend (relative only) | ✅ done |
| "What to do this week" actions, GPS corner walking, "This week" background | ✅ done |
| Calculation on the phone, opens offline, one-valve trial card, palm size (since 19 December) | ✅ live |
| Field test with one farm owner and his worker ([results](docs/testing-results.md), [protocol](docs/field-testing.md)) | ✅ tested 11 Dec; owner follow-up 22 Dec; card shown to 3 more people (1 farm worker) |
| Several farms per phone, from tester feedback | ✅ done |
| Public deployment: [GitHub Pages](https://saif-alkatheeri.github.io/nakhlawater/) (page) + [Render](https://nakhlawater.onrender.com) (API, also serves the page) | ✅ live |
| [Demo video](https://youtu.be/LBtQ01GgtDM) | ✅ done |

## Improved since 19 December

<!--CHANGELOG-->
| Date | What changed | Why |
|---|---|---|
| 22 Dec | **Farm owner's follow-up.** He sent the card to his worker, who followed it, and he saw a few weaker palms at the places the satellite check flagged (his own account, nothing measured). | We did not know what happened after the 11 December test. |
| 23 Dec | **Worker card shown to three people.** A Pakistani farm worker (Urdu) and two members of the public, Indian (Hindi) and Bangladeshi (Bengali), each gave the start time and minutes of valve 2 correctly from an example card in their language. | Our 11 December test only covered the Urdu card. |
| 23 Dec | **The phone does the maths.** The result no longer needs our server: about 0.1 s instead of up to 29 s when the server was asleep. 1,008 test farms give identical answers on the phone and the server. | One sleeping free server could stop the whole app. |
| 23 Dec | **Real weather for this week.** The phone asks the weather service directly. | We found our server was often refused and used a typical monthly average instead. |
| 23 Dec | **One-valve trial card.** For a big cut (40% or more) the worker card now changes valve 1 only; a second card covers all valves after the trial. | The advice said "try one valve first" but the card cut every valve. |
| 23 Dec | **"Too little / safe / too much" picture.** The first thing in the result, with a marker for the farm today. | The main idea was hidden at the bottom of the page. |
| 22 Dec | **Full self-review on a phone, English and Arabic.** Listed 20 problems, then fixed the biggest first. | We wanted to find them before a farmer does. |
| 23 Dec | **Example farm in one tap.** A full result with made-up numbers, always labelled as an example; the map opens on palm farms. | Trying the app needed a farm to draw and numbers to type. |
| 23 Dec | **Palm size question.** Big, full palms now get a higher range, based on 10 commercial Abu Dhabi farms (Al-Muaini et al. 2019). | Those palms drink about twice as much as research-station palms, so the old range could have been too low for them. |
| 23 Dec | **Corrected citations.** Each number now points to the right one of three 2019 papers, and the method page says we read their abstracts. | The README linked the wrong paper for the sap-flow numbers. |
| 23 Dec | **Shorter, clearer result.** Order is now: where you stand, what to do, savings, worker card, satellite; the details are one tap away. The worker languages are six visible buttons, and a button jumps to the orange places on the map. | Savings and the worker card were buried under a long text. |
| 23 Dec | **Errors and Arabic.** Errors appear in the step they are about. Arabic phones open in Arabic, the salinity unit is no longer cut off, and the map scale reads correctly. | A missing palm count showed its error at the bottom of the page. |
| 23 Dec | **Opens without internet.** After the first visit the app opens and calculates offline for saved farms, and can be added to the home screen. The map and satellite check still need a connection. | Farms can have a weak signal, and the app could not start if one outside website was blocked. |
| 23 Dec | **Page for judges.** Proof, limits, running costs, next steps and claims anyone can test. | This was missing from the README. |
| 23 Dec | **Second review, as a strict judge.** The problem now has local figures with sources, savings are shown as "about" figures, and in the Arabic app the worker card starts in Arabic. | The judges page described the problem without one number. |
| 24 Dec | **Final check of every page, source and language.** The page now repairs itself if one of its files fails to load. Sources were re-read: dead link replaced, tool comparison corrected, salinity estimate marked as our own choice, privacy page completed. In the Urdu WhatsApp text the word for "week" also meant "Saturday", so it now says "date". | We wanted every line to be one we can defend. |
<!--/CHANGELOG-->

## What real users did

- **11 Dec 2026:** a UAE date palm farm owner used the live app in Arabic on his own phone and got his schedule. His Pakistani worker saw the Urdu card and said he understood it.
- **22 Dec 2026, follow-up by message:** "Yes, I sent the schedule to the worker and he followed it." At the places the satellite check flagged, he "saw a few palms weaker than the ones around them, but I don't know why." He says he will use it again (translated from Arabic).
- **Worker card check, added 23 Dec 2026:** three people were each shown an example card in their own language. We asked: "When does valve 2 start, and for how many minutes?" All three got both right, and said they understood: a Pakistani farm worker (Urdu), and two members of the public, one Indian (Hindi) and one Bangladeshi (Bengali). The farm worker is from the same farm as the owner, but is not the worker from 11 December.
- **What this does not prove:** the card check was short, and only one of the three is a farm worker. The farm results are from one farm and the owner's own account. No litres were measured, and his farm was already in the safe range, so we do not claim he saved water. Details: [docs/testing-results.md](docs/testing-results.md).

## Feasibility: who runs it, who pays

- **Running cost today: zero.** The page is on GitHub Pages, the satellite check is on a free server plan, and the weather and satellite data are open. Open-Meteo's free service is for non-commercial use, up to 10,000 calls a day.
- **On the farm:** a phone and a bucket. Nothing to install or buy.
- **Who uses it:** the owner checks once a week; the worker follows the card.
- **Who pays:** not the farmer. The real cost is people: farm visits and translation checks. It fits best with an organisation that already visits farms, such as an agricultural extension service. **No organisation has agreed to this yet.**

## Scalability

- **More farms:** each phone does its own calculation, so more farms do not need a bigger server. Only the satellite check uses one.
- **More places:** weather and satellite data cover any location. The palm water numbers come from UAE studies, so other countries would need their own check.
- **More languages:** a new worker card is about 11 short lines, plus a native speaker to check them.
- **More crops:** each needs its own water-use and salt-tolerance numbers. Not done yet.

## Testable claims

| We claim | How to check | We are wrong if |
|---|---|---|
| An owner can get a schedule alone, in under 10 minutes | Hand a phone to an owner who has never seen it | They need help, or take longer |
| A worker can follow the card | Ask for valve 2's start time and minutes | Fewer than 4 of 5 workers get both right |
| The recommended minutes are enough | One-valve trial, soil checked 30 cm down | The soil is dry, or the palms look worse than on the normal valve |
| Salt does not build up | Lab test of root-zone soil salinity before and after a season | Salinity rises more than on the normal valve |
| Orange zones are worth a walk | Visit 10 orange and 10 other spots without knowing which is which | Weak palms are just as common in the other spots |

None of these five has been fully tested yet. The furthest along is the worker card: 3 of 3 people got both the time and the minutes right, but only one was a farm worker.

## Next steps

1. **One-valve trial** on one to three Liwa farms for two to four weeks, recording minutes, pump hours and soil moisture for the trial valve and a normal valve.
2. **Card check** with at least five farm workers in their own language (one done so far).
3. **Method review** by a date palm or irrigation specialist.
4. **Offer it to an extension service** with those results in hand.

## Run it locally

Requires Python 3.12.

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m pytest                       # 67 tests (needs Node.js for the phone/server comparison)
node --test ../tests-js/*.test.mjs     # tests of the phone code
python -m uvicorn app.main:app --port 8000
```

Open http://127.0.0.1:8000. The API serves the frontend too.

### API

| Endpoint | |
|---|---|
| `GET /health` | status |
| `POST /analyze` | safe-water range, savings and schedule (the app calculates this on the phone; the endpoint is for other programs and for testing) |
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
backend/tests/     67 tests (no network calls), including phone = server
render.yaml        one-click free deployment (API + frontend)
frontend/          Leaflet map, phone-first UI, i18n (EN/AR + 6 card languages)
  model.js         the same calculations, running on the phone
  sw.js            saves the app for offline use
  judges.html      one page of proof, limits and next steps
  vendor/leaflet/  Leaflet 1.9.4, unchanged (BSD-2-Clause)
tests-js/          tests for the calculations that run on the phone
docs/              method, field-testing protocol, translations
```

## How NakhlaWater fits with existing tools

| | What the farm needs | What it tells you |
|---|---|---|
| Department of Energy / ADAFSA smart meters ([WAM, 2025](https://www.wam.ae/en/article/15x7qzq-ai-powered-smart-metre-project-launched-abu-dhabi)) | An AI water meter. Started on 80 farms in Al Wathba, with Al Nahda and Al Rahba named next | How much water the farm **uses** |
| EAD crop calculator ([The National, 2022](https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms)) | Nothing to install | How much water a crop needs over a **year**, for planning |
| Soil sensors, e.g. CropX ([data sheet](https://cropx.com/wp-content/uploads/2023/04/CropX-Soil-Sensor_Info-Sheet_EMAIL.pdf)) | Sensors in the soil | Moisture, temperature and salinity **where the sensor is** |
| **NakhlaWater** | **A phone and a bucket** | **Too little, safe or too much this week, then minutes per valve on a card in 6 languages** |

These tools can work together. A meter shows what a farm *uses* and a sensor shows what happens in the soil; NakhlaWater estimates what the palms *need*. A salt reading makes our answer more precise.

## Privacy

There are no accounts and no tracking. The calculation runs on the phone. The farm outline is sent to our server only for the satellite check, which keeps its result for a short time so it does not repeat the work. The weather service gets the position rounded to about 1 km. See [SECURITY.md](SECURITY.md).

## Key sources

- ICBA, 2023, *How much water do date palms need?* (date palm guide): [PDF](https://www.biosaline.org/sites/default/files/2023-11/date-palm-guideline.pdf)
- FAO, *Date Palm Cultivation*, salt tolerance (Table 39): [link](https://www.fao.org/3/Y4360E/y4360e0a.htm)
- Al-Muaini et al. 2019, *Agricultural Water Management*: [vol. 211](https://doi.org/10.1016/j.agwat.2018.09.042) (four-year irrigation study), [vol. 222](https://doi.org/10.1016/j.agwat.2019.05.022) (three cultivars), [vol. 223](https://doi.org/10.1016/j.agwat.2019.105702) (10 commercial farms)
- ICBA sap-flow study (~3× overuse): [The National, 2022](https://www.thenationalnews.com/uae/environment/2022/02/25/software-could-help-to-save-up-to-80-per-cent-of-water-used-on-uae-farms)
- Fragaszy and McDonnell, IWMI, December 2016, *Oasis at a Crossroads: Agriculture and Groundwater in Liwa*: [PDF](https://gw-mena.iwmi.org/wp-content/uploads/sites/3/2017/04/Rep.15-Groundwater-governance-in-Liwa-oasis-report_final_cover.pdf). Used here: farms and labour (p. 30, 38), few farms measure water (p. 39), salinity on farms (p. 40–41), falling groundwater (p. 47)

> Results are estimates. They do not replace advice from ADAFSA extension services or an agronomist.

## Feedback and contributions

Farmers, agronomists and developers are welcome. [Open an issue](https://github.com/Saif-Alkatheeri/nakhlawater/issues) to report a wrong number, a confusing step or a translation fix (especially for the worker card languages), or send a pull request with the tests passing (`python -m pytest`).

## License

[MIT](LICENSE) © 2026 Saif Alkatheeri
