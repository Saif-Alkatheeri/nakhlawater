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

**No language has had a line-by-line check by a native speaker yet.** That is needed before the card is used widely, because a wrong irrigation instruction wastes water or harms palms. What has happened so far is smaller: a few people read a card in their language and understood it ([testing results](testing-results.md)).

| Language | Used by real people | Line-by-line check |
|---|---|---|
| English | Written in English first | n/a |
| Arabic | A farm owner used the interface on 11 Dec 2026. A local reviewer corrected the wording the same day | Not yet for lines added since 23 Dec 2026 |
| Urdu | Two farm workers said they understood the card (added 11 and 23 Dec 2026); the second also gave the time and minutes correctly | Not yet |
| Hindi | One person gave the time and minutes correctly (added 23 Dec 2026) | Not yet |
| Bengali | One person gave the time and minutes correctly (added 23 Dec 2026) | Not yet |
| Malayalam | Nobody yet | Not yet |

On 24 December 2026 the date line of the Urdu WhatsApp text changed from «ہفتہ» to «تاریخ» ("date"), because «ہفتہ» means both "week" and "Saturday".

To review a language: open `frontend/i18n.js`, read the block for that language, and correct it. Keep `{n}`, `{m}` and `{date}` exactly as they are. Then add your name or initials to the table above.

Possible additions after field visits: Nepali and Pashto, depending on which languages workers on the test farms actually speak.
