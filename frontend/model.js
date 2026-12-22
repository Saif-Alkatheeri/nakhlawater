// The calculations, running on the phone, so the result needs no server of ours.
//
// This is the same model as backend/app (water_model.py, savings.py,
// schedule.py, geo.py), where every constant is explained with its source.
// backend/tests/test_js_parity.py runs hundreds of farms through both and
// requires identical answers, so the two can never drift apart.
//
// Pure functions: no page, no network. Tests: node --test tests-js/*.test.mjs

// ---------- Constants (sources: backend/app/constants.py) ----------
const PALM_L_PER_MM = { normal: { low: 17, high: 24 }, big: { low: 24, high: 38 } };
const EC_DRAINAGE_MAX = 48;
const ECE_NO_YIELD_LOSS = 5.3;
const ECW_NO_LOSS = 3.5, ECW_10PCT_LOSS = 5.3, ECW_50PCT_LOSS = 10;
const LR_MAX = 0.5;
const SAFETY = { low: 0.10, high: 0.25 };
const DEFAULT_ECW = { low: 4, high: 8 };
const LIWA_MONTHLY_ET0 = [3.0, 3.8, 5.0, 6.6, 8.2, 9.2, 9.0, 8.6, 7.4, 5.8, 4.1, 3.1];
const MAX_PALMS_PER_HA = 400;
const EARTH_R = 6371008.8;

// Same rounding as Python's round(): exact ties go to the even digit.
function pyRound(x, n = 0) {
  const p = 10 ** n;
  if (Number.isInteger(x * 2 ** (n + 1))) {      // only such numbers can be exact ties
    const v = x * p, f = Math.floor(v);
    if (v - f === 0.5) return (f % 2 === 0 ? f : f + 1) / p;
  }
  return Number(x.toFixed(n));
}
const rng = (low, high, n = 1) => ({ low: pyRound(low, n), high: pyRound(high, n) });

// ---------- Farm outline ----------
function polygonAreaM2(geometry) {
  const ring = geometry.coordinates[0], rad = Math.PI / 180;
  let total = 0;
  for (let i = 0; i + 1 < ring.length; i++) {
    const [lon1, lat1] = ring[i], [lon2, lat2] = ring[i + 1];
    total += (lon2 - lon1) * rad * (2 + Math.sin(lat1 * rad) + Math.sin(lat2 * rad));
  }
  return Math.abs(total) * EARTH_R ** 2 / 2;
}
function polygonCentre(geometry) {
  const pts = geometry.coordinates[0].slice(0, -1);
  return {
    lat: pts.reduce((s, p) => s + p[1], 0) / pts.length,
    lon: pts.reduce((s, p) => s + p[0], 0) / pts.length,
  };
}

// ---------- Weather (ET0) ----------
// Today's date in the UAE (UTC+4, no daylight saving), as YYYY-MM-DD.
const uaeToday = (now = Date.now()) => new Date(now + 4 * 3600e3).toISOString().slice(0, 10);

function parseOpenMeteo(data, today) {
  const days = data.daily.time, et0 = data.daily.et0_fao_evapotranspiration;
  const mean = (v) => { const k = v.filter((x) => x != null); return k.length ? k.reduce((a, b) => a + b, 0) / k.length : null; };
  const past = mean(et0.filter((_, i) => days[i] < today));
  const coming = days.map((date, i) => ({ date, et0: et0[i] })).filter((d) => d.date >= today).slice(0, 7);
  const next = mean(coming.map((d) => d.et0));
  if (next == null) throw new Error("no forecast ET0 values");
  return {
    et0_mm_day: pyRound(next, 2),
    past_7_days_mm_day: past == null ? null : pyRound(past, 2),
    daily: coming,
    source: "Open-Meteo forecast, FAO-56 reference ET0, mean of next 7 days",
    is_fallback: false,
  };
}
function typicalWeather(today) {
  return {
    et0_mm_day: LIWA_MONTHLY_ET0[Number(today.slice(5, 7)) - 1],
    past_7_days_mm_day: null,
    daily: [],
    source: "Approximate Liwa monthly climatology (weather service unreachable)",
    is_fallback: true,
  };
}

// ---------- Safe water: palm need + salt washing + safety margin ----------
function salinityRisk(ecwHigh) {
  const level = ecwHigh <= ECW_NO_LOSS ? "ok" : ecwHigh <= ECW_10PCT_LOSS ? "caution"
    : ecwHigh <= ECW_50PCT_LOSS ? "high" : "severe";
  return { level, key: `salinity_${level}` };
}
function recommend(palmCount, et0, ecw, { size = "normal", fallback = false, et0Source = "" } = {}) {
  const measured = ecw != null;
  const ec = measured ? { low: ecw, high: ecw } : DEFAULT_ECW;
  const k = PALM_L_PER_MM[size];
  const need = { low: k.low * et0, high: k.high * et0 };
  const denom = 5 * ECE_NO_YIELD_LOSS - ec.high;
  const lr = {
    low: Math.min(ec.low / EC_DRAINAGE_MAX, LR_MAX),
    high: denom <= 0 ? LR_MAX : Math.min(ec.high / denom, LR_MAX),
  };
  const leached = { low: need.low / (1 - lr.low), high: need.high / (1 - lr.high) };
  const day = { low: leached.low * (1 + SAFETY.low), high: leached.high * (1 + SAFETY.high) };
  const scaled = (by, n) => rng(day.low * by, day.high * by, n);
  const sources = [
    { item: size === "big" ? "palm_need_big" : "palm_need" }, { item: "et0", source: et0Source }, { item: "leaching" }, { item: "safety" },
  ];
  if (!measured) sources.push({ item: "ecw" });
  return {
    palm_count: palmCount,
    palm_size: size,
    et0_mm_day: pyRound(et0, 2),
    ecw: { ...rng(ec.low, ec.high), measured },
    leaching_fraction: rng(lr.low, lr.high, 3),
    per_palm_l_day: scaled(1, 1),
    per_palm_l_week: scaled(7, 1),
    farm_l_week: scaled(7 * palmCount, 0),
    farm_m3_week: scaled((7 * palmCount) / 1000, 1),
    breakdown_l_day: {
      palm_need: rng(need.low, need.high),
      leaching: rng(leached.low - need.low, leached.high - need.high),
      safety: rng(day.low - leached.low, day.high - leached.high),
    },
    salinity: salinityRisk(ec.high),
    confidence: fallback || !measured ? "low" : "medium",
    sources,
  };
}

// ---------- Bucket test -> minutes per valve ----------
function buildSchedule({ lo, hi, palmLpm, sessions, valves, start }) {
  const minutes = (litres) => litres / (palmLpm * sessions);
  const raw = minutes((lo + hi) / 2);
  const step = raw < 30 ? 1 : 5;                       // whole minutes, or 5-minute steps
  const run = Math.ceil(raw / step) * step;            // always rounded UP
  const slots = [];
  let at = start;
  for (let valve = 1; valve <= valves; valve++) {
    slots.push({ valve, start: at, minutes: run });
    at = clockAdd(at, run);
  }
  return {
    sessions_per_week: sessions,
    minutes_per_valve: run,
    min_safe_minutes: Math.min(Math.ceil(minutes(lo)), run),
    target_l_per_palm_week: pyRound((lo + hi) / 2, 1),
    actual_l_per_palm_week: pyRound(run * palmLpm * sessions, 1),
    slots,
    ends: at,
  };
}

// The full answer for one farm. `body` is what the form collects; `weather`
// comes from parseOpenMeteo() or typicalWeather().
function analyzeFarm(body, weather) {
  const area = polygonAreaM2(body.farm), centre = polygonCentre(body.farm);
  const palms = body.palm_count, ha = area / 10000;
  const result = recommend(palms, weather.et0_mm_day, body.ec_w,
    { size: body.palm_size, fallback: weather.is_fallback, et0Source: weather.source });
  const warnings = [];
  if (ha > 0 && palms / ha > MAX_PALMS_PER_HA) warnings.push("palm_density_high");
  if (!result.ecw.measured) warnings.push("ec_estimated");
  if (weather.is_fallback) warnings.push("weather_fallback");

  let schedule = null, current = null, savings = null;
  if (body.bucket) {
    const { bucket_l, seconds, outlets_per_palm: outlets = 1 } = body.bucket;
    const { minutes_per_session: mins = null, sessions_per_week: sessions = 7, valves = 1, start = "06:00" } = body.routine || {};
    const outletLpm = (bucket_l / seconds) * 60, palmLpm = outletLpm * outlets;
    const { low: lo, high: hi } = result.per_palm_l_week;
    schedule = buildSchedule({ lo, hi, palmLpm, sessions, valves, start });
    schedule.palm_lpm = pyRound(palmLpm, 2);
    schedule.outlet_lpm = pyRound(outletLpm, 2);
    if (mins) {
      const now = palmLpm * mins * sessions;
      const status = now < lo ? "under" : now > hi ? "over" : "within";
      current = { l_per_palm_week: pyRound(now, 1), status, minutes_per_session: mins };
      const saved = now - schedule.actual_l_per_palm_week;
      const pumpNow = (valves * mins * sessions) / 60, pumpNew = (valves * schedule.minutes_per_valve * sessions) / 60;
      savings = {
        per_palm_l_week: pyRound(saved, 1),
        percent: now > 0 ? pyRound((100 * saved) / now, 1) : 0,
        farm_m3_week: pyRound((saved * palms) / 1000, 1),
        pump_hours_week_now: pyRound(pumpNow, 1),
        pump_hours_week_new: pyRound(pumpNew, 1),
        pump_hours_week_saved: pyRound(pumpNow - pumpNew, 1),
      };
      if (status === "under") warnings.push("under_leaching");
    }
  }
  return {
    schedule, current, savings,
    farm: {
      area_ha: pyRound(ha, 2),
      centroid: { lat: pyRound(centre.lat, 5), lon: pyRound(centre.lon, 5) },
      palms_per_ha: ha > 0 ? pyRound(palms / ha) : null,
    },
    weather, result, warnings,
  };
}

// ---------- One-valve trial ----------
// Cutting the water by 40% or more is a big step, so the advice is to try it
// on ONE valve first. The worker card must say the same thing.
const TRIAL_CUT_PCT = 40;

function isBigCut(data) {
  return !!(data && data.schedule && data.current && data.savings &&
    data.current.status === "over" && data.savings.percent >= TRIAL_CUT_PCT);
}

function clockAdd(hhmm, minutes) {
  const [h, m] = hhmm.split(":").map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

// The schedule for the trial weeks: valve 1 gets the new minutes, every other
// valve keeps today's minutes. Returns null when no trial is needed, or when
// the farm has a single valve (there is nothing to compare it with).
function trialSchedule(data) {
  if (!isBigCut(data) || data.schedule.slots.length < 2) return null;
  const now = Math.round(data.current.minutes_per_session);
  let start = data.schedule.slots[0].start;
  const slots = data.schedule.slots.map((s, i) => {
    const slot = { valve: s.valve, start, minutes: i === 0 ? s.minutes : now };
    start = clockAdd(start, slot.minutes);
    return slot;
  });
  return { ...data.schedule, slots, ends: start, trial: true };
}

// ---------- "Too little / safe / too much" picture ----------
// Positions in % along the bar. The three zones get a fixed, readable width
// (30 / 35 / 35) and the marker is placed proportionally INSIDE its zone, so
// the marker is always in the zone that the status text names.
const GAUGE = { low: 30, ok: 35, high: 35 };
function gaugePos(current, lo, hi) {
  if (current < lo) return Math.max(3, (GAUGE.low * current) / lo);
  if (current <= hi) return GAUGE.low + (hi > lo ? (GAUGE.ok * (current - lo)) / (hi - lo) : GAUGE.ok / 2);
  // Above the range: 1x..3x the safe maximum fills the last zone.
  const over = Math.min(1, (current / hi - 1) / 2);
  return Math.min(97, GAUGE.low + GAUGE.ok + 2 + (GAUGE.high - 2) * over);
}

if (typeof module !== "undefined") {
  module.exports = { TRIAL_CUT_PCT, isBigCut, clockAdd, trialSchedule, GAUGE, gaugePos,
    pyRound, polygonAreaM2, polygonCentre, uaeToday, parseOpenMeteo, typicalWeather, recommend, analyzeFarm };
}
