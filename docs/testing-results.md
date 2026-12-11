# Testing with real users

How NakhlaWater was tested, what testers said, and what we changed because of it. The method is in [field-testing.md](field-testing.md). Testers are named by role only; everyone shown agreed to be recorded.

## Summary

| # | Date | Who | Language | Tasks done | Stuck? | Key feedback | Changed because of it |
|---|---|---|---|---|---|---|---|
| 1 | 11 Dec 2026 | Date palm farm owner (UAE), on his own phone | Arabic UI | Drew farm, palms, salinity, bucket timer, current routine, result, worker card | No | "Everything is simple, everything is easy." Asked to manage **more than one farm**. | Several farms per phone; step and card now always show the same minutes; watering-time tip |
| 2 | 11 Dec 2026 | His farm worker (Pakistani), on the same call | Urdu worker card | Read the schedule card | No | Confirmed he understood the card | (none needed) |

## Session 1: farm owner and worker, 11 Dec 2026

**Setup:** a video call (Google Meet, about 7 minutes). The owner shared his phone screen and used the live app himself in Arabic. His worker was with him. Consent to record and to use the session was asked and given on the recording, at the start and again at the end. The recording is kept privately and is available to the judges on request.

**What he did, without help:**

1. Opened the app, switched it to Arabic, tapped «موقعي» and drew his farm by tapping the corners.
2. Entered his farm's numbers: about 40 palms, water salinity 3.5 dS/m, a 10 L bucket.
3. Ran the **bucket test with the in-app timer** (48 s, 1 outlet per palm).
4. Entered today's routine: 10 min per valve, every day, 3 valves, starting at 10:00.
5. Got his result: **440 to 750 L per palm per week**, with "What to do this week". He was already inside the safe range.
6. Opened the worker card, chose **Urdu** for his worker, and saw the WhatsApp button.
7. Opened "Sources and method".

![The owner's phone during the test: drawing the farm, the bucket timer, his result, and choosing the worker's language](tester1-flow.jpg)

*Screens from the recording (left to right): drawing the farm, the bucket timer at 48 s, his result and steps, choosing the worker's language.*

**What they said** (Arabic, translated; transcribed from the recording):

> "Yes, yes, everything is clear."
>
> "Everything is simple, everything is easy."
>
> Worker, after reading the Urdu card (relayed by the owner): "He understands this."
>
> "Everything is great. But I'd suggest, for example, if I have three farms, an option to add more than one farm would make the program much better."
>
> "No, thank you. On the contrary, this is a good thing."

**Where they got stuck:** nowhere. The owner moved through every step on his own; the interviewer only explained the buttons at the start.

**What we changed because of this session:**

| Finding | Change |
|---|---|
| The owner runs **more than one farm** and asked to add several | The app now keeps **several farms on one phone**, each with its own outline, palms, salinity, bucket test and routine. "＋ I have another farm" under step 1; switch, rename or delete them. |
| He was already in the safe range: the step said "keep about **10 min**" while the worker card said **9 min** | When a farm is in the safe range, the step now names both: "now 10 min per valve; the worker card below uses 9 min; never below 6 min". The step and the card never disagree. |
| He waters at **10:00** | A new step appears when watering starts between 8 AM and 5 PM: watering before 8 AM or after 5 PM loses less water to the sun and wind. |

**Not checked yet:** the satellite check marked about 21% of his farm as weaker (orange). We did not walk to those spots, so we don't know yet whether they match weak palms, missing palms or just bare ground. That is the first question for the next farm visit.

## Next

- Ask the owner to send the card to the worker on WhatsApp and follow it for a week on **one valve**, then compare minutes and pump hours (see the one-week trial in [field-testing.md](field-testing.md)).
- Walk to the orange zones with the owner and record whether they match.
- Test with a second farm, ideally in Liwa, and a worker using another card language.
