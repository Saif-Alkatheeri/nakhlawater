// All user-facing text goes through t(). App UI: English + Arabic (RTL).
// The Arabic UI uses a light Emirati / Gulf register for everyday prompts
// ("كم نخلة عندك؟", "السطل تروس") and clear, plain Arabic for warnings and
// method text, so it reads naturally to Liwa owners without losing precision.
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
    draw_hint: "Tap each corner of the farm, going around the edge",
    draw_fixed: "We re-ordered the corners so the outline doesn't cross itself.",
    locate_asking: "If your phone asks to share your location, tap Allow.",
    locate_denied: "Location is blocked for this site. Tap the lock 🔒 (or ⓘ) next to the web address and allow Location, then tap \"My location\" again. On iPhone: Settings › Privacy › Location Services › Safari. Or just move the map by hand.",
    locate_timeout: "Finding your location took too long. Try again outdoors, or move the map by hand.",
    locate_unavailable: "Couldn't find your location. Check that Location (GPS) is turned on in your phone settings, or move the map by hand.",
    locate_unsupported: "This browser can't share your location. Move the map by hand.",
    map_photo: "Map photo: {date}",

    step1: "Your farm",
    step1_hint: "On the map: tap \"My location\" if you are at the farm, then \"Draw farm\" and tap each corner.",
    farm_none: "Not drawn yet",
    farm_area: "Farm area: {ha} ha",

    step2: "Number of palms",
    palms_ph: "e.g. 120",

    step3: "Well water salinity",
    step3_hint: "From an ADAFSA water test or an EC meter. Leave empty if you don't know; we will use a regional estimate.",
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
    err_server: "Could not reach the NakhlaWater server. Check your connection and try again.",

    res_title: "Safe water this week",
    per_palm_week: "litres per palm per week",
    per_palm_day: "{lo}–{hi} L per palm per day",
    whole_farm: "Whole farm: {lo}–{hi} m³ per week",
    split_title: "Where the water goes (per palm per day)",
    split_need: "Palm need",
    split_leach: "Salt washing",
    split_safety: "Safety margin",
    why_title: "Why not less?",
    why_body: "Your well water carries salt. If you give only what the palm drinks, that salt stays in the root zone and the soil gets saltier every week. The extra \"salt washing\" water ({lo}–{hi}% of the total) pushes the salt below the roots.",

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
    flow_line: "Measured flow: {lpm} L/min per palm",
    confidence: "Confidence: {level}",
    conf_low: "low",
    conf_medium: "medium",
    conf_high: "high",
    sources: "Sources and method",

    src_palm_need: "Palm need: 17–24 L per mm of ET0, calibrated to sap-flow measurements on UAE farms (ICBA; Al-Muaini et al. 2019)",
    src_et0_live: "Weather: this week's FAO-56 reference evaporation (ET0) at your farm, from Open-Meteo",
    src_et0_fallback: "Weather: typical Liwa ET0 for this month (live weather was unavailable)",
    src_leaching: "Salt washing: FAO date palm salt-tolerance table (Table 39) and the FAO-29 leaching formula",
    src_safety: "Safety margin: 10–25% (ICBA date palm guideline)",
    src_ecw: "Salinity: regional estimate for Liwa wells (IWMI 2017). Measure your own well water for a reliable result.",
    src_method_link: "Full method and limitations (GitHub)",

    salinity_ok: "Water salinity is within the date palm's no-yield-loss limit.",
    salinity_caution: "Salty water: up to ~10% yield loss is possible. Do not cut below the safe range; the salt-washing water matters.",
    salinity_high: "Very salty water: yield losses of 10–50% are possible. Keep to the safe range and consider blending with better water.",
    salinity_severe: "Extremely salty water: beyond the level where date palm yield halves. Get advice from ADAFSA extension services.",

    warn_ec_estimated: "Salinity was estimated. Measure your well water for a reliable answer.",
    warn_weather_fallback: "Live weather was unavailable; using typical weather for this month.",
    warn_palm_density_high: "That is a lot of palms for this area. Please check the palm count or the farm outline.",
    warn_under_leaching: "Warning: current watering is below the safe minimum for this water's salt level.",
    footer: "Free and open source. Results are estimates; they do not replace advice from ADAFSA or an agronomist.",

    intro: "3 steps: draw your farm → enter palms and water → get a safe schedule for your worker.",
    waking: "Starting the server… the first use can take up to a minute.",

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
    sat_image: "Image: {date} · {cloud}% cloud · {age} days old",
    sat_images: "Images: {from} – {to} · {n} clear dates combined · newest is {age} days old",
    sat_older: "Older image: no clear one in the last 10 days.",
    sat_weaker_pct: "About {pct}% of your farm (orange on the map) looks weaker than the rest. Check the drippers, hoses and soil there first.",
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
    draw_hint: "اضغط على كل زاوية من المزرعة، بالترتيب حول الحدود",
    draw_fixed: "رتّبنا الزوايا عشان الحدود ما تتقاطع.",
    locate_asking: "إذا التلفون سألك عن الموقع، اضغط «سماح».",
    locate_denied: "الموقع مقفول لهذي الصفحة. اضغط على القفل 🔒 (أو ⓘ) جنب عنوان الموقع فوق، وخلّ «الموقع» مسموح، وبعدها اضغط «موقعي» مرة ثانية. في الآيفون: الإعدادات › الخصوصية › خدمات الموقع › Safari. أو حرّك الخريطة بيدك.",
    locate_timeout: "تحديد الموقع طوّل. جرّب مرة ثانية في مكان مفتوح، أو حرّك الخريطة بيدك.",
    locate_unavailable: "ما قدرنا نحدد موقعك. تأكد إن خدمة الموقع (GPS) شغّالة في إعدادات التلفون، أو حرّك الخريطة بيدك.",
    locate_unsupported: "هالمتصفح ما يقدر يحدد موقعك. حرّك الخريطة بيدك.",
    map_photo: "تاريخ صورة الخريطة: {date}",

    step1: "مزرعتك",
    step1_hint: "على الخريطة: اضغط «موقعي» إذا انت في المزرعة، بعدها «ارسم المزرعة» واضغط على كل زاوية.",
    farm_none: "بعدك ما رسمتها",
    farm_area: "مساحة المزرعة: {ha} هكتار",

    step2: "كم نخلة عندك؟",
    palms_ph: "مثلاً 120",

    step3: "ملوحة ماي البئر",
    step3_hint: "من فحص الماي عند جهاز أبوظبي للزراعة والسلامة الغذائية أو جهاز قياس EC. إذا ما تعرفها خلّها فاضية، وبنستخدم تقدير للمنطقة.",
    unit_ds: "EC (ديسيسيمنز/م)",
    unit_ppm: "TDS (جزء بالمليون)",
    ec_ph: "مثلاً 4.0",

    step4: "اختبار السطل (دقيقة وحدة)",
    optional: "ننصح فيه",
    step4_hint: "حط سطل تحت نقّاط أو هوز عند نخلة وحدة. شغّل المؤقت، ووقّفه لين يتروس السطل.",
    bucket_l: "حجم السطل (لتر)",
    seconds: "كم ثانية لين يتروس",
    outlets: "كم نقّاط / هوز لكل نخلة",
    timer_start: "شغّل المؤقت",
    timer_stop: "السطل تروس",
    timer_reset: "من جديد",

    step5: "الري الحين",
    step5_hint: "شلون تسقون المزرعة الحين، عشان نبيّن لك كم بتوفّر.",
    cur_minutes: "كم دقيقة لكل محبس الحين",
    sessions: "كم يوم في الأسبوع",
    valves: "كم محبس",
    start_time: "وقت البداية",

    calc_btn: "احسب الماي الآمن",
    calculating: "قاعدين نحسب…",
    err_no_farm: "ارسم مزرعتك على الخريطة أول.",
    err_no_palms: "اكتب كم نخلة عندك.",
    err_server: "ما قدرنا نوصل للسيرفر. تأكد من الإنترنت وجرّب مرة ثانية.",

    res_title: "الماي الآمن هالأسبوع",
    per_palm_week: "لتر لكل نخلة في الأسبوع",
    per_palm_day: "{lo}–{hi} لتر لكل نخلة في اليوم",
    whole_farm: "المزرعة كلها: {lo}–{hi} م³ في الأسبوع",
    split_title: "وين يروح الماي (لكل نخلة في اليوم)",
    split_need: "حاجة النخلة",
    split_leach: "غسيل الملح",
    split_safety: "هامش أمان",
    why_title: "ليش مب أقل؟",
    why_body: "ماي البئر فيه ملح. إذا عطيت النخلة بس اللي تشربه، الملح يقعد عند العروق والتربة تملح أكثر كل أسبوع. الماي الزيادة حق «غسيل الملح» ({lo}–{hi}٪ من المجموع) يدز الملح تحت العروق.",

    now_title: "مزرعتك الحين",
    now_line: "الحين: تقريباً {l} لتر لكل نخلة في الأسبوع",
    status_over: "أكثر من الحاجة. تقدر تقلل الماي بأمان.",
    status_within: "انت داخل النطاق الآمن. خلّك عليه.",
    status_under: "أقل من الحد الأدنى الآمن. الملح ممكن يتجمّع في التربة. زِد الري.",
    save_pct: "ماي أقل",
    save_m3: "م³ توفير في الأسبوع",
    save_pump: "ساعة تشغيل مضخة أقل في الأسبوع",

    card_heading: "جدول العامل",
    card_lang: "لغة العامل",
    card_need_bucket: "سوّ اختبار السطل (الخطوة 4) عشان نحوّل اللترات لدقايق لكل محبس.",
    share_wa: "أرسل في الواتساب",
    share_any: "شارك",
    copy: "انسخ النص",
    copied: "انتسخ",
    card_assume: "نفترض إن كل محبس يسقي نفس عدد النخل، والمحابس تشتغل وحدة بعد وحدة.",

    weather_line: "طلب التبخر هالأسبوع (ET0): {et0} مم/يوم{past}",
    weather_past: " (الأسبوع اللي طاف: {past} مم/يوم)",
    ec_line_measured: "الملوحة المستخدمة: {ec} ديسيسيمنز/م (قياسك)",
    ec_line_default: "الملوحة المستخدمة: {lo}–{hi} ديسيسيمنز/م (تقدير للمنطقة، مب مقاسة)",
    flow_line: "التدفق المقاس: {lpm} لتر/دقيقة لكل نخلة",
    confidence: "مستوى الثقة: {level}",
    conf_low: "منخفض",
    conf_medium: "متوسط",
    conf_high: "مرتفع",
    sources: "المصادر وطريقة الحساب",

    src_palm_need: "حاجة النخلة: 17–24 لتر لكل مم من ET0، معايرة على قياسات تدفق العصارة في مزارع الإمارات (إيكبا؛ المعيني وآخرون 2019)",
    src_et0_live: "الطقس: التبخر المرجعي (ET0، طريقة الفاو 56) عند مزرعتك هالأسبوع، من Open-Meteo",
    src_et0_fallback: "الطقس: معدل ET0 المعتاد في ليوا لهذا الشهر (الطقس المباشر ما كان متوفر)",
    src_leaching: "غسيل الملح: جدول تحمّل نخيل التمر للملوحة من الفاو (الجدول 39) ومعادلة الغسيل في نشرة الفاو 29",
    src_safety: "هامش الأمان: 10–25٪ (دليل إيكبا لنخيل التمر)",
    src_ecw: "الملوحة: تقدير لآبار ليوا (IWMI 2017). قِس ماي بئرك عشان نتيجة أدق.",
    src_method_link: "طريقة الحساب كاملة وحدودها (GitHub، بالإنجليزي)",

    salinity_ok: "ملوحة الماي ضمن الحد اللي ما يقلل إنتاج النخل.",
    salinity_caution: "ماي مالح: ممكن ينقص الإنتاج لين 10٪ تقريباً. لا تنزل تحت النطاق الآمن؛ ماي غسيل الملح مهم.",
    salinity_high: "ماي مالح وايد: ممكن ينقص الإنتاج من 10 إلى 50٪. التزم بالنطاق الآمن وفكّر تخلطه بماي أحسن.",
    salinity_severe: "ماي مالح جداً: أعلى من المستوى اللي ينقص عنده إنتاج النخل للنص. اطلب نصيحة الإرشاد الزراعي في جهاز أبوظبي للزراعة والسلامة الغذائية.",

    warn_ec_estimated: "الملوحة تقديرية. قِس ماي البئر عشان نتيجة أدق.",
    warn_weather_fallback: "الطقس المباشر ما كان متوفر؛ استخدمنا الطقس المعتاد لهذا الشهر.",
    warn_palm_density_high: "عدد النخل وايد على هالمساحة. تأكد من العدد أو من حدود المزرعة.",
    warn_under_leaching: "تحذير: الري الحين أقل من الحد الأدنى الآمن لملوحة هالماي.",
    footer: "مجاني ومفتوح المصدر. النتايج تقديرية وما تغني عن نصيحة جهاز أبوظبي للزراعة والسلامة الغذائية أو مهندس زراعي.",

    intro: "3 خطوات: ارسم مزرعتك ← اكتب عدد النخل والماي ← خذ جدول ري آمن للعامل.",
    waking: "قاعدين نشغّل السيرفر… أول مرة ممكن تاخذ لين دقيقة.",

    unit_s: "ث",
    unit_l: "لتر",
    wl_en: "الإنجليزية",
    wl_ar: "العربية",
    wl_ur: "الأوردو",
    wl_hi: "الهندية",
    wl_ml: "المالايالامية",
    wl_bn: "البنغالية",

    sat_title: "فحص بالقمر الصناعي",
    sat_loading: "قاعدين نشيّك على آخر صورة من القمر الصناعي…",
    sat_image: "الصورة: {date} · غيوم {cloud}٪ · عمرها {age} يوم",
    sat_images: "الصور: {from} – {to} · {n} صور صافية مدموجة · أحدثها عمرها {age} يوم",
    sat_older: "صورة أقدم: ما في صورة صافية في آخر 10 أيام.",
    sat_weaker_pct: "تقريباً {pct}٪ من مزرعتك (البرتقالي على الخريطة) باينة أضعف من الباقي. شيّك على النقّاطات والهوزات والتربة هناك أول.",
    sat_none_weaker: "ما في منطقة باينة أضعف بوضوح من باقي المزرعة.",
    sat_legend_weaker: "أضعف",
    sat_legend_stronger: "أقوى",
    sat_trend: "مقارنة مع {date}: {dir}",
    trend_greener: "أخضر أكثر",
    trend_stable: "تقريباً نفسها",
    trend_less_green: "أقل خضار: شيّك على الري",
    sat_relative: "مقارنة نسبية بس: نقارن أجزاء مزرعتك ببعضها. ندمج أكثر من صورة عشان يوم غبار واحد ما يطلّع منطقة ضعيفة غلط، والبكسلات اللي على الحدود بالضبط ما نحسبها لأنها تخلط النخل بالرمل. صور القمر الصناعي ما تُستخدم لحساب اللترات.",
    sat_sparse: "الخضار قليل داخل هالحدود في صورة القمر الصناعي ({date}). يمكن المزرعة جديدة أو النخل متفرق أو ما ينسقى، أو الحدود مب مضبوطة.",
    sat_too_small: "المزرعة أصغر من إنها تنقارن بصور دقتها 10 م.",
    sat_too_large: "الحدود أكبر من المسموح لفحص القمر الصناعي (500 هكتار كحد أقصى).",
    sat_no_image: "ما في صورة صافية في آخر 30 يوم. تقدير الماي على الطقس بس.",
    sat_unavailable: "خدمة القمر الصناعي مب متوفرة الحين. تقدير الماي ما تأثر.",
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
    days_week: "{n} days a week",
    valve: "Valve {n}",
    minutes: "{m} min",
    min_rule: "Never less than {m} min per valve, or salt stays in the soil.",
    max_rule: "Not more: extra water is wasted.",
    week_of: "Week of {date}",
    ask_owner: "Palms look weak? Tell the owner.",
  },
  ar: {
    name: "العربية",
    title: "جدول الري",
    every_day: "كل يوم",
    days_week: "{n} أيام في الأسبوع",
    valve: "المحبس {n}",
    minutes: "{m} دقيقة",
    min_rule: "لا تشغّله أقل من {m} دقيقة لكل محبس، وإلا الملح يقعد في التربة.",
    max_rule: "ولا أكثر: الماي الزيادة يروح خسارة.",
    week_of: "أسبوع {date}",
    ask_owner: "إذا النخل بان ضعيف، خبّر صاحب المزرعة.",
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
    ask_owner: "খেজুর গাছ দুর্বল দেখালে মালিককে জানান।",
  },
};
const RTL_LANGS = ["ar", "ur"];

let LANG = "en";

function fill(s, vars) {
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

function t(key, vars = {}) {
  const s = (STRINGS[LANG] && STRINGS[LANG][key]) ?? STRINGS.en[key] ?? key;
  return fill(s, vars);
}

function tw(lang, key, vars = {}) {
  const s = (WORKER[lang] && WORKER[lang][key]) ?? WORKER.en[key] ?? key;
  return fill(s, vars);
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
