// NakhlaWater frontend: draw farm -> palms, EC, bucket test -> safe water,
// savings and a worker schedule card that can be shared on WhatsApp.

// API base: same origin when served by the FastAPI app; override with
// window.NAKHLA_API for a separately hosted frontend (e.g. GitHub Pages).
// On GitHub Pages the page loads instantly (it never sleeps) and talks to the
// API on Render.
const API_BASE =
  window.NAKHLA_API ??
  (location.protocol === "file:" ? "http://127.0.0.1:8000"
    : location.hostname.endsWith("github.io") ? "https://nakhlawater.onrender.com" : "");

const LIWA = [23.1194, 53.7787];   // palm farms in Liwa, not bare sand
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
  renderBgSwitch();
  showSeconds();
  if (lastData) renderResult(lastData);
  renderFarmBar();
  save();
}
langSel.addEventListener("change", () => applyLang(langSel.value));

// ---------- Map ----------
const map = L.map("map", { zoomControl: true }).setView(LIWA, 15);
const ESRI_IMG = "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer";
// Sharp phone screens get tiles one zoom level more detailed (Leaflet "retina").
const RETINA = (window.devicePixelRatio || 1) > 1.5;
// Deepest zoom used for photos where the user is looking. Starts at 17;
// checkImagery() raises it only where a sharper photo exists AND is not older.
let nativeZoom = 17;
const imagery = L.tileLayer(`${ESRI_IMG}/tile/{z}/{y}/{x}`, {
  // With retina, Leaflet adds 1 to the requested zoom, so cap one lower.
  maxZoom: RETINA ? 21 : 20,
  maxNativeZoom: nativeZoom - (RETINA ? 1 : 0),
  detectRetina: RETINA,
  attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
  zIndex: 1,
}).addTo(map);

function tileXY(lat, lng, z) {
  const n = 2 ** z, r = (lat * Math.PI) / 180;
  return [Math.floor(((lng + 180) / 360) * n),
          Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n)];
}
// Esri's "tilemap" says, tile by tile, which zoom levels have real photos.
// Only raise the zoom if every tile in view has them, so nothing goes blank.
const depthCache = new Map();
async function hasPhotos(z, b) {
  const [x0, y0] = tileXY(b.getNorth(), b.getWest(), z);
  const [x1, y1] = tileXY(b.getSouth(), b.getEast(), z);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (w > 32 || h > 32) return false;
  const key = `${z}/${y0}/${x0}/${w}/${h}`;
  if (!depthCache.has(key)) {
    depthCache.set(key, fetch(`${ESRI_IMG}/tilemap/${z}/${y0}/${x0}/${w}/${h}?f=json`)
      .then((r) => r.json())
      .then((j) => !j.adjusted && Array.isArray(j.data) && j.data.length === w * h && j.data.every((d) => d === 1))
      .catch(() => false));
  }
  return depthCache.get(key);
}
// Esri serves DIFFERENT photos at different zoom levels. In Liwa the z17 photo
// is the newest (2024, 31 cm) while z18 is older (2019-2023). Its metadata
// layers (one per zoom: layer = 28 - zoom) give each photo's date.
const photoCache = new Map();
function photoAt(z, ll) {
  const layer = 28 - z;
  if (layer < 5 || layer > 18) return Promise.resolve(null);
  const [x, y] = tileXY(ll.lat, ll.lng, z);
  const key = `${z}/${x}/${y}`;
  if (!photoCache.has(key)) {
    const q = new URLSearchParams({
      geometry: `${ll.lng.toFixed(5)},${ll.lat.toFixed(5)}`, geometryType: "esriGeometryPoint", inSR: "4326",
      spatialRel: "esriSpatialRelIntersects", outFields: "SRC_DATE2,SRC_RES", returnGeometry: "false", f: "json",
    });
    photoCache.set(key, fetch(`${ESRI_IMG}/${layer}/query?${q}`)
      .then((r) => r.json())
      .then((j) => {
        const a = j.features && j.features[0] && j.features[0].attributes;
        return a && a.SRC_DATE2 ? { date: a.SRC_DATE2, res: a.SRC_RES } : null;
      })
      .catch(() => null));
  }
  return photoCache.get(key);
}
let photo = null;   // {date, res} of the detailed photo in view
let depthTimer = null;
function checkImagery() {
  clearTimeout(depthTimer);
  depthTimer = setTimeout(async () => {
    const zoom = map.getZoom();
    if (zoom < 12) { photo = null; renderBgSwitch(); return; }
    const c = map.getCenter();
    let z = 17;
    if (zoom >= 16) {
      const base = await photoAt(17, c);
      for (const cand of [18, 19]) {
        const p = await photoAt(cand, c);
        // Sharper only if that photo is at least as new: an older photo would mislead.
        if (!p || !base || p.date < base.date) break;
        if (!(await hasPhotos(cand, map.getBounds()))) break;
        z = cand;
      }
    }
    if (z !== nativeZoom) {
      nativeZoom = z;
      imagery.options.maxNativeZoom = z - (RETINA ? 1 : 0);
      // Re-add instead of redraw(): Leaflet's redraw() keeps the old zoom's
      // wrap grid and would request tiles from the wrong longitude.
      if (map.hasLayer(imagery)) { map.removeLayer(imagery); map.addLayer(imagery); }
    }
    photo = await photoAt(Math.min(zoom + (RETINA ? 1 : 0), nativeZoom), c);
    renderBgSwitch();
  }, 300);
}
map.on("moveend baselayerchange", checkImagery);
const labels = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 20, maxNativeZoom: 17, zIndex: 2, attribution: "Labels © Esri" }
).addTo(map);
const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "© OpenStreetMap contributors",
});
const layersCtl = L.control.layers({ Satellite: imagery, Map: osm }, { Labels: labels }, { position: "topright" }).addTo(map);

// ---------- "This week" background ----------
// The detailed photo can be years old, so a farm planted since then is just
// sand on it. This background is the newest clear Sentinel-2 image (10 m,
// blurry but current), the same satellite the green/orange check uses.
let weekScene = null, weekLayer = null, weekFor = null, weekOn = false;
async function loadWeekScene() {
  const c = map.getCenter();
  // One lookup per ~5 km: a scene covers about 100 km.
  if (weekFor && map.distance(weekFor, c) < 5000) return;
  weekFor = c;
  try {
    const r = await fetch(`${API_BASE}/latest-image?lat=${c.lat.toFixed(3)}&lon=${c.lng.toFixed(3)}`);
    const j = await r.json();
    if (j.status !== "ok") return;
    if (weekScene && weekScene.id === j.id) return;
    weekScene = j;
    const wasOn = weekLayer && map.hasLayer(weekLayer);
    if (weekLayer) { map.removeLayer(weekLayer); layersCtl.removeLayer(weekLayer); }
    // Tiles come through our own server (see /week-tile in main.py): some
    // browsers and networks block planetarycomputer.microsoft.com directly.
    weekLayer = L.tileLayer(
      `${API_BASE}/week-tile/{z}/{x}/{y}.png?item=${encodeURIComponent(j.id)}`,
      { minZoom: 8, maxZoom: 20, minNativeZoom: 8, maxNativeZoom: 16, zIndex: 1, attribution: "Copernicus Sentinel-2 (ESA), Microsoft Planetary Computer" }
    );
    weekLayer.on("tileload", () => { weekLoaded = true; });
    layersCtl.addBaseLayer(weekLayer, "This week (10 m)");
    if (wasOn) weekLayer.addTo(map);
  } catch { weekFor = null; }
  renderBgSwitch();
}
// The satellite tiles are rendered on demand by a free public service. If
// all fail, or none arrive within 20 s, go back to the photo instead of
// leaving a grey map.
let weekLoaded = false, weekTimer = null;
function setBackground(week) {
  if (week && !weekLayer) return;
  setTimeout(renderBgSwitch);
  const target = week ? weekLayer : imagery;
  for (const l of [imagery, osm, weekLayer]) if (l && l !== target && map.hasLayer(l)) map.removeLayer(l);
  clearTimeout(weekTimer);
  if (!map.hasLayer(target)) {
    if (week) weekLoaded = false;
    target.addTo(map);
  }
  if (week && !weekLoaded) {
    mapMsg("bg_week_wait", 20000, "info");
    const giveUp = () => {
      clearTimeout(weekTimer);
      if (weekLoaded || !map.hasLayer(weekLayer)) return;
      setBackground(false);
      mapMsg("bg_week_failed", 7000);
    };
    weekTimer = setTimeout(giveUp, 20000);
    // Leaflet fires "load" when every tile has finished, failed ones included.
    weekLayer.once("load", () => {
      if (weekLoaded) { clearTimeout(weekTimer); $("mapMsg").hidden = true; } else giveUp();
    });
  } else if (!week && $("mapMsg").textContent === t("bg_week_wait")) {
    $("mapMsg").hidden = true;
  }
}
function renderBgSwitch() {
  const box = $("bgSwitch");
  if (!box) return;
  weekOn = !!(weekLayer && map.hasLayer(weekLayer));
  const photoOn = map.hasLayer(imagery);
  const fmtMonth = (ms) => new Date(ms).toLocaleDateString(`${LANG}-u-nu-latn`, { month: "short", year: "numeric" });
  const b1 = $("bgPhoto"), b2 = $("bgWeek");
  b1.textContent = photo ? t("bg_photo", { date: fmtMonth(photo.date) }) : t("bg_photo_nodate");
  const fmtDay = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(`${LANG}-u-nu-latn`, { day: "numeric", month: "short" });
  b2.textContent = weekScene ? t("bg_week", { date: fmtDay(weekScene.date) }) : t("bg_week_loading");
  b2.disabled = !weekLayer;
  b1.classList.toggle("on", photoOn);
  b2.classList.toggle("on", weekOn);
  b1.setAttribute("aria-pressed", photoOn);
  b2.setAttribute("aria-pressed", weekOn);
  box.hidden = map.getZoom() < 12;
}
$("bgPhoto").addEventListener("click", () => setBackground(false));
$("bgWeek").addEventListener("click", () => setBackground(true));
map.on("baselayerchange moveend zoomend", renderBgSwitch);
map.on("moveend", () => { if (map.getZoom() >= 12) loadWeekScene(); });
checkImagery();
if (map.getZoom() >= 12) loadWeekScene();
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

// --- Keep the outline a proper shape (no "hourglass" / bow-tie) ---
function cross(o, a, b) {
  return (a.lng - o.lng) * (b.lat - o.lat) - (a.lat - o.lat) * (b.lng - o.lng);
}
function segmentsCross(p1, p2, p3, p4) {
  const d1 = cross(p3, p4, p1), d2 = cross(p3, p4, p2), d3 = cross(p1, p2, p3), d4 = cross(p1, p2, p4);
  return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0)) && d1 !== 0 && d2 !== 0 && d3 !== 0 && d4 !== 0;
}
function selfIntersects(pts) {
  const n = pts.length;
  if (n < 4) return false;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue; // neighbouring edges share a corner
      if (segmentsCross(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return true;
    }
  }
  return false;
}
// Re-order corners around their centre: turns any crossed 4-corner shape into a proper one.
function sortAroundCentre(pts) {
  const c = { lat: pts.reduce((s, p) => s + p.lat, 0) / pts.length, lng: pts.reduce((s, p) => s + p.lng, 0) / pts.length };
  return [...pts].sort((a, b) => Math.atan2(a.lat - c.lat, a.lng - c.lng) - Math.atan2(b.lat - c.lat, b.lng - c.lng));
}
function untangle() {
  if (selfIntersects(corners)) {
    corners = sortAroundCentre(corners);
    return true;
  }
  return false;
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
  if (fit) map.fitBounds(poly.getBounds(), { padding: [30, 30], maxZoom: 18 });
  updateDrawLabel();
  updateAreaOut();
}

$("drawBtn").addEventListener("click", () => {
  if (farms[curFarm].example) leaveExample(true);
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
  untangle();
  setDrawingUI(false);
  showFarm(L.polygon(corners).toGeoJSON().geometry);
  save();
});
map.on("click", (e) => {
  if (!drawing) return;
  corners.push(e.latlng);
  if (untangle()) mapMsg("draw_fixed", 3500, "info");
  redrawSketch();
});

// Walk the farm: stand at a corner and tap. Works for farms newer than any
// photo. Listens for a few seconds and keeps the most accurate fix.
const GPS_GOOD_M = 8, GPS_MAX_M = 25, GPS_LISTEN_MS = 8000;
$("gpsCornerBtn").addEventListener("click", () => {
  if (!navigator.geolocation) return mapMsg("locate_unsupported");
  const btn = $("gpsCornerBtn");
  btn.disabled = true;
  mapMsg("gps_waiting", GPS_LISTEN_MS + 2000, "info");
  let best = null, done = false;
  const finish = (err) => {
    if (done) return;
    done = true;
    navigator.geolocation.clearWatch(watch);
    clearTimeout(timer);
    btn.disabled = false;
    if (!best) {
      const code = err && err.code;
      return mapMsg(code === 1 ? "locate_denied" : code === 3 ? "locate_timeout" : "locate_unavailable", 12000);
    }
    const acc = Math.round(best.coords.accuracy);
    if (acc > GPS_MAX_M) return mapMsg("gps_weak", 9000, "error", { acc });
    const ll = L.latLng(best.coords.latitude, best.coords.longitude);
    corners.push(ll);
    const fixed = untangle();
    redrawSketch();
    map.setView(ll, Math.max(map.getZoom(), 17));
    mapMsg(fixed ? "draw_fixed" : "gps_added", 5000, "info", { n: corners.length, acc });
  };
  const watch = navigator.geolocation.watchPosition(
    (pos) => {
      if (!best || pos.coords.accuracy < best.coords.accuracy) best = pos;
      if (best.coords.accuracy <= GPS_GOOD_M) finish();
    },
    (err) => { if (err.code === 1) finish(err); },
    { enableHighAccuracy: true, maximumAge: 0, timeout: GPS_LISTEN_MS }
  );
  const timer = setTimeout(() => finish({ code: 3 }), GPS_LISTEN_MS);
});

// ---------- My location ----------
let youMarker = null;
let msgTimer = null;
function mapMsg(key, ms = 6000, kind = "error", vars = {}) {
  const m = $("mapMsg");
  m.textContent = t(key, vars);
  m.className = `map-msg ${kind}`;
  m.hidden = false;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => (m.hidden = true), ms);
}
$("mapMsg").addEventListener("click", () => ($("mapMsg").hidden = true));

$("locateBtn").addEventListener("click", async () => {
  if (!navigator.geolocation) return mapMsg("locate_unsupported");
  // If the browser already knows the answer, explain before (not after) the prompt.
  try {
    const p = await navigator.permissions?.query({ name: "geolocation" });
    if (p?.state === "denied") return mapMsg("locate_denied", 12000);
    if (p?.state === "prompt") mapMsg("locate_asking", 8000, "info");
  } catch { /* Permissions API not available: just ask */ }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      $("mapMsg").hidden = true;
      const ll = [pos.coords.latitude, pos.coords.longitude];
      map.setView(ll, 17);
      if (youMarker) youMarker.remove();
      youMarker = L.circleMarker(ll, { radius: 8, color: "#fff", weight: 3, fillColor: "#2b7bb9", fillOpacity: 1, interactive: false }).addTo(map);
    },
    (err) => {
      const key = err.code === 1 ? "locate_denied" : err.code === 3 ? "locate_timeout" : "locate_unavailable";
      mapMsg(key, 12000);
    },
    { enableHighAccuracy: true, timeout: 15000 }
  );
});

// ---------- Bucket timer ----------
let timerStart = null, timerRaf = null;
function tick() {
  $("timerOut").textContent = `${((performance.now() - timerStart) / 1000).toFixed(1)} ${t("unit_s")}`;
  timerRaf = requestAnimationFrame(tick);
}
// The clock shows the seconds saved for this farm, unless it is running.
function showSeconds() {
  if (timerStart !== null) return;
  const secs = parseFloat($("seconds").value);
  $("timerOut").textContent = `${(secs > 0 ? secs : 0).toFixed(1)} ${t("unit_s")}`;
}
function resetTimer() {
  cancelAnimationFrame(timerRaf);
  timerStart = null;
  $("timerOut").textContent = `0.0 ${t("unit_s")}`;
  const btn = $("timerBtn");
  btn.dataset.i18n = "timer_start";
  btn.textContent = t("timer_start");
  btn.classList.remove("running");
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
    $("timerOut").textContent = `${secs.toFixed(1)} ${t("unit_s")}`;
    $("seconds").value = secs.toFixed(1);
    btn.dataset.i18n = "timer_start";
    btn.textContent = t("timer_start");
    btn.classList.remove("running");
    save();
  }
});
$("timerReset").addEventListener("click", resetTimer);

// ---------- Save / restore (this device only) ----------
// Several farms (suggested by a farm owner in testing): each keeps
// its own outline and answers. Stored as { farms: [{name, farm, fields}], cur }.
const FIELDS = ["palms", "palmSize", "ec", "ecUnit", "bucketL", "seconds", "outlets", "curMin", "sessions", "valves", "startTime"];
const FIELD_DEFAULTS = Object.fromEntries(FIELDS.map((f) => {
  const e = $(f);
  return [f, e.tagName === "SELECT" ? e.options[0].value : e.defaultValue];
}));
// The example: a real palm block in Liwa with made-up numbers, always labelled
// as an example. It is a farm of its own, so it never touches the user's data.
const EXAMPLE = {
  farm: { type: "Polygon", coordinates: [[
    [53.77733, 23.11995], [53.77778, 23.1201], [53.77868, 23.12018], [53.77937, 23.12024],
    [53.77962, 23.12018], [53.77968, 23.11967], [53.77978, 23.11923], [53.77978, 23.11905],
    [53.7796, 23.11902], [53.77868, 23.11883], [53.77792, 23.11866], [53.77777, 23.11865],
    [53.7776, 23.11872], [53.7775, 23.11928], [53.77741, 23.11976], [53.77733, 23.11995],
  ]] },
  fields: { palms: "400", palmSize: "normal", ec: "4.5", ecUnit: "ds", bucketL: "10", seconds: "75", outlets: "2", curMin: "20", sessions: "7", valves: "4", startTime: "06:00" },
};
let farms = [{ name: "", farm: null, fields: {} }];
let curFarm = 0;

function collectFarm() {
  const fields = {};
  for (const f of FIELDS) fields[f] = $(f).value;
  farms[curFarm] = { ...farms[curFarm], farm: farmGeometry, fields };
}
function farmName(i) {
  if (farms[i].example) return farms[i].name || t("farm_example");
  return farms[i].name || t("farm_n", { n: i + 1 });
}
function loadFarm(i) {
  curFarm = i;
  const f = farms[i];
  for (const k of FIELDS) $(k).value = f.fields && f.fields[k] != null ? f.fields[k] : FIELD_DEFAULTS[k];
  resetTimer();
  showSeconds();
  // Forget the previous farm's result and satellite view.
  lastData = null;
  $("result").hidden = true;
  $("result").replaceChildren();
  $("formError").hidden = true;
  zones = null;
  zonesFor = null;
  zonesLayer.clearLayers();
  farmLayer.clearLayers();
  farmGeometry = null;
  if (f.farm) showFarm(f.farm, true);
  else { updateDrawLabel(); updateAreaOut(); }
  renderFarmBar();
}
function renderFarmBar() {
  const sel = $("farmSel");
  sel.replaceChildren(...farms.map((_, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = farmName(i);
    return o;
  }));
  sel.value = curFarm;
  const many = farms.length > 1;
  sel.hidden = !many;
  $("farmRename").hidden = !many;
  $("farmDel").hidden = !many;
  $("farmAdd").textContent = t(many ? "farm_add_more" : "farm_add");
  $("farmRename").title = t("farm_rename");
  $("farmDel").title = t("farm_delete");
  const example = !!farms[curFarm].example;
  $("exampleOffer").hidden = example;
  $("exampleNote").hidden = !example;
}
function openExample() {
  collectFarm();
  let i = farms.findIndex((f) => f.example);
  if (i < 0) i = farms.push({ name: "", example: true }) - 1;
  farms[i] = { name: "", example: true, farm: EXAMPLE.farm, fields: { ...EXAMPLE.fields } };
  loadFarm(i);
  save();
  $("form").requestSubmit();
}
// Back to the user's own farms. With `blank`, land on one that has no outline
// yet, so drawing never replaces a farm they already saved.
function leaveExample(blank = false) {
  farms = farms.filter((f) => !f.example);
  let i = blank ? farms.findIndex((f) => !f.farm) : 0;
  if (i < 0 || !farms.length) i = farms.push({ name: "", farm: null, fields: {} }) - 1;
  loadFarm(i);
  save();
}
$("exampleBtn").addEventListener("click", openExample);
$("exampleLeave").addEventListener("click", () => {
  leaveExample();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
$("farmSel").addEventListener("change", () => {
  collectFarm();
  loadFarm(parseInt($("farmSel").value, 10));
  save();
});
$("farmAdd").addEventListener("click", () => {
  if (farms.length >= 20) return;
  collectFarm();
  farms.push({ name: "", farm: null, fields: {} });
  loadFarm(farms.length - 1);
  save();
  mapMsg("farm_added", 5000, "info", { name: farmName(curFarm) });
});
$("farmRename").addEventListener("click", () => {
  const name = prompt(t("farm_rename_ask"), farmName(curFarm));
  if (name == null) return;
  farms[curFarm].name = name.trim().slice(0, 40);
  renderFarmBar();
  save();
});
$("farmDel").addEventListener("click", () => {
  if (farms.length < 2 || !confirm(t("farm_delete_ask", { name: farmName(curFarm) }))) return;
  farms.splice(curFarm, 1);
  loadFarm(Math.max(0, curFarm - 1));
  save();
});

function save() {
  try {
    collectFarm();
    const data = { lang: LANG, cardLang: pickedCardLang, farms, cur: curFarm };
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch { /* storage unavailable: fine */ }
}
// First visit: follow the phone's language. After that, the user's own choice.
function phoneLang() {
  return (navigator.languages?.[0] || navigator.language || "en").toLowerCase().startsWith("ar") ? "ar" : "en";
}
function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (!data) { renderFarmBar(); return phoneLang(); }
    if (Array.isArray(data.farms) && data.farms.length) {
      farms = data.farms;
    } else {
      // Saved by the one-farm version: keep it as the first farm.
      const fields = {};
      for (const f of FIELDS) if (data[f] != null && data[f] !== "") fields[f] = data[f];
      farms = [{ name: "", farm: data.farm || null, fields }];
    }
    if (data.cardLang && WORKER[data.cardLang]) pickedCardLang = data.cardLang;
    LANG = data.lang || "en"; // so default farm names come out in the right language
    loadFarm(Math.min(Math.max(0, data.cur | 0), farms.length - 1));
    return data.lang || "en";
  } catch { renderFarmBar(); return "en"; }
}
document.getElementById("form").addEventListener("change", save);

// ---------- Submit ----------
const num = (id) => parseFloat($(id).value);

// The message appears inside the step it is about, not at the bottom.
function showError(key, field) {
  const box = $("formError"), step = field && $(field).closest(".step");
  if (step) step.append(box); else $("calcBtn").before(box);
  box.textContent = t(key);
  box.hidden = false;
  if (step && $(field).matches("input, select")) $(field).focus({ preventScroll: true });
  (step || box).scrollIntoView({ behavior: "smooth", block: "center" });
}

$("form").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  $("formError").hidden = true;

  const palms = parseInt($("palms").value, 10);
  if (!farmGeometry) return showError("err_no_farm", "areaOut");
  if (!(palms > 0)) return showError("err_no_palms", "palms");
  if (palms > 100000) return showError("err_palms_max", "palms");

  const ecRaw = num("ec");
  let ec_w = null;
  if (Number.isFinite(ecRaw) && ecRaw >= 0) {
    ec_w = $("ecUnit").value === "ppm" ? ecRaw / PPM_PER_DS_M : ecRaw;
    // Seawater is ~55 dS/m; Liwa wells are far below. A big number in the dS/m
    // box is almost always a ppm reading typed in the wrong unit.
    if (ec_w > 30) return showError($("ecUnit").value === "ds" && ecRaw >= 100 ? "err_ec_unit" : "err_ec_high", "ec");
  }

  const body = { farm: farmGeometry, palm_count: palms, palm_size: $("palmSize").value, ec_w };
  const secs = num("seconds"), bucketL = num("bucketL");
  if (secs > 0 && bucketL > 0) {
    if (bucketL > 100 || secs > 3600) return showError("err_bucket", "seconds");
    body.bucket = { bucket_l: bucketL, seconds: secs, outlets_per_palm: parseInt($("outlets").value, 10) || 1 };
    const curMin = num("curMin");
    body.routine = {
      minutes_per_session: curMin > 0 ? curMin : null,
      sessions_per_week: Math.min(14, Math.max(1, parseInt($("sessions").value, 10) || 7)),
      valves: Math.min(50, Math.max(1, parseInt($("valves").value, 10) || 1)),
      start: $("startTime").value || "06:00",
    };
  }

  // The same limits the server uses.
  if (body.routine?.minutes_per_session > 600) return showError("err_invalid", "curMin");
  if (body.bucket?.outlets_per_palm > 50 || body.bucket?.outlets_per_palm < 1) return showError("err_invalid", "outlets");

  const btn = $("calcBtn");
  btn.disabled = true;
  btn.textContent = t("calculating");
  try {
    // Calculated here on the phone (model.js). Only the weather needs the
    // internet, and without it we use typical weather and say so.
    const at = polygonCentre(farmGeometry);
    lastData = analyzeFarm(body, await getWeather(at.lat, at.lon));
    cardMode = "trial";
    renderResult(lastData);
    $("result").scrollIntoView({ behavior: "smooth", block: "start" });
    loadZones(farmGeometry);
  } catch (err) {
    console.error(err);
    showError("err_invalid");
  } finally {
    btn.disabled = false;
    btn.textContent = t("calc_btn");
  }
});

// ---------- This week's weather, straight from Open-Meteo ----------
// Asked by the phone itself, not through our server: on the free host the
// server often got no live weather (seen on 11 and 23 December), probably
// because it shares its address with other apps and the service limits each one.
// The position is rounded to about 1 km. Answers are kept on the phone, so a
// weak connection can still use weather saved in the last 3 days.
const WEATHER_KEY = "nakhlawater:weather";
const WEATHER_FRESH_MS = 6 * 3600e3, WEATHER_MAX_MS = 3 * 24 * 3600e3, WEATHER_WAIT_MS = 8000;

async function getWeather(lat, lon) {
  const place = `${lat.toFixed(2)},${lon.toFixed(2)}`, today = uaeToday();
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(WEATHER_KEY) || "{}") || {}; } catch { /* start empty */ }
  const hit = saved[place], age = hit ? Date.now() - hit.at : Infinity;
  if (hit && hit.day === today && age >= 0 && age < WEATHER_FRESH_MS) return hit.weather;

  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), WEATHER_WAIT_MS);
  try {
    const [la, lo] = place.split(",");
    const q = new URLSearchParams({ latitude: la, longitude: lo, daily: "et0_fao_evapotranspiration", past_days: "7", forecast_days: "7", timezone: "Asia/Dubai" });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`, { signal: stop.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const weather = parseOpenMeteo(await res.json(), today);
    saved[place] = { at: Date.now(), day: today, weather };
    // Keep the 20 newest places.
    saved = Object.fromEntries(Object.entries(saved).sort((a, b) => b[1].at - a[1].at).slice(0, 20));
    try { localStorage.setItem(WEATHER_KEY, JSON.stringify(saved)); } catch { /* storage full: fine */ }
    return weather;
  } catch {
    if (hit && age >= 0 && age < WEATHER_MAX_MS) return { ...hit.weather, saved_on: hit.day };
    return typicalWeather(today);
  } finally {
    clearTimeout(timer);
  }
}

// Retry on a network error or 502/503 (satellite server still waking up).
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
  // The free satellite server sleeps when nobody uses it: say so if it is slow.
  setTimeout(() => {
    if (zonesFor === key && zones && zones.status === "loading") { zones = { status: "loading", slow: true }; renderSat(); }
  }, 5000);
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
  renderActions();   // the action list depends on the satellite result too
  const box = document.getElementById("satBox");
  if (!box || !zones) return;
  box.replaceChildren(el("h3", null, `🛰️ ${t("sat_title")}`));
  const z = zones;
  if (z.status === "loading") { box.append(el("p", "hint", t(z.slow ? "sat_waking" : "sat_loading"))); return; }
  if (z.image) {
    const dates = z.image.dates || [z.image.date];
    box.append(el("p", "sat-img", dates.length > 1
      ? t("sat_images", { from: fmtDate(dates[dates.length - 1]), to: fmtDate(dates[0]), n: dates.length, age: z.image.age_days })
      : t("sat_image", { date: fmtDate(z.image.date), cloud: Math.round(z.image.cloud_pct), age: z.image.age_days })));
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
    if (pct > 0) box.append(mapButton());
    if (z.trend && z.trend.direction) {
      box.append(el("p", "sub", t("sat_trend", { date: fmtDate(z.trend.previous_date), dir: t(`trend_${z.trend.direction}`) })));
    }
  } else if (z.status === "sparse") {
    box.append(el("p", "sat-main", t("sat_sparse", { date: z.image ? fmtDate(z.image.date) : "" })));
  } else {
    const known = ["too_small", "too_large", "no_image", "unavailable"];
    box.append(el("p", "sat-main", t(known.includes(z.status) ? `sat_${z.status}` : "sat_unavailable")));
  }
  const more = el("details");
  more.append(el("summary", null, t("sat_more")), el("p", null, t("sat_mixed")), el("p", null, t("sat_relative")));
  box.append(more);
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
  const open = out.querySelector(".sources")?.open;   // keep it open when only the language changes
  out.replaceChildren();
  if (farms[curFarm].example) out.append(el("p", "example-tag", t("example_note")));

  // Order: where the farm stands, what to do, what it saves, the worker's card,
  // the satellite check. Everything else is one tap away under "How we got
  // these numbers".
  const gauge = renderGauge(data);
  gauge.append(el("span", `badge ${r.confidence}`, t("confidence", { level: t(`conf_${r.confidence}`) })));
  if (w.saved_on) gauge.append(el("p", "warn", t("weather_saved", { date: fmtDate(w.saved_on) })));
  // "under_leaching" is already the status line under the picture.
  for (const wkey of data.warnings) if (wkey !== "under_leaching") gauge.append(el("p", "warn", t(`warn_${wkey}`)));
  out.append(gauge);

  const act = el("section", "actions-box");
  act.id = "actBox";
  out.append(act);
  if (r.salinity.level !== "ok") out.append(el("div", `alert ${r.salinity.level}`, t(r.salinity.key)));

  const s = data.savings;
  if (s && s.percent > 0 && data.current.status === "over") {
    out.append(el("h3", null, t(trialSchedule(data) ? "save_title_after" : "save_title")));
    // "~": these come from the middle of a range, so never show them as exact.
    const about = (v) => `~${v >= 2 ? fmt(Math.round(v)) : v.toFixed(1)}`;
    const tiles = el("div", "tiles");
    for (const [v, k] of [[`${about(s.percent)}%`, "save_pct"], [`~${fmt(s.farm_m3_week)}`, "save_m3"], [about(s.pump_hours_week_saved), "save_pump"]]) {
      const tile = el("div", "tile");
      const num = el("span", "tile-num", v);
      num.dir = "ltr";
      tile.append(num, el("span", "tile-lbl", t(k)));
      tiles.append(tile);
    }
    out.append(tiles);
  }

  out.append(renderCard(data));

  const sat = el("section", "sat");
  sat.id = "satBox";
  const numbers = renderNumbers(data);
  numbers.open = !!open;
  out.append(sat, numbers);

  out.hidden = false;
  renderSat();
}

// Everything behind the result, closed until someone wants it.
function renderNumbers(data) {
  const r = data.result, w = data.weather;
  const box = el("details", "sources");
  box.append(el("summary", null, t("numbers_title")));
  box.append(
    // "600–1,100" in English, "600 إلى 1,100" in Arabic: a bare dash range is ambiguous right-to-left.
    el("p", "num-main", `${t("range", { lo: fmt(r.per_palm_l_week.low), hi: fmt(r.per_palm_l_week.high) })} ${t("per_palm_week")}`),
    el("p", null, t("per_palm_day", { lo: fmt(r.per_palm_l_day.low), hi: fmt(r.per_palm_l_day.high) })),
    el("p", null, t("whole_farm", { lo: fmt(r.farm_m3_week.low), hi: fmt(r.farm_m3_week.high) }))
  );

  const b = r.breakdown_l_day;
  box.append(el("h3", null, t("split_title")));
  const bar = el("div", "bar"), legend = el("ul", "legend");
  for (const [k, label, v] of [
    ["need", t("split_need"), mid(b.palm_need)],
    ["leach", t("split_leach"), mid(b.leaching)],
    ["safety", t("split_safety"), mid(b.safety)],
  ]) {
    const seg = el("div", `seg ${k}`);
    seg.style.flexGrow = String(v);
    bar.append(seg);
    const li = el("li");
    li.append(el("span", `dot ${k}`), el("span", null, `${label} ~${fmt(v)} ${t("unit_l")}`));
    legend.append(li);
  }
  box.append(bar, legend);

  box.append(el("h3", null, t("why_title")), el("p", null, t("why_body", {
    lo: Math.round(r.leaching_fraction.low * 100),
    hi: Math.round(r.leaching_fraction.high * 100),
  })));

  const facts = el("ul", "facts");
  const past = w.past_7_days_mm_day != null ? t("weather_past", { past: w.past_7_days_mm_day.toFixed(1) }) : "";
  facts.append(el("li", null, t("weather_line", { et0: w.et0_mm_day.toFixed(1), past })));
  facts.append(el("li", null, r.ecw.measured
    ? t("ec_line_measured", { ec: r.ecw.low.toFixed(1) })
    : t("ec_line_default", { lo: r.ecw.low, hi: r.ecw.high })));
  facts.append(el("li", null, t(`size_line_${r.palm_size}`)));
  if (data.schedule) facts.append(el("li", null, t("flow_line", { lpm: data.schedule.palm_lpm.toFixed(1) })));
  box.append(facts);

  box.append(el("h3", null, t("sources")));
  const ul = el("ul");
  for (const s of r.sources) {
    const key = s.item === "et0" ? (w.is_fallback ? "src_et0_fallback" : "src_et0_live") : `src_${s.item}`;
    ul.append(el("li", null, t(key)));
  }
  const li = el("li"), a = el("a", null, t("src_method_link"));
  a.href = "https://github.com/Saif-Alkatheeri/nakhlawater/blob/main/docs/METHOD.md";
  a.target = "_blank";
  a.rel = "noopener";
  li.append(a);
  ul.append(li);
  box.append(ul);
  return box;
}

// Take the user back up to their farm, with the orange places in view.
function showOnMap() {
  if (map.hasLayer(osm)) setBackground(false);
  if (farmGeometry) map.fitBounds(L.geoJSON(farmGeometry).getBounds(), { padding: [30, 30], maxZoom: 18 });
  $("map").scrollIntoView({ behavior: "smooth", block: "center" });
}
function mapButton() {
  const b = el("button", "btn secondary map-link", t("show_map"));
  b.type = "button";
  b.addEventListener("click", showOnMap);
  return b;
}

// The whole idea in one picture: too little leaves salt, too much wastes water.
function renderGauge(data) {
  const wk = data.result.per_palm_l_week, cur = data.current;
  const box = el("section", "gauge-box");
  box.append(el("h2", null, t("gauge_title")));
  const g = el("div", "gauge");
  if (cur) {
    const pos = gaugePos(cur.l_per_palm_week, wk.low, wk.high);
    const you = el("div", `g-you ${cur.status}`, t("gauge_you", { l: fmt(cur.l_per_palm_week) }));
    // Keep the label inside the box near the edges; the pin stays exact.
    you.style.insetInlineStart = `${pos}%`;
    you.style.setProperty("--shift", `${pos}%`);
    const pin = el("div", `g-pin ${cur.status}`);
    pin.style.insetInlineStart = `${pos}%`;
    g.append(you, pin);
  }
  const bar = el("div", "g-bar");
  for (const [k, sub] of [
    ["low", t("gauge_low_sub")],
    ["ok", t("gauge_ok_sub", { lo: fmt(wk.low), hi: fmt(wk.high) })],
    ["high", t("gauge_high_sub")],
  ]) {
    const z = el("div", `g-zone g-${k}`);
    z.style.flexBasis = `${GAUGE[k]}%`;
    z.append(el("strong", null, t(`gauge_${k}`)), el("span", null, sub));
    bar.append(z);
  }
  g.append(bar);
  box.append(g, el("p", "g-unit", t("gauge_unit")));
  box.append(cur
    ? el("p", `g-status ${cur.status}`, t(`status_${cur.status}`))
    : el("p", "hint", t("gauge_need_you")));
  return box;
}

// "What to do this week": 2-5 concrete steps built from the result.
function renderActions() {
  const box = $("actBox");
  if (!box || !lastData) return;
  const d = lastData, sch = d.schedule, cur = d.current;
  const items = [];   // [text, isWarning]
  if (sch) {
    const days = sch.sessions_per_week === 7 ? t("days_every") : t("days_n", { n: sch.sessions_per_week });
    const target = sch.minutes_per_valve;
    if (cur) {
      const now = Math.round(cur.minutes_per_session);
      if (cur.status === "over") {
        // Big cuts: a one-valve trial and a simple soil check first. The
        // worker card shows the same thing (see trialSchedule in model.js).
        const trial = trialSchedule(d);
        items.push([t(trial ? "act_change_trial" : "act_change", { new: target, cur: now, days }), false]);
        if (trial) items.push([t("act_trial_check"), false]);
        else if (isBigCut(d)) items.push([t("act_trial_one", { cur: now }), false]);
      } else if (cur.status === "under") {
        items.push([t("act_increase", { new: target, cur: now, days }), true]);
      } else {
        // Name the card's time too, so the step and the card never disagree.
        items.push([t("act_keep", { cur: now, new: target, min: sch.min_safe_minutes }), false]);
      }
    } else {
      items.push([t("act_run", { new: target, days, start: sch.slots[0].start }), false]);
    }
    items.push([t("act_send"), false]);
    // Midday watering loses more to evaporation (a tester started at 10:00).
    const start = sch.slots[0].start;
    if (start >= "08:00" && start < "17:00") items.push([t("act_time", { start }), false]);
  } else {
    items.push([t("act_bucket"), false]);
  }
  if (zones && zones.status === "ok" && zones.area_pct && zones.area_pct.weaker > 0) items.push([t("act_zones"), false, mapButton]);
  if (!d.result.ecw.measured) items.push([t("act_ec"), false]);
  items.push([t("act_weekly"), false]);

  box.replaceChildren(el("h2", null, t("act_title")));
  const ol = el("ol");
  for (const [text, warn, extra] of items) {
    const li = el("li", warn ? "warn-item" : null, text);
    if (extra) li.append(extra());
    ol.append(li);
  }
  box.append(ol);
}

// ---------- Worker schedule card ----------
// Until a worker language is picked, the card follows the app's own language.
let pickedCardLang = null;
const cardLang = () => pickedCardLang || LANG;
let cardMode = "trial";   // big cuts: "trial" (valve 1 only) or "all"

function cardLines(sched, lang) {
  const date = new Date().toLocaleDateString(`${lang}-u-nu-latn`, { day: "numeric", month: "short" });
  const days = sched.sessions_per_week === 7 ? tw(lang, "every_day") : tw(lang, "days_week", { n: sched.sessions_per_week });
  const lines = [
    `🌴 NakhlaWater · ${tw(lang, "title")}`,
    `📅 ${days} · ${tw(lang, "week_of", { date })}`,
    "",
  ];
  for (const s of sched.slots) {
    lines.push(`${sched.trial && s.valve === 1 ? "👉" : "🚰"} ${tw(lang, "valve", { n: s.valve })}: ⏰ ${s.start} → ${tw(lang, "minutes", { m: s.minutes })}`);
  }
  if (sched.trial) lines.push("", `👉 ${tw(lang, "trial_note")}`);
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

  wrap.append(el("p", "card-lang", t("card_lang")));
  const pick = el("div", "lang-chips");
  pick.setAttribute("role", "group");
  pick.setAttribute("aria-label", t("card_lang"));
  for (const [code, words] of Object.entries(WORKER)) {
    const b = el("button", null, t(`wl_${code}`));
    if (words.name !== b.textContent) { const own = el("span", null, words.name); own.lang = code; b.append(own); }
    b.type = "button";
    b.dataset.lang = code;
    b.addEventListener("click", () => { pickedCardLang = code; markLang(); draw(); save(); });
    pick.append(b);
  }
  const markLang = () => pick.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("on", b.dataset.lang === cardLang());
    b.setAttribute("aria-pressed", b.dataset.lang === cardLang());
  });
  markLang();
  wrap.append(pick);

  // A big cut has two cards: first the trial, then all valves.
  const trial = trialSchedule(data);
  const schedule = () => (trial && cardMode === "trial" ? trial : data.schedule);
  if (trial) {
    const modes = el("div", "card-modes");
    modes.setAttribute("role", "group");
    for (const m of ["trial", "all"]) {
      const b = el("button", null, t(`card_mode_${m}`));
      b.type = "button";
      b.addEventListener("click", () => { cardMode = m; markMode(); draw(); });
      b.dataset.mode = m;
      modes.append(b);
    }
    wrap.append(modes);
  }
  const markMode = () => wrap.querySelectorAll(".card-modes button").forEach((b) => {
    b.classList.toggle("on", b.dataset.mode === cardMode);
    b.setAttribute("aria-pressed", b.dataset.mode === cardMode);
  });
  markMode();

  const card = el("div", "wcard");
  const actions = el("div", "card-actions");
  wrap.append(card, actions, el("p", "hint small", t("card_assume")));

  const draw = () => {
    const lang = cardLang();
    const sched = schedule();
    card.replaceChildren();
    card.dir = RTL_LANGS.includes(lang) ? "rtl" : "ltr";
    card.lang = lang;
    const days = sched.sessions_per_week === 7 ? tw(lang, "every_day") : tw(lang, "days_week", { n: sched.sessions_per_week });
    card.append(el("div", "wc-title", `🌴 ${tw(lang, "title")}`), el("div", "wc-days", `📅 ${days}`));
    const list = el("ol", "wc-slots");
    for (const s of sched.slots) {
      const li = el("li", sched.trial && s.valve === 1 ? "changed" : null);
      li.append(
        el("span", "wc-valve", tw(lang, "valve", { n: s.valve })),
        el("span", "wc-time", s.start),
        el("span", "wc-min", tw(lang, "minutes", { m: s.minutes }))
      );
      list.append(li);
    }
    card.append(list);
    if (sched.trial) card.append(el("p", "wc-rule wc-trial", `👉 ${tw(lang, "trial_note")}`));
    card.append(
      el("p", "wc-rule warn-rule", `⚠️ ${tw(lang, "min_rule", { m: sched.min_safe_minutes })}`),
      el("p", "wc-rule", `💧 ${tw(lang, "max_rule")}`),
      el("p", "wc-rule", `🌴 ${tw(lang, "ask_owner")}`)
    );
  };
  draw();

  const text = () => cardLines(schedule(), cardLang()).join("\n");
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
// A link straight to the example, for judges and demos: ?example
if (new URLSearchParams(location.search).has("example")) openExample();
// Only the satellite check needs our (free, sleeping) server. Wake it quietly
// while the user is still drawing.
fetch(`${API_BASE}/health`).catch(() => {});

// ---------- Without internet ----------
const showOffline = () => { $("offlineNote").hidden = navigator.onLine; };
window.addEventListener("online", showOffline);
window.addEventListener("offline", showOffline);
showOffline();
// Save the app for offline use. Only on the published site, where every deploy
// stamps a version (see sw.js); a local copy must never serve old files.
if ("serviceWorker" in navigator && document.querySelector('script[src*="app.js?v="]')) {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
}
