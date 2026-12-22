// All user-facing text goes through t(). App UI: English + Arabic (RTL).
// The Arabic UI is written in light Emirati Arabic ("كم نخلة عندك؟",
// "لين ينترس السطل", "طرّش", "جذي", "درنفيس"; never Kuwaiti/Levantine words
// like "شلون"), with numbers agreeing with their words via {n|min} (see
// counted() below). Farms irrigate from tanks (درامات / تانكي), so the text
// says "the water you irrigate with", never "well water".
// Worker schedule card: 6 languages (see WORKER below).
// Translations other than English are drafts that need a native-speaker check
// before real use; see docs/translations.md.

const STRINGS = {
  en: {
    app_name: "NakhlaWater",
    tagline: "The least water that is still safe for your palms",
    lang_label: "Language",

    locate_btn: "My location",
    draw_btn: "Draw farm",
    redraw_btn: "Redraw",
    finish_btn: "Finish",
    undo_btn: "Undo",
    draw_hint: "Tap each corner on the map, in order. Farm not on the photo? Stand at each corner and tap 📍.",
    gps_corner_btn: "📍 Corner here",
    gps_waiting: "Getting your GPS position… stand still at the corner.",
    gps_added: "Corner {n} added (accurate to about {acc} m). Walk to the next corner.",
    gps_weak: "GPS is not accurate enough yet (±{acc} m). Stand in the open for a few seconds and tap again.",
    draw_fixed: "We re-ordered the corners so the outline doesn't cross itself.",
    locate_asking: "If your phone asks to share your location, tap Allow.",
    locate_denied: "Location is blocked for this site. Tap the lock 🔒 (or ⓘ) next to the web address and allow Location, then tap \"My location\" again. On iPhone: Settings › Privacy › Location Services › Safari. Or just move the map by hand.",
    locate_timeout: "Finding your location took too long. Try again outdoors, or move the map by hand.",
    locate_unavailable: "Couldn't find your location. Check that Location (GPS) is turned on in your phone settings, or move the map by hand.",
    locate_unsupported: "This browser can't share your location. Move the map by hand.",
    bg_photo: "Photo {date}",
    bg_photo_nodate: "Detailed photo",
    bg_week: "This week {date}",
    bg_week_loading: "This week…",
    bg_week_wait: "Loading this week's satellite image…",
    bg_week_failed: "This week's satellite image didn't load, so the detailed photo is back. Try again in a minute.",

    step1: "Your farm",
    step1_hint: "On the map: tap \"My location\" if you are at the farm, then \"Draw farm\" and tap each corner. If your farm is newer than the photo, switch to \"This week\" at the top of the map, or walk to each corner and tap 📍.",
    farm_none: "Not drawn yet",
    farm_area: "Farm area: {ha} ha",
    farm_n: "Farm {n}",
    farm_add: "＋ I have another farm",
    farm_add_more: "＋ Add farm",
    farm_rename: "Rename this farm",
    farm_delete: "Delete this farm",
    farm_rename_ask: "Name for this farm (e.g. Mezaira'a farm):",
    farm_delete_ask: "Delete \"{name}\" from this phone?",
    farm_added: "{name} added. Draw it on the map. Your other farms stay saved: switch between them at step 1.",

    step2: "Number of palms",
    palms_ph: "e.g. 120",
    palm_size: "How big are they?",
    size_normal: "Normal",
    size_big: "Big and full",
    size_hint: "\"Big and full\": the crowns almost touch and shade most of the ground at midday. Big palms drink more. Not sure? Choose big, it is safer for the palms. Young palms need less; this app is for grown palms.",

    step3: "Irrigation water salinity",
    step3_hint: "The water you irrigate the palms with (from your tanks). Enter it from an ADAFSA water test or an EC meter. Leave it empty if you don't know; we will use a regional estimate.",
    unit_ds: "EC (dS/m)",
    unit_ppm: "TDS (ppm)",
    ec_ph: "e.g. 4.0",

    step4: "1-minute bucket test",
    optional: "recommended",
    step4_hint: "Hold a bucket under one dripper or hose at a palm. Start the timer, stop when the bucket is full.",
    bucket_l: "Bucket size (litres)",
    seconds: "Seconds to fill",
    outlets: "Drippers / hoses per palm",
    timer_start: "Start timer",
    timer_stop: "Bucket full",
    timer_reset: "Reset",

    step5: "Current watering",
    step5_hint: "How the farm is watered today. This lets us show what you save.",
    cur_minutes: "Minutes per valve now",
    sessions: "Days per week",
    valves: "Number of valves",
    start_time: "Start time",

    calc_btn: "Calculate safe water",
    calculating: "Calculating…",
    err_no_farm: "Please draw your farm on the map first.",
    err_no_palms: "Please enter the number of palms.",
    err_palms_max: "That is more palms than one farm can have. Please check the number.",
    err_ec_unit: "That number looks like a TDS (ppm) reading. Change the unit next to it to \"TDS (ppm)\".",
    err_ec_high: "That salinity is higher than irrigation water in Liwa normally is. Please check the reading and the unit.",
    err_bucket: "Please check the bucket test: the bucket is up to 100 litres and the time up to 1 hour.",
    err_invalid: "Some values look wrong. Please check them and try again.",

    act_title: "What to do this week",
    gauge_title: "Too little, safe or too much?",
    gauge_low: "Too little",
    gauge_low_sub: "salt builds up",
    gauge_ok: "Safe",
    gauge_ok_sub: "{lo}–{hi} L",
    gauge_high: "Too much",
    gauge_high_sub: "water wasted",
    gauge_you: "You now: {l} L",
    gauge_unit: "Litres per palm per week",
    gauge_need_you: "Do the bucket test (step 4) and enter your minutes (step 5) to see where your farm is.",
    act_change: "Set each valve to {new} min instead of {cur} min ({days}).",
    act_increase: "Increase each valve from {cur} to {new} min ({days}). Right now there is not enough water to wash the salt out of the root zone.",
    act_keep: "You are already in the safe range (now {cur|min} per valve). The worker card below uses {new|min}; never go below {min|min}.",
    act_time: "You start at {start}. Watering before 8 AM or after 5 PM loses less water to the sun and wind.",
    act_run: "Run each valve for {new} min ({days}), starting at {start}.",
    act_save: "That saves about {pct}% of the water ({m3} m³) and {pump|hour} of pumping every week.",
    act_change_trial: "For the first 1–2 weeks, change valve 1 only: {new} min instead of {cur} min ({days}). Leave the other valves at {cur} min.",
    act_trial_check: "Then check valve 1's palms: is the soil still moist about 30 cm down (push in a stick or screwdriver), and do the palms look the same? If yes, send your worker the \"all valves\" card.",
    act_trial_one: "That is a big change. After a week, check that the soil is still moist about 30 cm down (push in a stick or screwdriver) and that the palms look the same. If not, go back to {cur} min and do the bucket test again.",
    act_save_after: "Once all valves change, that saves about {pct}% of the water ({m3} m³) and {pump|hour} of pumping every week.",
    act_send: "Send the schedule card below to your worker on WhatsApp, in their language.",
    act_bucket: "Do the 1-minute bucket test (step 4) to get the exact minutes for each valve.",
    act_zones: "Walk to the orange areas on the map first and check the drippers, hoses and soil there.",
    act_ec: "Get your irrigation water tested for salt (ADAFSA, or an EC meter). The answer will be more precise.",
    act_weekly: "Check again next week. Palms need more water as it gets hotter: about 2–3 times more in summer than in winter.",
    days_every: "every day",
    days_n: "{n|day} a week",
    range: "{lo}–{hi}",
    res_title: "Safe water this week",
    per_palm_week: "litres per palm per week",
    per_palm_day: "{lo}–{hi} L per palm per day",
    whole_farm: "Whole farm: {lo}–{hi} m³ per week",
    split_title: "Where the water goes (per palm per day)",
    split_need: "Palm need",
    split_leach: "Salt washing",
    split_safety: "Safety margin",
    why_title: "Why not less?",
    why_body: "Your irrigation water carries salt. If you give only what the palm drinks, that salt stays in the root zone and the soil gets saltier every week. The extra \"salt washing\" water ({lo}–{hi}% of the total) pushes the salt below the roots.",

    now_title: "Your farm today",
    now_line: "Now: about {l} L per palm per week",
    status_over: "More than needed. You can cut water safely.",
    status_within: "Already inside the safe range. Keep it there.",
    status_under: "Less than the safe minimum. Salt may be building up in the soil. Increase watering.",
    save_pct: "less water",
    save_m3: "m³ saved per week",
    save_pump: "pump hours saved per week",

    card_heading: "Worker schedule card",
    card_lang: "Worker's language",
    card_mode_trial: "1. Trial: valve 1 only",
    card_mode_all: "2. After it: all valves",
    card_need_bucket: "Do the 1-minute bucket test (step 4) to turn litres into minutes for each valve.",
    share_wa: "Send on WhatsApp",
    share_any: "Share",
    copy: "Copy text",
    copied: "Copied",
    card_assume: "Assumes each valve waters the same number of palms and valves run one after another.",

    weather_line: "This week's evaporation demand (ET0): {et0} mm/day{past}",
    weather_past: " (last week: {past} mm/day)",
    ec_line_measured: "Water salinity used: {ec} dS/m (your measurement)",
    ec_line_default: "Water salinity used: {lo}–{hi} dS/m (regional estimate, not measured)",
    size_line_normal: "Palm size used: normal",
    size_line_big: "Palm size used: big and full",
    flow_line: "Measured flow: {lpm} L/min per palm",
    confidence: "Confidence: {level}",
    conf_low: "low",
    conf_medium: "medium",
    conf_high: "high",
    sources: "Sources and method",

    src_palm_need: "Palm need: 17–24 L per mm of ET0, calibrated to sap-flow measurements in the UAE (ICBA 2022; checked against Al-Muaini et al. 2019)",
    src_palm_need_big: "Palm need, big palms: 24–38 L per mm of ET0, centred on the median of 10 commercial farms in Abu Dhabi, 70,000 L per palm per year (Al-Muaini et al. 2019)",
    src_et0_live: "Weather: this week's FAO-56 reference evaporation (ET0) at your farm, from Open-Meteo",
    src_et0_fallback: "Weather: typical Liwa ET0 for this month (live weather was unavailable)",
    src_leaching: "Salt washing: FAO date palm salt-tolerance table (Table 39) and the FAO-29 leaching formula",
    src_safety: "Safety margin: 10–25% (ICBA date palm guideline)",
    src_ecw: "Salinity: regional estimate for Liwa groundwater (IWMI 2017). Measure the water you irrigate with for a reliable result.",
    src_method_link: "Full method and limitations (GitHub)",

    salinity_ok: "Water salinity is within the date palm's no-yield-loss limit.",
    salinity_caution: "Salty water: up to ~10% yield loss is possible. Do not cut below the safe range; the salt-washing water matters.",
    salinity_high: "Very salty water: yield losses of 10–50% are possible. Keep to the safe range and consider blending with better water.",
    salinity_severe: "Extremely salty water: beyond the level where date palm yield halves. Get advice from ADAFSA extension services.",

    warn_ec_estimated: "Salinity was estimated. Measure the water you irrigate with for a reliable answer.",
    warn_weather_fallback: "Live weather was unavailable; using typical weather for this month.",
    weather_saved: "No connection to the weather service; using the weather saved on {date}.",
    warn_palm_density_high: "That is a lot of palms for this area. Please check the palm count or the farm outline.",
    warn_under_leaching: "Warning: current watering is below the safe minimum for this water's salt level.",
    footer: "Free and open source. Results are estimates; they do not replace advice from ADAFSA or an agronomist.",
    judges_link: "For judges",

    intro: "3 steps: draw your farm → enter palms and water → get a safe schedule for your worker.",
    example_btn: "▶ Try an example farm",
    example_hint: "No farm nearby? See a full result in one tap.",
    example_note: "This is an example: a real palm block in Liwa with made-up numbers. It is not a real farm's data.",
    example_leave: "Use my own farm",
    farm_example: "Example farm",

    unit_s: "s",
    unit_l: "L",
    wl_en: "English",
    wl_ar: "Arabic",
    wl_ur: "Urdu",
    wl_hi: "Hindi",
    wl_ml: "Malayalam",
    wl_bn: "Bengali",

    sat_title: "Satellite check",
    sat_loading: "Checking the latest satellite image…",
    sat_waking: "The satellite server was asleep and is waking up. This can take up to a minute. Your water result is ready and does not depend on it.",
    sat_image: "Image: {date} · {cloud}% cloud · {age|day} old",
    sat_images: "Images: {from} – {to} · {n|img} without cloud combined · newest is {age|day} old",
    sat_older: "Older image: no clear one in the last 10 days.",
    sat_weaker_pct: "About {pct}% of your farm (orange on the map) looks weaker than the rest. Check the drippers, hoses and soil there first.",
    sat_mixed: "Note: grass or fodder under the palms looks greener from space, and gaps or bare sand look weaker. So orange means \"look here first\", not \"these palms are sick\".",
    sat_none_weaker: "No zone looks clearly weaker than the rest of the farm.",
    sat_legend_weaker: "weaker",
    sat_legend_stronger: "stronger",
    sat_trend: "Compared with {date}: {dir}",
    trend_greener: "greener",
    trend_stable: "about the same",
    trend_less_green: "less green: check irrigation",
    sat_relative: "Relative comparison only: parts of your farm are compared with each other. Several dates are combined so one dusty day can't fake a weak zone, and edge pixels that mix palms with sand are skipped. Satellite data is not used to calculate litres.",
    sat_sparse: "Little green canopy is visible from space inside this outline ({date}). The farm may be young, sparse or not irrigated, or the outline may be off.",
    sat_too_small: "This farm is too small for a 10 m satellite comparison.",
    sat_too_large: "This outline is too large for the satellite check (max 500 ha).",
    sat_no_image: "No clear satellite image in the last 30 days. The water estimate uses weather only.",
    sat_unavailable: "The satellite service is not available right now. The water estimate is not affected.",
  },

  ar: {
    app_name: "ماي النخل",
    tagline: "أقل ماي يكفي نخيلك بأمان",
    lang_label: "اللغة",

    locate_btn: "موقعي",
    draw_btn: "ارسم المزرعة",
    redraw_btn: "ارسمها من جديد",
    finish_btn: "خلصت",
    undo_btn: "تراجع",
    draw_hint: "اضغط على كل زاوية في الخريطة بالترتيب. المزرعة مب باينة في الصورة؟ اوقف عند كل زاوية واضغط 📍.",
    gps_corner_btn: "📍 هني",
    gps_waiting: "قاعدين ناخذ موقعك من الـ GPS… اوقف ثابت عند الزاوية.",
    gps_added: "انضافت الزاوية {n} (الدقة تقريباً {acc} م). امشِ للزاوية اللي بعدها.",
    gps_weak: "الـ GPS بعده مب دقيق (±{acc} م). اوقف في مكان مفتوح شوي واضغط مرة ثانية.",
    draw_fixed: "رتّبنا الزوايا عشان الحدود ما تتقاطع.",
    locate_asking: "إذا التلفون سألك عن الموقع، اضغط «سماح».",
    locate_denied: "الموقع مقفول لهالصفحة. اضغط على القفل 🔒 (أو ⓘ) جنب عنوان الموقع فوق، وخلّ «الموقع» مسموح، وبعدها اضغط «موقعي» مرة ثانية. في الآيفون: الإعدادات › الخصوصية › خدمات الموقع › Safari. أو حرّك الخريطة بيدك.",
    locate_timeout: "تحديد الموقع طوّل. جرّب مرة ثانية في مكان مفتوح، أو حرّك الخريطة بيدك.",
    locate_unavailable: "ما قدرنا نحدد موقعك. تأكد إن الموقع (GPS) شغّال في إعدادات التلفون، أو حرّك الخريطة بيدك.",
    locate_unsupported: "هالمتصفح ما يقدر يحدد موقعك. حرّك الخريطة بيدك.",
    bg_photo: "صورة {date}",
    bg_photo_nodate: "صورة واضحة",
    bg_week: "هالأسبوع {date}",
    bg_week_loading: "هالأسبوع…",
    bg_week_wait: "قاعدين نحمّل صورة القمر الصناعي حق هالأسبوع…",
    bg_week_failed: "صورة هالأسبوع ما تحمّلت، فرجّعنا الصورة الواضحة. جرّب مرة ثانية بعد دقيقة.",

    step1: "مزرعتك",
    step1_hint: "على الخريطة: اضغط «موقعي» إذا انت في المزرعة، بعدين «ارسم المزرعة» واضغط على كل زاوية. إذا مزرعتك أجدد من الصورة، اختار «هالأسبوع» فوق الخريطة، أو امشِ لكل زاوية واضغط 📍.",
    farm_none: "بعدك ما رسمتها",
    farm_area: "مساحة المزرعة: {ha} هكتار",
    farm_n: "المزرعة {n}",
    farm_add: "＋ عندي مزرعة ثانية",
    farm_add_more: "＋ زيد مزرعة",
    farm_rename: "غيّر اسم المزرعة",
    farm_delete: "امسح المزرعة",
    farm_rename_ask: "اسم المزرعة (مثلاً: عزبة مزيرعة):",
    farm_delete_ask: "تبا تمسح «{name}» من هالتلفون؟",
    farm_added: "انضافت {name}. ارسمها على الخريطة. مزارعك الثانية محفوظة، وتقدر تبدّل بينها عند الخطوة 1.",

    step2: "كم نخلة عندك؟",
    palms_ph: "مثلاً 120",
    palm_size: "كيف حجم النخل؟",
    size_normal: "عادي",
    size_big: "كبير ومليان",
    size_hint: "«كبير ومليان»: السعف قريب من بعضه والظل مغطي أغلب الأرض الظهر. النخل الكبير يشرب أكثر. مب متأكد؟ اختار «كبير»، أأمن للنخل. النخل الصغير يبا أقل، وهالتطبيق حق النخل الكبير في العمر.",

    step3: "ملوحة ماي الري",
    step3_hint: "الماي اللي تسقي منه النخل (من الدرامات أو التانكي). إذا فحصته عند جهاز أبوظبي للزراعة والسلامة الغذائية أو بجهاز EC، اكتب الرقم. إذا ما تعرفه خلّه فاضي، وبنحط تقدير للمنطقة.",
    unit_ds: "EC (ديسيسيمنز/م)",
    unit_ppm: "TDS (جزء بالمليون)",
    ec_ph: "مثلاً 4.0",

    step4: "اختبار السطل (دقيقة وحدة)",
    optional: "ننصحك فيه",
    step4_hint: "حط سطل تحت نقّاط أو هوز عند نخلة وحدة. شغّل المؤقت، ووقّفه لين ينترس السطل.",
    bucket_l: "حجم السطل (لتر)",
    seconds: "كم ثانية لين ينترس",
    outlets: "كم نقّاط / هوز لكل نخلة",
    timer_start: "شغّل المؤقت",
    timer_stop: "السطل انترس",
    timer_reset: "من جديد",

    step5: "الري الحين",
    step5_hint: "كيف تسقون المزرعة الحين؟ عشان نبيّن لك كم بتوفّر.",
    cur_minutes: "كم دقيقة لكل محبس الحين",
    sessions: "كم يوم في الأسبوع",
    valves: "كم محبس",
    start_time: "وقت البداية",

    calc_btn: "احسب الماي الآمن",
    calculating: "قاعدين نحسب…",
    err_no_farm: "ارسم مزرعتك على الخريطة أول.",
    err_no_palms: "اكتب كم نخلة عندك.",
    err_palms_max: "هالعدد أكثر من اللي ممكن يكون في مزرعة وحدة. تأكد من الرقم.",
    err_ec_unit: "هالرقم شكله قراءة TDS (جزء بالمليون). غيّر الوحدة اللي جنبه إلى «TDS (جزء بالمليون)».",
    err_ec_high: "هالملوحة أعلى من أي ماي ري في ليوا. تأكد من القراءة والوحدة.",
    err_bucket: "تأكد من اختبار السطل: السطل لين 100 لتر والوقت لين ساعة.",
    err_invalid: "في أرقام شكلها غلط. تأكد منها وجرّب مرة ثانية.",

    act_title: "شو تسوي هالأسبوع",
    gauge_title: "قليل، آمن، ولا وايد؟",
    gauge_low: "قليل",
    gauge_low_sub: "الملح يتجمّع",
    gauge_ok: "آمن",
    gauge_ok_sub: "{lo} إلى {hi} لتر",
    gauge_high: "وايد",
    gauge_high_sub: "ماي ضايع",
    gauge_you: "انت الحين: {l} لتر",
    gauge_unit: "لتر لكل نخلة في الأسبوع",
    gauge_need_you: "سوِّ اختبار السطل (الخطوة 4) واكتب كم دقيقة تسقي (الخطوة 5) عشان تشوف وين مزرعتك.",
    act_change: "خلّ كل محبس {new|min} بدال {cur|min} ({days}).",
    act_increase: "زِد كل محبس من {cur|min} إلى {new|min} ({days}). الماي الحين ما يكفي يغسل الملح من عند العروق.",
    act_keep: "انت داخل الحد الآمن (الحين {cur|min} لكل محبس). جدول العامل اللي تحت على {new|min}، ولا تنزل عن {min|min}.",
    act_time: "تبدا الساعة {start}. السقي قبل الساعة 8 الصبح أو بعد 5 العصر يضيع منه ماي أقل مع الشمس والهوا.",
    act_run: "شغّل كل محبس {new|min} ({days})، تبدا الساعة {start}.",
    act_save: "جذي توفّر تقريباً {pct}٪ من الماي ({m3} م³) و{pump|hour} تشغيل مضخة كل أسبوع.",
    act_change_trial: "أول أسبوع أو أسبوعين غيّر المحبس 1 بس: خلّه {new|min} بدال {cur|min} ({days}). باقي المحابس خلّها على {cur|min} مثل ما هي.",
    act_trial_check: "بعدها تأكد إن التربة عند نخل المحبس 1 بعدها مبلولة على عمق 30 سم تقريباً (دخّل عود أو درنفيس) وإن النخل ما تغيّر. إذا كل شي زين، طرّش للعامل جدول «كل المحابس».",
    act_trial_one: "هذا تغيير كبير. بعد أسبوع تأكد إن التربة بعدها مبلولة على عمق 30 سم تقريباً (دخّل عود أو درنفيس) وإن النخل ما تغيّر. إذا لا، ارجع على {cur|min} وسوِّ اختبار السطل مرة ثانية.",
    act_save_after: "يوم تغيّر كل المحابس، بتوفّر تقريباً {pct}٪ من الماي ({m3} م³) و{pump|hour} تشغيل مضخة كل أسبوع.",
    act_send: "طرّش جدول العامل اللي تحت للعامل على الواتساب، بلغته.",
    act_bucket: "سوِّ اختبار السطل (الخطوة 4) عشان نعطيك كم دقيقة بالضبط لكل محبس.",
    act_zones: "امشِ أول للأماكن البرتقالية في الخريطة وشيّك على النقّاطات والهوزات والتربة هناك.",
    act_ec: "افحص ملوحة الماي اللي تسقي منه (عند جهاز أبوظبي للزراعة والسلامة الغذائية أو بجهاز EC). النتيجة بتطلع أدق.",
    act_weekly: "شيّك مرة ثانية الأسبوع الياي. النخل يبا ماي أكثر كل ما الجو يحرّ: تقريباً ضعفين إلى 3 أضعاف في الصيف عن الشتا.",
    days_every: "كل يوم",
    days_n: "{n|day} في الأسبوع",
    range: "{lo} إلى {hi}",
    res_title: "الماي الآمن هالأسبوع",
    per_palm_week: "لتر لكل نخلة في الأسبوع",
    per_palm_day: "{lo} إلى {hi} لتر لكل نخلة في اليوم",
    whole_farm: "المزرعة كلها: {lo} إلى {hi} م³ في الأسبوع",
    split_title: "وين يروح الماي (لكل نخلة في اليوم)",
    split_need: "حاجة النخلة",
    split_leach: "غسيل الملح",
    split_safety: "زيادة للأمان",
    why_title: "ليش مب أقل؟",
    why_body: "الماي اللي تسقي فيه مالح. إذا عطيت النخلة بس اللي تشربه، الملح يقعد عند العروق والتربة تملح أكثر كل أسبوع. الماي الزيادة حق «غسيل الملح» ({lo} إلى {hi}٪ من المجموع) يدز الملح تحت العروق.",

    now_title: "مزرعتك الحين",
    now_line: "الحين: تقريباً {l} لتر لكل نخلة في الأسبوع",
    status_over: "أكثر من الحاجة. تقدر تقلل الماي بأمان.",
    status_within: "انت داخل الحد الآمن. خلّك عليه.",
    status_under: "أقل من الحد الآمن. الملح ممكن يتجمّع في التربة. زِد الري.",
    save_pct: "ماي أقل",
    save_m3: "م³ توفير في الأسبوع",
    save_pump: "ساعات تشغيل مضخة أقل في الأسبوع",

    card_heading: "جدول العامل",
    card_lang: "لغة العامل",
    card_mode_trial: "1. تجربة: المحبس 1 بس",
    card_mode_all: "2. بعدها: كل المحابس",
    card_need_bucket: "سوِّ اختبار السطل (الخطوة 4) عشان نحوّل اللترات لدقايق لكل محبس.",
    share_wa: "طرّش على الواتساب",
    share_any: "شارك",
    copy: "انسخ الكلام",
    copied: "انتسخ ✓",
    card_assume: "على اعتبار إن كل محبس يسقي نفس عدد النخل، والمحابس تشتغل وحدة ورا الثانية.",

    weather_line: "التبخر هالأسبوع (ET0): {et0} مم في اليوم{past}",
    weather_past: " (الأسبوع اللي طاف: {past} مم في اليوم)",
    ec_line_measured: "الملوحة اللي حسبنا عليها: {ec} ديسيسيمنز/م (قياسك)",
    ec_line_default: "الملوحة اللي حسبنا عليها: {lo} إلى {hi} ديسيسيمنز/م (تقدير للمنطقة، مب مقاسة)",
    size_line_normal: "حجم النخل اللي حسبنا عليه: عادي",
    size_line_big: "حجم النخل اللي حسبنا عليه: كبير ومليان",
    flow_line: "الماي اللي قسته: {lpm} لتر في الدقيقة لكل نخلة",
    confidence: "مستوى الثقة: {level}",
    conf_low: "قليل",
    conf_medium: "متوسط",
    conf_high: "عالي",
    sources: "المصادر وطريقة الحساب",

    src_palm_need: "حاجة النخلة: 17 إلى 24 لتر لكل مم من ET0، معايرة على قياسات تدفق العصارة في الإمارات (إيكبا 2022، ومراجعة على المعيني وآخرين 2019)",
    src_palm_need_big: "حاجة النخلة الكبيرة: 24 إلى 38 لتر لكل مم من ET0، على أساس وسط 10 مزارع تجارية في أبوظبي، 70,000 لتر لكل نخلة في السنة (المعيني وآخرون 2019)",
    src_et0_live: "الطقس: التبخر المرجعي (ET0، طريقة الفاو 56) عند مزرعتك هالأسبوع، من Open-Meteo",
    src_et0_fallback: "الطقس: التبخر المعتاد في ليوا لهالشهر (الطقس المباشر ما كان متوفر)",
    src_leaching: "غسيل الملح: جدول تحمّل نخيل التمر للملوحة من الفاو (الجدول 39) ومعادلة الغسيل في نشرة الفاو 29",
    src_safety: "الزيادة للأمان: 10 إلى 25٪ (دليل إيكبا لنخيل التمر)",
    src_ecw: "الملوحة: تقدير لماي ليوا الجوفي (IWMI 2017). قيس الماي اللي تسقي فيه عشان نتيجة أدق.",
    src_method_link: "طريقة الحساب كاملة وحدودها (GitHub، بالإنجليزي)",

    salinity_ok: "ملوحة الماي ضمن الحد اللي ما يقلل إنتاج النخل.",
    salinity_caution: "الماي مالح: ممكن ينقص الإنتاج لين 10٪ تقريباً. لا تنزل تحت الحد الآمن؛ ماي غسيل الملح مهم.",
    salinity_high: "الماي مالح وايد: ممكن ينقص الإنتاج من 10 إلى 50٪. التزم بالحد الآمن وحاول تخلطه بماي أعذب.",
    salinity_severe: "الماي مالح بزيادة: أعلى من الحد اللي ينقص عنده إنتاج النخل للنص. خذ نصيحة الإرشاد الزراعي في جهاز أبوظبي للزراعة والسلامة الغذائية.",

    warn_ec_estimated: "الملوحة تقديرية. قيس الماي اللي تسقي فيه عشان نتيجة أدق.",
    warn_weather_fallback: "الطقس المباشر ما كان متوفر؛ حسبنا على الطقس المعتاد لهالشهر.",
    weather_saved: "ما قدرنا نوصل لخدمة الطقس؛ حسبنا على الطقس المحفوظ من {date}.",
    warn_palm_density_high: "عدد النخل وايد على هالمساحة. تأكد من العدد أو من حدود المزرعة.",
    warn_under_leaching: "انتبه: الري الحين أقل من الحد الآمن لملوحة هالماي.",
    footer: "مجاني ومفتوح المصدر. النتايج تقديرية وما تغني عن نصيحة جهاز أبوظبي للزراعة والسلامة الغذائية أو مهندس زراعي.",
    judges_link: "لجنة التحكيم (بالإنجليزي)",

    intro: "3 خطوات: ارسم مزرعتك ← اكتب عدد النخل والماي ← خذ جدول ري آمن للعامل.",
    example_btn: "▶ شوف مثال جاهز",
    example_hint: "مب في المزرعة الحين؟ شوف نتيجة كاملة بضغطة وحدة.",
    example_note: "هذا مثال: المكان مزرعة نخل في ليوا، بس الأرقام من عندنا، مب أرقام مزرعة حقيقية.",
    example_leave: "احسب حق مزرعتي",
    farm_example: "مزرعة مثال",

    unit_s: "ث",
    unit_l: "لتر",
    wl_en: "الإنجليزي",
    wl_ar: "العربي",
    wl_ur: "الأوردو",
    wl_hi: "الهندي",
    wl_ml: "المليباري",
    wl_bn: "البنغالي",

    sat_title: "فحص بالقمر الصناعي",
    sat_loading: "قاعدين نشيّك على آخر صورة من القمر الصناعي…",
    sat_waking: "سيرفر القمر الصناعي كان راقد وقاعدين نقوّمه. ممكن ياخذ لين دقيقة. حساب الماي جاهز وما يعتمد عليه.",
    sat_image: "الصورة: {date} · غيوم {cloud}٪ · عمرها {age|day}",
    sat_images: "الصور: من {from} إلى {to} · دمجنا {n|img} بدون غيوم · أحدثها عمرها {age|day}",
    sat_older: "صورة أقدم: ما في صورة صافية في آخر 10 أيام.",
    sat_weaker_pct: "تقريباً {pct}٪ من مزرعتك (البرتقالي على الخريطة) باينة أضعف من الباقي. شيّك على النقّاطات والهوزات والتربة هناك أول.",
    sat_mixed: "انتبه: الحشيش أو اليت تحت النخل يبان أخضر أكثر من فوق، والفراغات أو الرمل يبانون أضعف. فالبرتقالي معناه «شيّك هني أول»، مب «هالنخل مريض».",
    sat_none_weaker: "ما في مكان باين أضعف بوضوح من باقي المزرعة.",
    sat_legend_weaker: "أضعف",
    sat_legend_stronger: "أقوى",
    sat_trend: "مقارنة مع {date}: {dir}",
    trend_greener: "أخضر أكثر",
    trend_stable: "تقريباً نفسه",
    trend_less_green: "أقل خضار: شيّك على الري",
    sat_relative: "مقارنة بين أجزاء مزرعتك بس. ندمج أكثر من صورة عشان يوم غبار واحد ما يطلّع مكان ضعيف غلط، وما نحسب البكسلات اللي على الحدود لأنها تخلط النخل بالرمل. صور القمر الصناعي ما نستخدمها لحساب اللترات.",
    sat_sparse: "الخضار قليل داخل هالحدود في صورة القمر الصناعي ({date}). يمكن المزرعة جديدة أو النخل متفرق أو ما ينسقى، أو الحدود مب مضبوطة.",
    sat_too_small: "المزرعة صغيرة وايد على صور القمر الصناعي (دقتها 10 م).",
    sat_too_large: "الحدود أكبر من المسموح لفحص القمر الصناعي (500 هكتار بالأكثر).",
    sat_no_image: "ما في صورة صافية في آخر 30 يوم. حسبنا الماي على الطقس بس.",
    sat_unavailable: "خدمة القمر الصناعي مب متوفرة الحين. حساب الماي ما تأثر.",
  },
};

// Worker schedule card: short, mostly numbers. Draft translations.
// `name` is the language's own name, used only in docs; the app shows the
// language name in the owner's UI language (wl_* above).
const WORKER = {
  en: {
    name: "English",
    title: "Watering schedule",
    every_day: "Every day",
    days_week: "{n|day} a week",
    valve: "Valve {n}",
    minutes: "{m} min",
    min_rule: "Never less than {m} min per valve, or salt stays in the soil.",
    max_rule: "Not more: extra water is wasted.",
    week_of: "Week of {date}",
    trial_note: "Trial: only valve 1 changes. Keep the other valves as before.",
    ask_owner: "Palms look weak? Tell the owner.",
  },
  ar: {
    name: "العربية",
    title: "جدول الري",
    every_day: "كل يوم",
    days_week: "{n|day} في الأسبوع",
    valve: "المحبس {n}",
    minutes: "{m|min}",
    min_rule: "لا تشغّل أي محبس أقل من {m|min}، وإلا الملح يقعد في التربة.",
    max_rule: "ولا أكثر: الماي الزيادة يروح خسارة.",
    week_of: "أسبوع {date}",
    trial_note: "تجربة: بس المحبس 1 يتغيّر. خلّ باقي المحابس مثل قبل.",
    ask_owner: "إذا النخل بان ضعيف، خبّر صاحب العزبة.",
  },
  ur: {
    name: "اردو",
    title: "پانی دینے کا شیڈول",
    every_day: "ہر روز",
    days_week: "ہفتے میں {n} دن",
    valve: "والو {n}",
    minutes: "{m} منٹ",
    min_rule: "ہر والو {m} منٹ سے کم نہ چلائیں، ورنہ نمک مٹی میں رہ جاتا ہے۔",
    max_rule: "زیادہ بھی نہ چلائیں: اضافی پانی ضائع ہوتا ہے۔",
    week_of: "ہفتہ: {date}",
    trial_note: "آزمائش: صرف والو 1 بدلا ہے۔ باقی والو پہلے کی طرح چلائیں۔",
    ask_owner: "اگر کھجور کے درخت کمزور لگیں تو مالک کو بتائیں۔",
  },
  hi: {
    name: "हिन्दी",
    title: "पानी देने का समय",
    every_day: "हर दिन",
    days_week: "हफ्ते में {n} दिन",
    valve: "वाल्व {n}",
    minutes: "{m} मिनट",
    min_rule: "हर वाल्व {m} मिनट से कम न चलाएँ, वरना नमक मिट्टी में रह जाता है।",
    max_rule: "ज़्यादा भी न चलाएँ: ज़्यादा पानी बर्बाद होता है।",
    week_of: "सप्ताह: {date}",
    trial_note: "ट्रायल: सिर्फ़ वाल्व 1 बदला है। बाकी वाल्व पहले की तरह चलाएँ।",
    ask_owner: "अगर खजूर के पेड़ कमज़ोर दिखें, तो मालिक को बताएँ।",
  },
  ml: {
    name: "മലയാളം",
    title: "നനയ്ക്കൽ സമയക്രമം",
    every_day: "എല്ലാ ദിവസവും",
    days_week: "ആഴ്ചയിൽ {n} ദിവസം",
    valve: "വാൽവ് {n}",
    minutes: "{m} മിനിറ്റ്",
    min_rule: "ഓരോ വാൽവും {m} മിനിറ്റിൽ കുറയ്ക്കരുത്, അല്ലെങ്കിൽ ഉപ്പ് മണ്ണിൽ തങ്ങും.",
    max_rule: "കൂടുതലും പാടില്ല: അധിക വെള്ളം പാഴാകും.",
    week_of: "ആഴ്ച: {date}",
    trial_note: "പരീക്ഷണം: വാൽവ് 1 മാത്രം മാറ്റി. മറ്റ് വാൽവുകൾ പഴയതുപോലെ തുടരുക.",
    ask_owner: "ഈന്തപ്പനകൾ ക്ഷീണിച്ചതായി തോന്നിയാൽ ഉടമയെ അറിയിക്കുക.",
  },
  bn: {
    name: "বাংলা",
    title: "পানি দেওয়ার সময়সূচি",
    every_day: "প্রতিদিন",
    days_week: "সপ্তাহে {n} দিন",
    valve: "ভালভ {n}",
    minutes: "{m} মিনিট",
    min_rule: "প্রতিটি ভালভ {m} মিনিটের কম চালাবেন না, না হলে লবণ মাটিতে থেকে যায়।",
    max_rule: "বেশিও চালাবেন না: বাড়তি পানি নষ্ট হয়।",
    week_of: "সপ্তাহ: {date}",
    trial_note: "পরীক্ষা: শুধু ভালভ 1 বদলেছে। বাকি ভালভ আগের মতোই চালান।",
    ask_owner: "খেজুর গাছ দুর্বল দেখালে মালিককে জানান।",
  },
};
const RTL_LANGS = ["ar", "ur"];

let LANG = "en";

// Counted words. "{n|min}" in a string becomes the number with the right
// word form, the way people actually say it:
//   Arabic: 1 → "دقيقة", 2 → "دقيقتين", 3–10 → "3 دقايق", 11+ or 7.5 → "11 دقيقة"
//   English: 1 → "1 day", 3 → "3 days"
const COUNTED = {
  ar: {
    min: ["دقيقة", "دقيقتين", "دقايق", "دقيقة"],
    day: ["يوم", "يومين", "أيام", "يوم"],
    hour: ["ساعة", "ساعتين", "ساعات", "ساعة"],
    img: ["صورة", "صورتين", "صور", "صورة"],
  },
  en: {
    min: ["min", "min"],
    day: ["day", "days"],
    hour: ["hour", "hours"],
    img: ["image", "images"],
  },
};

// Zero said as words: an image taken today is "less than a day old".
const COUNTED_ZERO = {
  ar: { day: "أقل من يوم" },
  en: { day: "less than a day" },
};

function counted(lang, value, unit) {
  const forms = (COUNTED[lang] || COUNTED.en)[unit] || COUNTED.en[unit];
  if (!forms) return String(value);
  const n = Number(String(value).replace(/,/g, ""));
  const zero = (COUNTED_ZERO[lang] || COUNTED_ZERO.en)[unit];
  if (n === 0 && zero) return zero;
  const whole = Number.isInteger(n);
  if (forms.length === 4) {
    if (whole && n === 1) return forms[0];
    if (whole && n === 2) return forms[1];
    if (whole && n >= 3 && n <= 10) return `${value} ${forms[2]}`;
    return `${value} ${forms[3]}`;
  }
  return `${value} ${whole && n === 1 ? forms[0] : forms[1]}`;
}

function fill(s, vars, lang = LANG) {
  return s.replace(/\{(\w+)(?:\|(\w+))?\}/g, (m, k, unit) => {
    if (!(k in vars)) return m;
    return unit ? counted(lang, vars[k], unit) : vars[k];
  });
}

function t(key, vars = {}) {
  const s = (STRINGS[LANG] && STRINGS[LANG][key]) ?? STRINGS.en[key] ?? key;
  return fill(s, vars, STRINGS[LANG] && STRINGS[LANG][key] ? LANG : "en");
}

function tw(lang, key, vars = {}) {
  const s = (WORKER[lang] && WORKER[lang][key]) ?? WORKER.en[key] ?? key;
  return fill(s, vars, WORKER[lang] && WORKER[lang][key] ? lang : "en");
}

function setLang(lang) {
  LANG = STRINGS[lang] ? lang : "en";
  document.documentElement.lang = LANG;
  document.documentElement.dir = RTL_LANGS.includes(LANG) ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPh);
  });
  document.title = `${t("app_name")}: ${t("tagline")}`;
}
