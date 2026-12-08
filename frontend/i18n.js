// All user-facing text goes through t(). Arabic, Urdu, Hindi and Malayalam
// will be added here; RTL is handled by setLang().
const STRINGS = {
  en: {
    app_name: "NakhlaWater",
    tagline: "The least water that is still safe for your palms",
    step1: "Draw your farm",
    step1_hint: "Tap \"Draw farm\", then tap each corner of your farm on the map. Tap \"Finish\" when done.",
    draw_btn: "Draw farm",
    redraw_btn: "Redraw farm",
    finish_btn: "Finish",
    undo_btn: "Undo corner",
    farm_area: "Farm area: {ha} ha",
    step2: "Number of palms",
    palms_ph: "e.g. 120",
    step3: "Well water salinity",
    step3_hint: "From an ADAFSA water test or an EC meter. Leave empty if you don't know; we will use a regional estimate.",
    unit_ds: "EC (dS/m)",
    unit_ppm: "TDS (ppm)",
    ec_ph: "e.g. 4.0",
    calc_btn: "Calculate safe water",
    calculating: "Calculating…",
    err_no_farm: "Please draw your farm on the map first.",
    err_no_palms: "Please enter the number of palms.",
    err_server: "Could not reach the NakhlaWater server. Is it running?",

    res_title: "Safe water for this week",
    per_palm_week: "litres per palm per week",
    per_palm_day: "{lo}–{hi} L per palm per day",
    whole_farm: "Whole farm: {lo}–{hi} m³ per week",
    split_title: "Where the water goes (per palm per day)",
    split_need: "Palm need",
    split_leach: "Salt washing",
    split_safety: "Safety margin",
    why_title: "Why not less?",
    why_body: "Your well water carries salt. If you give only what the palm drinks, that salt stays in the root zone and the soil gets saltier every week. The extra \"salt washing\" water ({lo}–{hi}% of the total) pushes the salt below the roots.",
    weather_line: "This week's evaporation demand (ET0): {et0} mm/day{past}",
    weather_past: " (last week: {past} mm/day)",
    ec_line_measured: "Water salinity used: {ec} dS/m (your measurement)",
    ec_line_default: "Water salinity used: {lo}–{hi} dS/m (regional estimate, not measured)",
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
    footer: "Free and open source. Results are estimates; they do not replace advice from ADAFSA or an agronomist.",
  },
};

let LANG = "en";

function t(key, vars = {}) {
  const s = (STRINGS[LANG] && STRINGS[LANG][key]) ?? STRINGS.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

function setLang(lang) {
  LANG = STRINGS[lang] ? lang : "en";
  const rtl = ["ar", "ur"].includes(LANG);
  document.documentElement.lang = LANG;
  document.documentElement.dir = rtl ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPh);
  });
}
