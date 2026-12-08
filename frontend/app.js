// NakhlaWater frontend: draw farm -> palms, EC, bucket test -> safe water,
// savings and a worker schedule card that can be shared on WhatsApp.

// API base: same origin when served by the FastAPI app; override with
// window.NAKHLA_API for a separately hosted frontend (e.g. GitHub Pages).
const API_BASE =
  window.NAKHLA_API ?? (location.protocol === "file:" ? "http://127.0.0.1:8000" : "");

const LIWA = [23.1, 53.77];
const PPM_PER_DS_M = 640; // FAO: TDS (ppm) ≈ 640 × EC (dS/m)
const STORE_KEY = "nakhlawater:v1";

const $ = (id) => document.getElementById(id);
let lastData = null;

// ---------- Language ----------
const langSel = $("langSel");
function applyLang(lang) {
  setLang(lang);
  langSel.value = LANG;
  updateDrawLabel();
  updateAreaOut();
  if (lastData) renderResult(lastData);
  save();
}
langSel.addEventListener("change", () => applyLang(langSel.value));

// ---------- Map ----------
const map = L.map("map", { zoomControl: true }).setView(LIWA, 14);
const imagery = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  // Esri has no tiles past ~z17 in much of Liwa: upscale z17 instead of showing blanks.
  { maxZoom: 20, maxNativeZoom: 17, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }
).addTo(map);
const labels = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 20, maxNativeZoom: 17, attribution: "Labels © Esri" }
).addTo(map);
const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "© OpenStreetMap contributors",
});
L.control.layers({ Satellite: imagery, Map: osm }, { Labels: labels }, { position: "topright" }).addTo(map);
L.control.scale({ imperial: false, position: "topleft" }).addTo(map);

// ---------- Farm drawing ----------
const FARM_STYLE = { color: "#f2c14e", weight: 3, fillColor: "#f2c14e", fillOpacity: 0.15 };
const zonesLayer = L.layerGroup().addTo(map);
const farmLayer = L.layerGroup().addTo(map);
let farmGeometry = null;
let drawing = false;
let corners = [];

function areaM2(latlngs) {
  const R = 6371008.8, rad = Math.PI / 180;
  let s = 0;
  for (let i = 0; i < latlngs.length; i++) {
    const a = latlngs[i], b = latlngs[(i + 1) % latlngs.length];
    s += (b.lng - a.lng) * rad * (2 + Math.sin(a.lat * rad) + Math.sin(b.lat * rad));
  }
  return Math.abs(s) * R * R / 2;
}

function updateDrawLabel() {
  const key = farmGeometry ? "redraw_btn" : "draw_btn";
  $("drawLabel").dataset.i18n = key;
  $("drawLabel").textContent = t(key);
}

function updateAreaOut() {
  const out = $("areaOut");
  if (farmGeometry) {
    const ring = farmGeometry.coordinates[0].slice(0, -1).map(([lng, lat]) => ({ lat, lng }));
    out.textContent = t("farm_area", { ha: (areaM2(ring) / 10000).toFixed(2) });
    out.classList.remove("muted");
  } else {
    out.textContent = t("farm_none");
    out.classList.add("muted");
  }
}

function redrawSketch() {
  farmLayer.clearLayers();
  const sketch = { ...FARM_STYLE, interactive: false };
  if (corners.length >= 3) L.polygon(corners, { ...sketch, dashArray: "6 6" }).addTo(farmLayer);
  else if (corners.length === 2) L.polyline(corners, sketch).addTo(farmLayer);
  corners.forEach((c) =>
    L.circleMarker(c, { radius: 7, color: "#fff", weight: 2, fillColor: "#f2c14e", fillOpacity: 1, interactive: false }).addTo(farmLayer)
  );
  $("finishBtn").disabled = corners.length < 3;
  $("undoBtn").disabled = corners.length === 0;
}

function setDrawingUI(on) {
  drawing = on;
  $("mapIdle").hidden = on;
  $("mapDrawing").hidden = !on;
  map.getContainer().classList.toggle("drawing", on);
}

function showFarm(geometry, fit = false) {
  farmGeometry = geometry;
  farmLayer.clearLayers();
  const poly = L.geoJSON(geometry, { style: FARM_STYLE }).addTo(farmLayer);
  if (fit) map.fitBounds(poly.getBounds(), { padding: [30, 30], maxZoom: 17 });
  updateDrawLabel();
  updateAreaOut();
}

$("drawBtn").addEventListener("click", () => {
  corners = [];
  farmGeometry = null;
  zones = null;
  zonesLayer.clearLayers();
  setDrawingUI(true);
  redrawSketch();
  updateAreaOut();
  $("map").scrollIntoView({ behavior: "smooth", block: "nearest" });
});
$("undoBtn").addEventListener("click", () => { corners.pop(); redrawSketch(); });
$("finishBtn").addEventListener("click", () => {
  if (corners.length < 3) return;
  setDrawingUI(false);
  showFarm(L.polygon(corners).toGeoJSON().geometry);
  save();
});
map.on("click", (e) => {
  if (!drawing) return;
  corners.push(e.latlng);
  redrawSketch();
});

// ---------- My location ----------
let youMarker = null;
function mapMsg(key) {
  const m = $("mapMsg");
  m.textContent = t(key);
  m.hidden = false;
  setTimeout(() => (m.hidden = true), 4000);
}
$("locateBtn").addEventListener("click", () => {
  if (!navigator.geolocation) return mapMsg("locate_err");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const ll = [pos.coords.latitude, pos.coords.longitude];
      map.setView(ll, 17);
      if (youMarker) youMarker.remove();
      youMarker = L.circleMarker(ll, { radius: 8, color: "#fff", weight: 3, fillColor: "#2b7bb9", fillOpacity: 1, interactive: false }).addTo(map);
    },
    () => mapMsg("locate_err"),
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

// ---------- Bucket timer ----------
let timerStart = null, timerRaf = null;
function tick() {
  $("timerOut").textContent = `${((performance.now() - timerStart) / 1000).toFixed(1)} s`;
  timerRaf = requestAnimationFrame(tick);
}
$("timerBtn").addEventListener("click", () => {
  const btn = $("timerBtn");
  if (timerStart === null) {
    timerStart = performance.now();
    btn.dataset.i18n = "timer_stop";
    btn.textContent = t("timer_stop");
    btn.classList.add("running");
    tick();
  } else {
    cancelAnimationFrame(timerRaf);
    const secs = (performance.now() - timerStart) / 1000;
    timerStart = null;
    $("timerOut").textContent = `${secs.toFixed(1)} s`;
    $("seconds").value = secs.toFixed(1);
    btn.dataset.i18n = "timer_start";
    btn.textContent = t("timer_start");
    btn.classList.remove("running");
    save();
  }
});
$("timerReset").addEventListener("click", () => {
  cancelAnimationFrame(timerRaf);
  timerStart = null;
  $("timerOut").textContent = "0.0 s";
  const btn = $("timerBtn");
  btn.dataset.i18n = "timer_start";
  btn.textContent = t("timer_start");
  btn.classList.remove("running");
});

// ---------- Save / restore (this device only) ----------
const FIELDS = ["palms", "ec", "ecUnit", "bucketL", "seconds", "outlets", "curMin", "sessions", "valves", "startTime"];
function save() {
  try {
    const data = { lang: LANG, farm: farmGeometry, cardLang: cardLang };
    for (const f of FIELDS) data[f] = $(f).value;
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch { /* storage unavailable: fine */ }
}
function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (!data) return "en";
    for (const f of FIELDS) if (data[f] != null && data[f] !== "") $(f).value = data[f];
    if (data.farm) showFarm(data.farm, true);
    if (data.cardLang && WORKER[data.cardLang]) cardLang = data.cardLang;
    return data.lang || "en";
  } catch { return "en"; }
}
document.getElementById("form").addEventListener("change", save);

// ---------- Submit ----------
const num = (id) => parseFloat($(id).value);

function showError(key) {
  $("formError").textContent = t(key);
  $("formError").hidden = false;
}

$("form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  $("formError").hidden = true;

  const palms = parseInt($("palms").value, 10);
  if (!farmGeometry) return showError("err_no_farm");
  if (!(palms > 0)) return showError("err_no_palms");

  const ecRaw = num("ec");
  let ec_w = null;
  if (Number.isFinite(ecRaw) && ecRaw >= 0) {
    ec_w = $("ecUnit").value === "ppm" ? ecRaw / PPM_PER_DS_M : ecRaw;
  }

  const body = { farm: farmGeometry, palm_count: palms, ec_w };
  const secs = num("seconds"), bucketL = num("bucketL");
  if (secs > 0 && bucketL > 0) {
    body.bucket = { bucket_l: bucketL, seconds: secs, outlets_per_palm: parseInt($("outlets").value, 10) || 1 };
    const curMin = num("curMin");
    body.routine = {
      minutes_per_session: curMin > 0 ? curMin : null,
      sessions_per_week: Math.min(14, Math.max(1, parseInt($("sessions").value, 10) || 7)),
      valves: Math.min(50, Math.max(1, parseInt($("valves").value, 10) || 1)),
      start: $("startTime").value || "06:00",
    };
  }

  const btn = $("calcBtn");
  btn.disabled = true;
  btn.textContent = t("calculating");
  // Free hosting sleeps when idle: explain a slow first request instead of looking broken.
  const wakeTimer = setTimeout(() => { btn.textContent = t("waking"); }, 4000);
  try {
    const res = await fetchWithRetry(`${API_BASE}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    lastData = await res.json();
    renderResult(lastData);
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
    loadZones(farmGeometry);
  } catch (err) {
    console.error(err);
    showError("err_server");
  } finally {
    clearTimeout(wakeTimer);
    btn.disabled = false;
    btn.textContent = t("calc_btn");
  }
});

// Retry once on a network error or 502/503 (server still waking up).
async function fetchWithRetry(url, opts, tries = 3) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, opts);
      if ((res.status === 502 || res.status === 503) && i < tries - 1) throw new Error("waking");
      return res;
    } catch (e) {
      if (i >= tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

// ---------- Satellite zones (relative only) ----------
let zones = null;        // last /zones response, or {status: "loading"}
let zonesFor = null;     // farm geometry the zones belong to

async function loadZones(geometry) {
  const key = JSON.stringify(geometry);
  if (zones && zonesFor === key && zones.status !== "unavailable") { renderSat(); drawZones(); return; }
  zones = { status: "loading" };
  zonesFor = key;
  renderSat();
  try {
    const res = await fetchWithRetry(`${API_BASE}/zones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farm: geometry }),
    });
    if (zonesFor !== key) return; // farm was redrawn meanwhile
    zones = res.ok ? await res.json() : { status: "unavailable" };
  } catch {
    if (zonesFor !== key) return;
    zones = { status: "unavailable" };
  }
  drawZones();
  renderSat();
}

const ZONE_STYLE = {
  weaker: { color: "#e4572e", weight: 0, fillColor: "#e4572e", fillOpacity: 0.55 },
  stronger: { color: "#3fa34d", weight: 0, fillColor: "#7bd389", fillOpacity: 0.35 },
};

function drawZones() {
  zonesLayer.clearLayers();
  if (!zones || zones.status !== "ok" || !zones.cells) return;
  L.geoJSON(zones.cells, {
    filter: (f) => f.properties.cls !== "typical",
    style: (f) => ZONE_STYLE[f.properties.cls],
    interactive: false,
  }).addTo(zonesLayer);
}

function fmtDate(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(`${LANG}-u-nu-latn`, { day: "numeric", month: "short", year: "numeric" });
}

function renderSat() {
  const box = document.getElementById("satBox");
  if (!box || !zones) return;
  box.replaceChildren(el("h3", null, `🛰️ ${t("sat_title")}`));
  const z = zones;
  if (z.status === "loading") { box.append(el("p", "hint", t("sat_loading"))); return; }
  if (z.image) {
    box.append(el("p", "sat-img", t("sat_image", { date: fmtDate(z.image.date), cloud: Math.round(z.image.cloud_pct), age: z.image.age_days })));
    if (z.image.freshness === "older") box.append(el("p", "warn", t("sat_older")));
  }
  if (z.status === "ok") {
    const pct = z.area_pct ? z.area_pct.weaker : Math.round((100 * z.counts.weaker) / Math.max(1, z.counts.weaker + z.counts.typical + z.counts.stronger));
    box.append(el("p", pct > 0 ? "sat-main weak" : "sat-main", pct > 0 ? t("sat_weaker_pct", { pct }) : t("sat_none_weaker")));
    const lg = el("ul", "legend");
    for (const k of ["weaker", "stronger"]) {
      const li = el("li");
      li.append(el("span", `dot z-${k}`), el("span", null, t(`sat_legend_${k}`)));
      lg.append(li);
    }
    box.append(lg);
    if (z.trend && z.trend.direction) {
      box.append(el("p", "sub", t("sat_trend", { date: fmtDate(z.trend.previous_date), dir: t(`trend_${z.trend.direction}`) })));
    }
  } else if (z.status === "sparse") {
    box.append(el("p", "sat-main", t("sat_sparse", { date: z.image ? fmtDate(z.image.date) : "" })));
  } else {
    const known = ["too_small", "too_large", "no_image", "unavailable"];
    box.append(el("p", "sat-main", t(known.includes(z.status) ? `sat_${z.status}` : "sat_unavailable")));
  }
  box.append(el("p", "hint small", t("sat_relative")));
}

// ---------- Result ----------
// Round to a step that matches the precision we can honestly claim.
function nice(x) {
  const a = Math.abs(x);
  const step = a >= 5000 ? 500 : a >= 1000 ? 100 : a >= 500 ? 50 : a >= 100 ? 10 : a >= 20 ? 5 : 1;
  return Math.round(x / step) * step;
}
const fmt = (x) => nice(x).toLocaleString("en");
const mid = (r) => (r.low + r.high) / 2;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function renderResult(data) {
  const r = data.result, w = data.weather;
  const out = $("result");
  out.replaceChildren();

  out.append(el("h2", "res-title", t("res_title")));
  const big = el("div", "big");
  big.append(
    el("span", "big-num", `${fmt(r.per_palm_l_week.low)}–${fmt(r.per_palm_l_week.high)}`),
    el("span", "big-unit", t("per_palm_week"))
  );
  out.append(
    big,
    el("p", "sub", t("per_palm_day", { lo: fmt(r.per_palm_l_day.low), hi: fmt(r.per_palm_l_day.high) })),
    el("p", "sub", t("whole_farm", { lo: fmt(r.farm_m3_week.low), hi: fmt(r.farm_m3_week.high) }))
  );

  // Split bar
  const b = r.breakdown_l_day;
  const parts = [
    ["need", t("split_need"), mid(b.palm_need)],
    ["leach", t("split_leach"), mid(b.leaching)],
    ["safety", t("split_safety"), mid(b.safety)],
  ];
  out.append(el("h3", "split-title", t("split_title")));
  const bar = el("div", "bar");
  const legend = el("ul", "legend");
  for (const [k, label, v] of parts) {
    const seg = el("div", `seg ${k}`);
    seg.style.flexGrow = String(v);
    bar.append(seg);
    const li = el("li");
    li.append(el("span", `dot ${k}`), el("span", null, `${label} ~${fmt(v)} L`));
    legend.append(li);
  }
  out.append(bar, legend);

  out.append(el("div", `alert ${r.salinity.level}`, t(r.salinity.key)));

  const sat = el("section", "sat");
  sat.id = "satBox";
  out.append(sat);

  // Current vs safe + savings
  if (data.current) {
    const box = el("div", `now ${data.current.status}`);
    box.append(
      el("h3", null, t("now_title")),
      el("p", "now-line", t("now_line", { l: fmt(data.current.l_per_palm_week) })),
      el("p", "now-status", t(`status_${data.current.status}`))
    );
    out.append(box);
    const s = data.savings;
    if (s && s.percent > 0) {
      const tiles = el("div", "tiles");
      for (const [v, k] of [[`${Math.round(s.percent)}%`, "save_pct"], [fmt(s.farm_m3_week), "save_m3"], [s.pump_hours_week_saved.toFixed(1), "save_pump"]]) {
        const tile = el("div", "tile");
        tile.append(el("span", "tile-num", v), el("span", "tile-lbl", t(k)));
        tiles.append(tile);
      }
      out.append(tiles);
    }
  }

  // Worker card
  out.append(renderCard(data));

  const why = el("details", "why");
  why.append(
    el("summary", null, t("why_title")),
    el("p", null, t("why_body", {
      lo: Math.round(r.leaching_fraction.low * 100),
      hi: Math.round(r.leaching_fraction.high * 100),
    }))
  );
  out.append(why);

  const facts = el("ul", "facts");
  const past = w.past_7_days_mm_day != null ? t("weather_past", { past: w.past_7_days_mm_day.toFixed(1) }) : "";
  facts.append(el("li", null, t("weather_line", { et0: w.et0_mm_day.toFixed(1), past })));
  facts.append(el("li", null, r.ecw.measured
    ? t("ec_line_measured", { ec: r.ecw.low.toFixed(1) })
    : t("ec_line_default", { lo: r.ecw.low, hi: r.ecw.high })));
  if (data.schedule) facts.append(el("li", null, t("flow_line", { lpm: data.schedule.palm_lpm.toFixed(1) })));
  out.append(facts);

  out.append(el("span", `badge ${r.confidence}`, t("confidence", { level: t(`conf_${r.confidence}`) })));
  for (const wkey of data.warnings) out.append(el("p", "warn", t(`warn_${wkey}`)));

  const src = el("details", "sources");
  src.append(el("summary", null, t("sources")));
  const ul = el("ul");
  for (const s of r.sources) ul.append(el("li", null, s.source));
  ul.append(el("li", null, w.source));
  src.append(ul);
  out.append(src);

  out.hidden = false;
  renderSat();
}

// ---------- Worker schedule card ----------
let cardLang = "en";

function cardLines(sched, lang) {
  const date = new Date().toLocaleDateString(`${lang}-u-nu-latn`, { day: "numeric", month: "short" });
  const days = sched.sessions_per_week === 7 ? tw(lang, "every_day") : tw(lang, "days_week", { n: sched.sessions_per_week });
  const lines = [
    `🌴 NakhlaWater · ${tw(lang, "title")}`,
    `📅 ${days} · ${tw(lang, "week_of", { date })}`,
    "",
  ];
  for (const s of sched.slots) {
    lines.push(`🚰 ${tw(lang, "valve", { n: s.valve })}: ⏰ ${s.start} → ${tw(lang, "minutes", { m: s.minutes })}`);
  }
  lines.push("", `⚠️ ${tw(lang, "min_rule", { m: sched.min_safe_minutes })}`, `💧 ${tw(lang, "max_rule")}`, `🌴 ${tw(lang, "ask_owner")}`);
  return lines;
}

function renderCard(data) {
  const wrap = el("section", "card-wrap");
  wrap.append(el("h3", null, t("card_heading")));
  if (!data.schedule) {
    wrap.append(el("p", "hint", t("card_need_bucket")));
    return wrap;
  }

  const pick = el("label", "card-lang");
  pick.append(el("span", null, t("card_lang")));
  const sel = el("select");
  for (const [code, w] of Object.entries(WORKER)) {
    const o = el("option", null, w.name);
    o.value = code;
    sel.append(o);
  }
  sel.value = cardLang;
  pick.append(sel);
  wrap.append(pick);

  const card = el("div", "wcard");
  const actions = el("div", "card-actions");
  wrap.append(card, actions, el("p", "hint small", t("card_assume")));

  const draw = () => {
    const lang = sel.value;
    const sched = data.schedule;
    card.replaceChildren();
    card.dir = RTL_LANGS.includes(lang) ? "rtl" : "ltr";
    card.lang = lang;
    const days = sched.sessions_per_week === 7 ? tw(lang, "every_day") : tw(lang, "days_week", { n: sched.sessions_per_week });
    card.append(el("div", "wc-title", `🌴 ${tw(lang, "title")}`), el("div", "wc-days", `📅 ${days}`));
    const list = el("ol", "wc-slots");
    for (const s of sched.slots) {
      const li = el("li");
      li.append(
        el("span", "wc-valve", tw(lang, "valve", { n: s.valve })),
        el("span", "wc-time", s.start),
        el("span", "wc-min", tw(lang, "minutes", { m: s.minutes }))
      );
      list.append(li);
    }
    card.append(list);
    card.append(
      el("p", "wc-rule warn-rule", `⚠️ ${tw(lang, "min_rule", { m: sched.min_safe_minutes })}`),
      el("p", "wc-rule", `💧 ${tw(lang, "max_rule")}`),
      el("p", "wc-rule", `🌴 ${tw(lang, "ask_owner")}`)
    );
  };
  sel.addEventListener("change", () => { cardLang = sel.value; draw(); save(); });
  draw();

  const text = () => cardLines(data.schedule, sel.value).join("\n");
  const wa = el("a", "btn wa", t("share_wa"));
  wa.target = "_blank";
  wa.rel = "noopener";
  wa.addEventListener("click", () => { wa.href = `https://wa.me/?text=${encodeURIComponent(text())}`; });
  wa.href = "https://wa.me/";
  actions.append(wa);
  if (navigator.share) {
    const sh = el("button", "btn secondary", t("share_any"));
    sh.type = "button";
    sh.addEventListener("click", () => navigator.share({ text: text() }).catch(() => {}));
    actions.append(sh);
  }
  const cp = el("button", "btn ghost", t("copy"));
  cp.type = "button";
  cp.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(text()); cp.textContent = t("copied"); setTimeout(() => (cp.textContent = t("copy")), 1500); } catch { /* ignore */ }
  });
  actions.append(cp);
  return wrap;
}

// ---------- Start ----------
applyLang(restore());
// Wake the (free, sleeping) server while the user is still drawing.
fetch(`${API_BASE}/health`).catch(() => {});
