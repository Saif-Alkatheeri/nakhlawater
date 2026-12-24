# Testing with real users

How NakhlaWater was tested, what testers said, and what we changed because of it. The method is in [field-testing.md](field-testing.md). Testers are named by role only; everyone shown agreed to be recorded.

## Summary

| # | Date | Who | Language | Tasks done | Stuck? | Key feedback | Changed because of it |
|---|---|---|---|---|---|---|---|
| 1 | 11 Dec 2026 | Date palm farm owner (UAE), on his own phone | Arabic UI | Drew farm, palms, salinity, bucket timer, current routine, result, worker card | No | "Everything is simple, everything is easy." Suggested supporting **more than one farm**. | Several farms per phone; step and card now always show the same minutes; watering-time tip |
| 2 | 11 Dec 2026 | His farm worker (Pakistani), on the same call | Urdu worker card | Was shown the schedule card in Urdu | No | Said he understood it | (none needed) |
| 3 | 22 Dec 2026 | The same farm owner, follow-up by message | Arabic | Answered three questions about what happened after the test | n/a | The worker followed the schedule; a few weaker palms at the flagged places; will use it again | (none needed) |
| 4 | added 23 Dec 2026 | Three people: a Pakistani farm worker, and an Indian and a Bangladeshi member of the public | Urdu, Hindi, Bengali worker cards | Gave valve 2's start time and minutes from an example card | No | All three correct; said they understood | (none needed) |

## Session 1: farm owner and worker, 11 Dec 2026

**Setup:** a video call (Google Meet, about 7 minutes). The owner shared his phone screen and used the live app himself in Arabic. His worker was with him. Consent to record and to use the session was asked and given on the recording, at the start and again at the end. The recording is kept privately.

**What he did** (the interviewer introduced the page, pointed out the language switch, «موقعي», WhatsApp and the sources, and otherwise let him work through the steps):

1. Opened the app, switched it to Arabic, tapped «موقعي» and drew his farm by tapping the corners.
2. Entered his farm's numbers: about 40 palms, water salinity 3.5 dS/m, a 10 L bucket.
3. Ran the **bucket test with the in-app timer** (59.4 s, 1 outlet per palm, so 10.1 L/min).
4. Entered today's routine: 10 min per valve, every day, 3 valves, starting at 10:00.
5. Got his result: **440 to 750 L per palm per week**, with "What to do this week". He was already inside the safe range (about 700 L now). Live weather was unavailable during the call, so the app used typical December weather, said so, and marked its confidence as low.
6. Opened the worker card, chose **Urdu** for his worker, and saw the WhatsApp button.
7. Opened "Sources and method".

![The owner's phone during the test: drawing the farm, the bucket timer, his result, and choosing the worker's language](tester1-flow.jpg)

*Screens from the recording (left to right): drawing the farm, the bucket timer running, his result and steps, choosing the worker's language.*

**What they said** (Arabic, translated; transcribed from the recording):

> "Yes, yes, everything is clear."
>
> "Everything is simple, everything is easy."
>
> Worker, shown the Urdu card: said he understood it.
>
> "Everything is great. But I'd suggest, for example, if I have three farms, an option to add more than one farm would make the program much better."
>
> "No, thank you. On the contrary, this is a good thing."

**Where they got stuck:** no step stopped him. This was one short session, and we did not quiz the worker on the card's times and minutes, so that check is still to do.

**What we changed because of this session:**

| Finding | Change |
|---|---|
| The owner suggested supporting **more than one farm** ("if I have three farms...") | The app now keeps **several farms on one phone**, each with its own outline, palms, salinity, bucket test and routine. "＋ I have another farm" under step 1; switch, rename or delete them. |
| He was already in the safe range: the step said "keep about **10 min**" while the worker card said **9 min** | When a farm is in the safe range, the step now names both: "now 10 min per valve; the worker card below uses 9 min; never below 7 min". The step and the card never disagree. |
| He waters at **10:00** | A new step appears when watering starts between 8 AM and 5 PM: watering before 8 AM or after 5 PM loses less water to the sun and wind. |

**Not checked on that day:** the satellite check marked about 21% of his farm as weaker (orange). We did not walk to those spots, so we don't know yet whether they match weak palms, missing palms or just bare ground. The owner later looked himself: see the follow-up below.

## Follow-up: the same owner, 22 Dec 2026

We sent the owner three questions on WhatsApp, 11 days after the test. He agreed that we may share his answer («وهيه عادي اذكر جوابي»). His words, with our translation:

| We asked | He answered | Translation |
|---|---|---|
| Did you send the schedule to the worker? Did he follow it? | «هيه طرشت الجدول للعامل ومشى عليه.» | "Yes, I sent the schedule to the worker and he followed it." |
| The satellite showed weaker places on your farm. If you passed by them, what did you find? | «ويوم مريت عالاماكن اللي طلعها التطبيق، شفت كم نخلة اضعف عن اللي حولها بس مادري شو السبب.» | "And when I passed by the places the app showed, I saw a few palms weaker than the ones around them, but I don't know why." |
| Will you use the app again? Why? | «بستخدمه مرة ثانية ان شاء الله، سهل علي اطرش الجدول للعامل واعرف وين اروح اشيك بنفسي.» | "I'll use it again, God willing. It made it easy for me to send the schedule to the worker and to know where to go and check myself." |

<details><summary>The messages (phone number removed)</summary>

![WhatsApp messages in Arabic: three questions and the owner's answers](../frontend/img/owner-reply.jpg)

</details>

**What this adds:** the card was used on the farm after the call, and the flagged places had some palms that looked weaker to the owner.

**What it does not prove:**

- It is the owner's own account. We did not visit, and nobody measured litres, minutes or pump hours.
- He did not say for how long the worker followed the card.
- His farm was already in the safe range (10 minutes per valve; the card said 9), so this is not evidence of water saved.
- He saw "a few" weaker palms and does not know the cause. We did not compare with places the app did not flag.

## Worker card check, added 23 Dec 2026

Saif showed three people an example worker card in their own language and asked: "When does valve 2 start, and for how many minutes?" All three got both right. Only the first is a farm worker. He works on the same farm as the owner in session 1, but is not the worker from that call.

| Who | Card | What they said | Translation | Result |
|---|---|---|---|---|
| Farm worker, Pakistani | Urdu | «ايوا في معلوم» | "Yes, understood." | Start time and minutes both correct; said they understood |
| Member of the public, Indian | Hindi | «يفهم كلام هذا» | "I understand this." | Start time and minutes both correct; said they understood |
| Member of the public, Bangladeshi | Bengali | «معلوم» | "Understood." | Start time and minutes both correct; said they understood |

**What it does not prove:**

- It was a short check with an example card. Nobody watched them water with it.
- Two of the three do not work on a farm.
- It is not a translation review: nobody checked the wording line by line.

## Next

- A measured trial on **one valve**: compare minutes, pump hours and soil moisture with a normal valve (see the one-week trial in [field-testing.md](field-testing.md)).
- Visit the orange places and some other places, and count weak palms in both.
- Test with a second farm, ideally in Liwa, and a worker using another card language.
