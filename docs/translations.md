# Translations

NakhlaWater has two kinds of text:

| Text | Languages | Where |
|---|---|---|
| App interface (for farm owners) | English, Arabic | `STRINGS` in [`frontend/i18n.js`](../frontend/i18n.js) |
| Worker schedule card (for the people who run the pumps) | English, Arabic, Urdu, Hindi, Malayalam, Bengali | `WORKER` in [`frontend/i18n.js`](../frontend/i18n.js) |

The card text is kept deliberately short and mostly numbers (valve, clock time, minutes) so it works for readers with limited literacy.

## Arabic style

The Arabic app is called **ماي النخل** ("the palms' water"). All of it is written in light **Emirati** Arabic, as Liwa owners speak, for example «كم نخلة عندك؟», «لين ينترس السطل» and «ليش مب أقل؟». The wording was corrected with feedback from a local reviewer who knows farm terms (11 Dec 2026). The rules:

- **Emirati words, not other dialects:** «كيف» not «شلون» (Kuwaiti); «ينترس» not «يتروس»; «طرّش» (send), «جذي» (like this), «درنفيس» (screwdriver), «مبلولة» (moist), «يرقد» (sleeps), «صاحب العزبة», «اليت» (fodder), «المليباري» (Malayalam).
- **No "well" (بئر):** farms irrigate from storage tanks («الدرامات» / «التانكي»), and drilling wells without a permit is not allowed, so the app says «ماي الري» / «الماي اللي تسقي منه».
- **Numbers agree with their words,** as people say them (`counted()` in `frontend/i18n.js`): «دقيقة», «دقيقتين», «3 دقايق» (3–10), «11 دقيقة» (11 and up, and decimals). The same goes for days (يوم / يومين / أيام), hours and images.
- **Ranges use words:** «600 إلى 1,100», because a bare dash is ambiguous right-to-left.

## Review status

The one-valve trial line on the worker card (`trial_note`) and the new interface texts were added on 23 December 2026 and have **not** been checked by a native speaker yet.

The non-English texts are first drafts and **must be checked by a native speaker** before the card is given to real workers. A wrong irrigation instruction wastes water or harms palms.

| Language | Interface | Worker card | Checked by | Date |
|---|---|---|---|---|
| English | ✅ | ✅ | n/a | |
| Arabic | draft | draft | | |
| Urdu | n/a | draft | | |
| Hindi | n/a | draft | | |
| Malayalam | n/a | draft | | |
| Bengali | n/a | draft | | |

To review a language: open `frontend/i18n.js`, read the block for that language, and correct it. Keep `{n}`, `{m}` and `{date}` exactly as they are. Then add your name or initials to the table above.

Possible additions after field visits: Nepali and Pashto, depending on which languages workers on the test farms actually speak.
