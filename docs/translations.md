# Translations

NakhlaWater has two kinds of text:

| Text | Languages | Where |
|---|---|---|
| App interface (for farm owners) | English, Arabic | `STRINGS` in [`frontend/i18n.js`](../frontend/i18n.js) |
| Worker schedule card (for the people who run the pumps) | English, Arabic, Urdu, Hindi, Malayalam, Bengali | `WORKER` in [`frontend/i18n.js`](../frontend/i18n.js) |

The card text is kept deliberately short and mostly numbers (valve, clock time, minutes) so it works for readers with limited literacy.

## Arabic style

The Arabic app is called **ماي النخل** ("the palms' water"). Everyday prompts use a light Emirati / Gulf register that Liwa owners speak, for example «كم نخلة عندك؟», «السطل تروس» and «ليش مب أقل؟». Warnings, salinity levels and the method use clear, plain Arabic, so the meaning is never in doubt. Words that differ by region (طوي / بئر, هوز / خرطوم) should be confirmed during field visits.

## Review status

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
