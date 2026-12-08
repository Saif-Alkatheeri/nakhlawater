// NakhlaWater frontend: draw farm -> palm count + EC -> safe water range.

// API base: same origin when served by the FastAPI app; override with
// window.NAKHLA_API for a separately hosted frontend (e.g. GitHub Pages).
const API_BASE =
  window.NAKHLA_API ??
  (location.protocol === "file:" ? "http://127.0.0.1:8000" : "");

const LIWA = [23.1, 53.77];
const PPM_PER_DS_M = 640; // FAO: TDS (ppm) ≈ 640 × EC (dS/m)

setLang("en");

// ---------- Map ----------
const map = L.map("map", { zoomControl: true }).setView(LIWA, 14);

const imagery = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }
).addTo(map);
const labels = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 19, attribution: "Labels © Esri" }
).addTo(map);
const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "© OpenStreetMap contributors",
});
L.control.layers({ Satellite: imagery, Map: osm }, { Labels: labels }, { position: "topright" }).addTo(map);
L.control.scale({ imperial: false }).addTo(map);

// ---------- Farm drawing (tap corners, then Finish) ----------
const FARM_STYLE = { color: "#f2c14e", weight: 3, fillColor: "#f2c14e", fillOpacity: 0.15 };
const farmLayer = L.layerGroup().addTo(map);
let farmGeometry = null;
let drawing = false;
let corners = [];

const drawBtn = document.getElementById("drawBtn");
const finishBtn = document.getElementById("finishBtn");
const undoBtn = document.getElementById("undoBtn");
const drawTools = document.getElementById("drawTools");
const areaOut = document.getElementById("areaOut");

// Spherical polygon area in m² (same formula as the backend).
function areaM2(latlngs) {
  const R = 6371008.8, rad = Math.PI / 180;
  let s = 0;
  for (let i = 0; i < latlngs.length; i++) {
    const a = latlngs[i], b = latlngs[(i + 1) % latlngs.length];
    s += (b.lng - a.lng) * rad * (2 + Math.sin(a.lat * rad) + Math.sin(b.lat * rad));
  }
  return Math.abs(s) * R * R / 2;
}

function redrawSketch() {
  farmLayer.clearLayers();
  const sketch = { ...FARM_STYLE, interactive: false };
  if (corners.length >= 3) L.polygon(corners, { ...sketch, dashArray: "6 6" }).addTo(farmLayer);
  else if (corners.length === 2) L.polyline(corners, sketch).addTo(farmLayer);
  corners.forEach((c) =>
    L.circleMarker(c, { radius: 5, color: "#fff", weight: 2, fillColor: "#f2c14e", fillOpacity: 1, interactive: false }).addTo(farmLayer)
  );
  finishBtn.disabled = corners.length < 3;
  undoBtn.disabled = corners.length === 0;
}

function startDrawing() {
  drawing = true;
  corners = [];
  farmGeometry = null;
  areaOut.hidden = true;
  drawTools.hidden = false;
  drawBtn.hidden = true;
  map.getContainer().classList.add("drawing");
  redrawSketch();
}

function finishDrawing() {
  if (corners.length < 3) return;
  drawing = false;
  map.getContainer().classList.remove("drawing");
  farmLayer.clearLayers();
  const poly = L.polygon(corners, FARM_STYLE).addTo(farmLayer);
  farmGeometry = poly.toGeoJSON().geometry;
  areaOut.textContent = t("farm_area", { ha: (areaM2(corners) / 10000).toFixed(2) });
  areaOut.hidden = false;
  drawTools.hidden = true;
  drawBtn.hidden = false;
  drawBtn.dataset.i18n = "redraw_btn";
  drawBtn.textContent = t("redraw_btn");
}

map.on("click", (e) => {
  if (!drawing) return;
  corners.push(e.latlng);
  redrawSketch();
});
drawBtn.addEventListener("click", startDrawing);
finishBtn.addEventListener("click", finishDrawing);
undoBtn.addEventListener("click", () => { corners.pop(); redrawSketch(); });

// ---------- Form ----------
const form = document.getElementById("form");
const formError = document.getElementById("formError");
const calcBtn = document.getElementById("calcBtn");
const resultEl = document.getElementById("result");

function showError(key) {
  formError.textContent = t(key);
  formError.hidden = false;
}

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  formError.hidden = true;

  const palms = parseInt(document.getElementById("palms").value, 10);
  const ecRaw = parseFloat(document.getElementById("ec").value);
  const unit = document.getElementById("ecUnit").value;

  if (!farmGeometry) return showError("err_no_farm");
  if (!(palms > 0)) return showError("err_no_palms");

  let ec_w = null;
  if (Number.isFinite(ecRaw) && ecRaw >= 0) {
    ec_w = unit === "ppm" ? ecRaw / PPM_PER_DS_M : ecRaw;
  }

  calcBtn.disabled = true;
  calcBtn.textContent = t("calculating");
  try {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ farm: farmGeometry, palm_count: palms, ec_w }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    renderResult(await res.json());
  } catch (err) {
    console.error(err);
    showError("err_server");
  } finally {
    calcBtn.disabled = false;
    calcBtn.textContent = t("calc_btn");
  }
});

// ---------- Result ----------
// Round to a step that matches the precision we can honestly claim.
function nice(x) {
  const step = x >= 5000 ? 500 : x >= 1000 ? 100 : x >= 500 ? 50 : x >= 100 ? 10 : x >= 20 ? 5 : 1;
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
  const r = data.result;
  const w = data.weather;
  resultEl.replaceChildren();

  resultEl.append(el("h2", "res-title", t("res_title")));

  const big = el("div", "big");
  big.append(
    el("span", "big-num", `${fmt(r.per_palm_l_week.low)}–${fmt(r.per_palm_l_week.high)}`),
    el("span", "big-unit", t("per_palm_week"))
  );
  resultEl.append(big);

  resultEl.append(
    el("p", "sub", t("per_palm_day", { lo: fmt(r.per_palm_l_day.low), hi: fmt(r.per_palm_l_day.high) })),
    el("p", "sub", t("whole_farm", { lo: fmt(r.farm_m3_week.low), hi: fmt(r.farm_m3_week.high) }))
  );

  // Split bar (mid-points)
  const b = r.breakdown_l_day;
  const parts = [
    ["need", t("split_need"), mid(b.palm_need)],
    ["leach", t("split_leach"), mid(b.leaching)],
    ["safety", t("split_safety"), mid(b.safety)],
  ];
  const total = parts.reduce((s, p) => s + p[2], 0);
  resultEl.append(el("h3", "split-title", t("split_title")));
  const bar = el("div", "bar");
  const legend = el("ul", "legend");
  for (const [k, label, v] of parts) {
    const seg = el("div", `seg ${k}`);
    seg.style.flexGrow = String(v);
    seg.title = `${label}: ~${fmt(v)} L`;
    bar.append(seg);
    const li = el("li", null);
    li.append(el("span", `dot ${k}`), el("span", null, `${label} ~${fmt(v)} L`));
    legend.append(li);
  }
  resultEl.append(bar, legend);

  // Salinity
  const sal = el("div", `alert ${r.salinity.level}`, t(r.salinity.key));
  resultEl.append(sal);

  // Why not less?
  const why = el("details", "why");
  why.append(
    el("summary", null, t("why_title")),
    el("p", null, t("why_body", {
      lo: Math.round(r.leaching_fraction.low * 100),
      hi: Math.round(r.leaching_fraction.high * 100),
    }))
  );
  resultEl.append(why);

  // Inputs used
  const facts = el("ul", "facts");
  const past = w.past_7_days_mm_day != null ? t("weather_past", { past: w.past_7_days_mm_day.toFixed(1) }) : "";
  facts.append(el("li", null, t("weather_line", { et0: w.et0_mm_day.toFixed(1), past })));
  facts.append(
    el("li", null, r.ecw.measured
      ? t("ec_line_measured", { ec: r.ecw.low.toFixed(1) })
      : t("ec_line_default", { lo: r.ecw.low, hi: r.ecw.high }))
  );
  resultEl.append(facts);

  const conf = el("span", `badge ${r.confidence}`, t("confidence", { level: t(`conf_${r.confidence}`) }));
  resultEl.append(conf);

  for (const wkey of data.warnings) {
    resultEl.append(el("p", "warn", t(`warn_${wkey}`)));
  }

  const src = el("details", "sources");
  src.append(el("summary", null, t("sources")));
  const ul = el("ul", null);
  for (const s of r.sources) ul.append(el("li", null, s.source));
  ul.append(el("li", null, w.source));
  src.append(ul);
  resultEl.append(src);

  resultEl.hidden = false;
  resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
}
