# Field testing protocol

How NakhlaWater is tested with real farm owners and farm workers. A full visit takes about 45 minutes. The short version below takes about 20 minutes and can be done remotely.

## Short version (20 minutes, in person or on a video call)

The owner does not need to be at the farm: the farm can be drawn from home on the satellite map.

1. **Consent** (1 min): read the consent line below; a "yes" in WhatsApp counts as the record.
2. **Owner uses the app** (10 min): tasks T1–T6 below on their own phone, thinking aloud. For T3, the worker does the bucket test at the farm and sends the seconds on WhatsApp, or the owner uses the default.
3. **Worker reads the card** (5 min): the owner forwards the card; ask the worker the three Part D questions by voice note or call, in their language.
4. **Three questions** (3 min): "Do the orange (weaker) parts on the map match the weaker parts of your farm?", "Would you follow this for a week?" and "What would make you trust it more?"
5. **Record**: screenshots of the result and card, the worker's replies, and one quote. Fill in the results table.

## Who we test with

| Role | Why | Uses |
|---|---|---|
| **Farm owner or manager** | Sets the farm up once and decides whether to follow the advice | The full app on their own phone |
| **Farm worker** (often from Pakistan, India, Bangladesh or Nepal) | Actually opens the valves every day | Only the schedule card, in their language |
| Agriculture student or extension officer (optional) | Checks the method makes agronomic sense | The full app plus [METHOD.md](METHOD.md) |

Workers never need to use the map or the form. The test checks whether the card alone is enough for them to water correctly.

## What to bring

- A phone with NakhlaWater open, charged, with mobile data.
- A bucket with a known volume (10 L marked), or a 1.5 L water bottle for small drippers.
- An **EC meter** that reads up to at least 20 dS/m, borrowed from a university lab if possible.
  Cheap TDS pens often stop at 9,990 ppm and use a different conversion factor (×500 instead of ×640). If only a TDS pen is available, write down the pen model and its factor.
- Printed copies of the feedback sheet at the end of this document.
- Someone who speaks the worker's language, if you don't.

## Before you start: consent

Say, in the person's language:

> "We are testing a free student app that helps palm farms save water safely. It is a test of the app, not of you. Can we take notes? May we use your words and photos in our project? We will not use your name unless you agree."

Record the answer on the sheet. **No photo or quote without a yes.** Use first names or roles only ("worker, Liwa farm A") unless they agree to their full name.

## Procedure

### Part A: background (5 min, owner or manager)

1. How many palms? How old are they, roughly?
2. Who decides when and how long to water? Who opens the valves?
3. How long does each valve run now, and how many days a week? How many valves are there?
4. Has the irrigation water (in the tanks) ever been tested? Is the result available?
5. What does pumping cost you (electricity or diesel, maintenance)?

### Part B: measurements (10 min)

1. **Bucket test** at 3 different outlets, spread across the farm. Record seconds for each and use the average.
2. **EC reading** of the irrigation water, taken at an outlet after the pump has run for a few minutes.
3. Photograph the meter display and the bucket setup, with permission.

### Part C: owner uses the app (15 min, think aloud)

Ask the owner to speak their thoughts while using it. **Don't help unless they are stuck for more than 30 seconds**, and write down every place they got stuck.

| Task | Success = |
|---|---|
| T1. Find your farm on the map and draw its outline | Outline roughly matches the farm |
| T2. Enter palm count and water salinity | Correct values entered |
| T3. Do the bucket test with the in-app timer | Seconds filled in |
| T4. Read the result. Ask: "What does this number mean for your farm?" | Explains it in their own words |
| T5. Send the worker card on WhatsApp | Card arrives on the worker's phone |
| T6. Look at the satellite check. Ask: "Do the orange parts match the weaker parts of your farm?" | Answer recorded: matches / partly / no, and why (weak palms, missing palms, no ground cover) |

After each task, ask: "How easy was that, from 1 (very hard) to 5 (very easy)?"

### Part D: worker reads the card (10 min)

Give the worker the card in **their** language, on their own phone if possible. Ask:

1. "What time will you open valve 2?"
2. "For how many minutes?"
3. "What should you do if you think it is too short?" (Correct: never go below the minimum on the card; if palms look weak, tell the owner.)
4. "Is anything on this card confusing?"

Record each answer as correct, partly correct or wrong, and note the language used. **This is the key evidence that the multilingual card works.**

### Part E: wrap-up (5 min)

- "Would you follow this schedule for one week? Why, or why not?"
- "What would make you trust it more?"
- One sentence they are happy to be quoted on.

## After each visit

1. Fill in the visit row in the results table below (no full names unless agreed).
2. List every problem found and **what was changed in the app because of it**. Link the commit.
3. Save photos to a private folder. Only publish ones with consent.

## Optional: one-week trial (after 15 Dec, with owner's agreement)

- Apply the schedule to **one valve zone only**. Keep the rest on the usual routine as a comparison.
- Before and after, record minutes per day, pump hours and any visible palm stress.
- Stay within the safe range, and stop immediately if the owner is unhappy.
- Report the result honestly, including if it changed nothing.

## Results table

| # | Date | Location | Role | Language | Tasks passed (T1–T6) | Worker questions correct | Zones match? | Ease (avg 1–5) | Key quote | Changes made |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | | | |
| 2 | | | | | | | | | | |

---

## Feedback sheet (print one per person)

```
NakhlaWater field test     Date: ________   Farm/area: ______________
Role:  owner / manager / worker / other: ______    Language: __________
Consent: notes [ ]  quotes [ ]  photos [ ]  full name [ ]

Palms: ____   Valves: ____   Minutes/valve now: ____   Days/week: ____
Bucket: ____ L    fill times (s): ____ / ____ / ____   Outlets/palm: ____
Water EC: ______ dS/m   (meter: ____________)   or TDS: ______ ppm

Owner tasks (✓ / stuck / failed, ease 1-5):
 T1 draw farm ______  T2 inputs ______  T3 bucket timer ______
 T4 explain result ______  T5 WhatsApp card ______
 T6 orange zones match farm?  yes / partly / no   Why:
Where did they get stuck?

Worker card:  Q1 valve-2 time ____  Q2 minutes ____  Q3 too short? ____
Confusing parts:

Would you follow it for a week?  yes / maybe / no   Why:

Quote (only with consent):

Changes we will make:
```
