// All user-facing text goes through t(). App UI: English + Arabic (RTL).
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
    draw_hint: "Tap each corner of the farm",
    locate_err: "Could not get your location. Move the map by hand.",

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

    sat_title: "Satellite check",
    sat_loading: "Checking the latest satellite image…",
    sat_image: "Image: {date} · {cloud}% cloud · {age} days old",
    sat_older: "Older image: no clear one in the last 10 days.",
    sat_weaker_pct: "About {pct}% of your farm (orange on the map) looks weaker than the rest. Check the drippers, hoses and soil there first.",
    sat_none_weaker: "No zone looks clearly weaker than the rest of the farm.",
    sat_legend_weaker: "weaker",
    sat_legend_stronger: "stronger",
    sat_trend: "Compared with {date}: {dir}",
    trend_greener: "greener",
    trend_stable: "about the same",
    trend_less_green: "less green: check irrigation",
    sat_relative: "Relative comparison only. Satellite data is not used to calculate litres.",
    sat_sparse: "Little green canopy is visible from space inside this outline ({date}). The farm may be young, sparse or not irrigated, or the outline may be off.",
    sat_too_small: "This farm is too small for a 10 m satellite comparison.",
    sat_too_large: "This outline is too large for the satellite check (max 500 ha).",
    sat_no_image: "No clear satellite image in the last 30 days. The water estimate uses weather only.",
    sat_unavailable: "The satellite service is not available right now. The water estimate is not affected.",
  },

  ar: {
    app_name: "نخلة ووتر",
    tagline: "أقل كمية ماء آمنة لنخيلك",
    lang_label: "اللغة",

    locate_btn: "موقعي",
    draw_btn: "ارسم المزرعة",
    redraw_btn: "أعد الرسم",
    finish_btn: "تم",
    undo_btn: "تراجع",
    draw_hint: "اضغط على كل زاوية من زوايا المزرعة",
    locate_err: "تعذر تحديد موقعك. حرّك الخريطة يدويًا.",

    step1: "مزرعتك",
    step1_hint: "على الخريطة: اضغط \"موقعي\" إذا كنت في المزرعة، ثم \"ارسم المزرعة\" واضغط على كل زاوية.",
    farm_none: "لم تُرسم بعد",
    farm_area: "مساحة المزرعة: {ha} هكتار",

    step2: "عدد النخيل",
    palms_ph: "مثال: 120",

    step3: "ملوحة ماء البئر",
    step3_hint: "من فحص المياه لدى جهاز أبوظبي للزراعة والسلامة الغذائية أو جهاز قياس EC. اتركه فارغًا إذا لم تكن تعرف، وسنستخدم تقديرًا للمنطقة.",
    unit_ds: "EC (ديسيسيمنز/م)",
    unit_ppm: "TDS (جزء بالمليون)",
    ec_ph: "مثال: 4.0",

    step4: "اختبار الدلو (دقيقة واحدة)",
    optional: "مُستحسن",
    step4_hint: "ضع دلوًا تحت نقّاط أو خرطوم واحد عند نخلة. شغّل المؤقت، وأوقفه عندما يمتلئ الدلو.",
    bucket_l: "حجم الدلو (لتر)",
    seconds: "ثوانٍ حتى الامتلاء",
    outlets: "عدد النقّاطات / الخراطيم لكل نخلة",
    timer_start: "ابدأ المؤقت",
    timer_stop: "امتلأ الدلو",
    timer_reset: "إعادة",

    step5: "طريقة الري الحالية",
    step5_hint: "كيف تُروى المزرعة اليوم؛ لنُظهر لك كم توفر.",
    cur_minutes: "الدقائق لكل محبس حاليًا",
    sessions: "أيام في الأسبوع",
    valves: "عدد المحابس",
    start_time: "وقت البدء",

    calc_btn: "احسب الماء الآمن",
    calculating: "جارٍ الحساب…",
    err_no_farm: "يرجى رسم المزرعة على الخريطة أولًا.",
    err_no_palms: "يرجى إدخال عدد النخيل.",
    err_server: "تعذر الوصول إلى خادم نخلة ووتر. تحقق من الاتصال وحاول مرة أخرى.",

    res_title: "الماء الآمن لهذا الأسبوع",
    per_palm_week: "لتر لكل نخلة في الأسبوع",
    per_palm_day: "{lo}–{hi} لتر لكل نخلة في اليوم",
    whole_farm: "المزرعة كاملة: {lo}–{hi} م³ في الأسبوع",
    split_title: "توزيع الماء (لكل نخلة في اليوم)",
    split_need: "حاجة النخلة",
    split_leach: "غسل الأملاح",
    split_safety: "هامش أمان",
    why_title: "لماذا ليس أقل؟",
    why_body: "ماء البئر يحمل أملاحًا. إذا أعطيت النخلة ما تشربه فقط، تبقى الأملاح في منطقة الجذور وتزداد ملوحة التربة كل أسبوع. الماء الإضافي لـ\"غسل الأملاح\" ({lo}–{hi}٪ من المجموع) يدفع الملح إلى ما تحت الجذور.",

    now_title: "مزرعتك اليوم",
    now_line: "حاليًا: حوالي {l} لتر لكل نخلة في الأسبوع",
    status_over: "أكثر من الحاجة. يمكنك تقليل الماء بأمان.",
    status_within: "ضمن النطاق الآمن. حافظ عليه.",
    status_under: "أقل من الحد الأدنى الآمن. قد تتراكم الأملاح في التربة. زِد الري.",
    save_pct: "ماء أقل",
    save_m3: "م³ توفير في الأسبوع",
    save_pump: "ساعات تشغيل مضخة أقل في الأسبوع",

    card_heading: "بطاقة جدول العامل",
    card_lang: "لغة العامل",
    card_need_bucket: "قم باختبار الدلو (الخطوة 4) لتحويل اللترات إلى دقائق لكل محبس.",
    share_wa: "أرسل عبر واتساب",
    share_any: "مشاركة",
    copy: "نسخ النص",
    copied: "تم النسخ",
    card_assume: "يفترض أن كل محبس يروي العدد نفسه من النخيل وأن المحابس تعمل واحدًا بعد الآخر.",

    weather_line: "طلب التبخر هذا الأسبوع (ET0): {et0} مم/يوم{past}",
    weather_past: " (الأسبوع الماضي: {past} مم/يوم)",
    ec_line_measured: "الملوحة المستخدمة: {ec} ديسيسيمنز/م (قياسك)",
    ec_line_default: "الملوحة المستخدمة: {lo}–{hi} ديسيسيمنز/م (تقدير للمنطقة، غير مقاس)",
    flow_line: "التدفق المقاس: {lpm} لتر/دقيقة لكل نخلة",
    confidence: "مستوى الثقة: {level}",
    conf_low: "منخفض",
    conf_medium: "متوسط",
    conf_high: "مرتفع",
    sources: "المصادر والطريقة",

    salinity_ok: "ملوحة الماء ضمن الحد الذي لا يقلل إنتاج النخيل.",
    salinity_caution: "ماء مالح: قد ينخفض الإنتاج حتى 10٪ تقريبًا. لا تنزل تحت النطاق الآمن؛ ماء غسل الأملاح مهم.",
    salinity_high: "ماء شديد الملوحة: قد ينخفض الإنتاج بين 10 و50٪. التزم بالنطاق الآمن وفكّر في خلطه بماء أفضل.",
    salinity_severe: "ماء بالغ الملوحة: أعلى من المستوى الذي ينخفض عنده الإنتاج إلى النصف. اطلب مشورة الإرشاد الزراعي.",

    warn_ec_estimated: "الملوحة مُقدّرة. قِس ماء بئرك للحصول على نتيجة موثوقة.",
    warn_weather_fallback: "تعذر جلب الطقس المباشر؛ نستخدم الطقس المعتاد لهذا الشهر.",
    warn_palm_density_high: "عدد النخيل كبير لهذه المساحة. يرجى التحقق من العدد أو حدود المزرعة.",
    warn_under_leaching: "تحذير: الري الحالي أقل من الحد الأدنى الآمن لملوحة هذا الماء.",
    footer: "مجاني ومفتوح المصدر. النتائج تقديرية ولا تغني عن مشورة جهاز أبوظبي للزراعة والسلامة الغذائية أو مهندس زراعي.",

    intro: "3 خطوات: ارسم مزرعتك ← أدخل عدد النخيل والماء ← احصل على جدول ري آمن للعامل.",
    waking: "جارٍ تشغيل الخادم… قد يستغرق الاستخدام الأول حتى دقيقة.",

    sat_title: "فحص بالأقمار الصناعية",
    sat_loading: "جارٍ فحص أحدث صورة من الأقمار الصناعية…",
    sat_image: "الصورة: {date} · غيوم {cloud}٪ · عمرها {age} يوم",
    sat_older: "صورة أقدم: لا توجد صورة صافية خلال آخر 10 أيام.",
    sat_weaker_pct: "حوالي {pct}٪ من مزرعتك (باللون البرتقالي على الخريطة) تبدو أضعف من البقية. افحص النقّاطات والخراطيم والتربة هناك أولًا.",
    sat_none_weaker: "لا توجد منطقة تبدو أضعف بوضوح من بقية المزرعة.",
    sat_legend_weaker: "أضعف",
    sat_legend_stronger: "أقوى",
    sat_trend: "مقارنة مع {date}: {dir}",
    trend_greener: "أكثر اخضرارًا",
    trend_stable: "تقريبًا كما هي",
    trend_less_green: "أقل اخضرارًا: افحص الري",
    sat_relative: "مقارنة نسبية فقط. لا تُستخدم بيانات الأقمار الصناعية لحساب اللترات.",
    sat_sparse: "الغطاء الأخضر قليل داخل هذه الحدود كما يظهر من الفضاء ({date}). قد تكون المزرعة حديثة أو متفرقة أو غير مروية، أو قد تكون الحدود غير دقيقة.",
    sat_too_small: "المزرعة أصغر من أن تُقارن بصور دقتها 10 م.",
    sat_too_large: "الحدود أكبر من المسموح لفحص الأقمار الصناعية (500 هكتار كحد أقصى).",
    sat_no_image: "لا توجد صورة صافية خلال آخر 30 يومًا. تقدير الماء يعتمد على الطقس فقط.",
    sat_unavailable: "خدمة الأقمار الصناعية غير متاحة الآن. تقدير الماء لم يتأثر.",
  },
};

// Worker schedule card: short, mostly numbers. Draft translations.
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
    min_rule: "لا تقل عن {m} دقيقة لكل محبس، وإلا يبقى الملح في التربة.",
    max_rule: "ولا تزيد: الماء الزائد يضيع.",
    week_of: "أسبوع {date}",
    ask_owner: "إذا ضعف النخل، أخبر صاحب المزرعة.",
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
