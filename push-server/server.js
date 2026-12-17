// Backend mínimo de Vermar: push web + caché generalizada de playas
// (GET /api/beaches, ver beaches-cache.js). Sin framework: http + web-push.
// Secretos solo por entorno: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY,
// VAPID_SUBJECT, METRICS_TOKEN. Sin claves VAPID en el entorno genera unas
// efímeras al arrancar (piloto): las suscripciones mueren al reiniciar.
// Persistencia: JSON en DATA_FILE. En Render Free el disco es efímero:
// suscripciones y métricas se pierden en cada redeploy/reinicio. Honesto:
// para producción, disco persistente o el servidor central de las cámaras.
const http = require("http");
const fs = require("fs");
const crypto = require("crypto");
const webpush = require("web-push");
const { bestWindow, alertText } = require("./evaluator");
const { createBeachCache } = require("./beaches-cache");
const BEACHES = require("./beaches.json");

const PORT = process.env.PORT || 8787;
const DATA_FILE = process.env.DATA_FILE || __dirname + "/data.json";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://vermar.live";
const METRICS_TOKEN = process.env.METRICS_TOKEN || "";
const SPORTS = ["windsurf", "kitesurf", "surf", "sup", "buceo"];
// Caché de playas en memoria: TTL 30 min, single-flight, stale-on-error.
// En Render Free se pierde al dormir/reiniciar; la primera visita tras el
// cold start la recalienta (2 llamadas) y el frontend cae a directo si tarda.
const beachCache = createBeachCache({ beaches: BEACHES });

let vapidPublic = process.env.VAPID_PUBLIC_KEY;
let vapidPrivate = process.env.VAPID_PRIVATE_KEY;
const vapidEphemeral = !vapidPublic || !vapidPrivate;
if (vapidEphemeral) {
  const keys = webpush.generateVAPIDKeys();
  vapidPublic = keys.publicKey; vapidPrivate = keys.privateKey;
  console.warn("[vermar-push] Sin VAPID en entorno: claves efímeras, las suscripciones no sobreviven al reinicio.");
}
webpush.setVapidDetails(process.env.VAPID_SUBJECT || "https://vermar.live", vapidPublic, vapidPrivate);

// ---- almacén ----
let store = { subs: {}, metrics: { sent: 0, clicks: 0, unsubscribes: 0, dead: 0, byDay: {} } };
try { store = { ...store, ...JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) }; } catch { /* primera vez */ }
const save = () => { try { fs.writeFileSync(DATA_FILE, JSON.stringify(store)); } catch (e) { console.error("save", e.message); } };
const subId = endpoint => crypto.createHash("sha256").update(endpoint).digest("hex").slice(0, 24);
const madridNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Madrid" }));
const madridDate = () => madridNow().toISOString().slice(0, 10);

function metricsSummary() {
  const subs = Object.values(store.subs);
  const count = key => subs.reduce((a, s) => (a[s[key] || "zona"] = (a[s[key] || "zona"] || 0) + 1, a), {});
  return {
    suscripciones: subs.length,
    porDeporte: count("sport"),
    porPlaya: count("beachId"),
    alertasEnviadas: store.metrics.sent,
    clics: store.metrics.clicks,
    bajas: store.metrics.unsubscribes,
    suscripcionesMuertas: store.metrics.dead,
    porDia: store.metrics.byDay,
    vapidEfimero: vapidEphemeral,
  };
}

// ---- envío ----
async function sendTo(sub, payload) {
  try {
    await webpush.sendNotification(sub.subscription, JSON.stringify(payload), { TTL: 6 * 3600 });
    store.metrics.sent++;
    const day = madridDate();
    store.metrics.byDay[day] = store.metrics.byDay[day] || { sent: 0, clicks: 0 };
    store.metrics.byDay[day].sent++;
    return true;
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) {
      delete store.subs[sub.id]; store.metrics.dead++;
    } else console.error("push", e.statusCode || e.message);
    return false;
  }
}

// ---- evaluador horario ----
async function fetchHours(beach) {
  const [w, m] = await Promise.all([
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${beach.lat}&longitude=${beach.lon}&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m&forecast_days=2&timezone=Europe%2FMadrid`).then(r => r.json()),
    fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${beach.lat}&longitude=${beach.lon}&hourly=wave_height,swell_wave_height,swell_wave_period&forecast_days=2&timezone=Europe%2FMadrid`).then(r => r.json()),
  ]);
  return (w.hourly?.time || []).map((time, i) => ({
    time, windKmh: w.hourly.wind_speed_10m?.[i], gustKmh: w.hourly.wind_gusts_10m?.[i],
    windDir: w.hourly.wind_direction_10m?.[i],
    wave: m.hourly?.wave_height?.[i], swell: m.hourly?.swell_wave_height?.[i],
    swellPeriod: m.hourly?.swell_wave_period?.[i],
  }));
}

async function evaluate(force = false) {
  const hour = madridNow().getHours();
  const inWindow = (hour >= 7 && hour <= 9) || hour === 20; // horario útil, anti-spam
  const subs = Object.values(store.subs);
  const beachIds = [...new Set(subs.flatMap(s => s.beachId ? [s.beachId] : BEACHES.map(b => b.id)))];
  const hoursByBeach = {};
  for (const id of beachIds) {
    const beach = BEACHES.find(b => b.id === id);
    if (beach) { try { hoursByBeach[id] = await fetchHours(beach); } catch (e) { console.error("open-meteo", id, e.message); } }
  }
  let sent = 0, candidates = 0;
  for (const sub of subs) {
    if (sub.lastAlertDate === madridDate()) continue; // máximo 1/día/persona
    const pool = sub.beachId ? [sub.beachId] : BEACHES.map(b => b.id);
    let best = null;
    for (const id of pool) {
      const win = hoursByBeach[id] && bestWindow(sub.sport, hoursByBeach[id]);
      if (win && (!best || win.hours > best.win.hours)) best = { beach: BEACHES.find(b => b.id === id), win };
    }
    if (!best) { sub.candidate = null; continue; }
    candidates++;
    // Doble confirmación: dos evaluaciones seguidas o ventana en <3 h.
    const key = `${best.beach.id}|${best.win.date}|${best.win.start}`;
    const startsSoon = best.win.date === madridDate() &&
      Number(best.win.start.slice(0, 2)) - hour <= 3;
    if (!force && !startsSoon && (!sub.candidate || sub.candidate.key !== key)) {
      sub.candidate = { key, seen: 1 }; continue;
    }
    if (!force && !inWindow) { sub.candidate = { key, seen: 2 }; continue; }
    const { title, body } = alertText(sub.sport, best.beach.name, best.win, sub.lang);
    const ok = await sendTo(sub, {
      title, body, id: sub.id,
      url: `https://vermar.live/playa/${best.beach.id}?utm_source=push&utm_medium=alerta&utm_campaign=${sub.sport}`,
    });
    if (ok) { sub.lastAlertDate = madridDate(); sub.candidate = null; sent++; }
  }
  save();
  return { subs: subs.length, candidates, sent, inWindow, hour };
}

// ---- HTTP ----
const json = (res, code, obj) => {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
};
const readBody = (req, maxBytes = 65536) => new Promise(resolve => {
  let raw = ""; req.on("data", c => { raw += c; if (raw.length > maxBytes) req.destroy(); });
  req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve(null); } });
});
// Freno de siembras por IP: una cada 5 min alcanza de sobra (TTL 30 min).
const seedAttempts = new Map();
const authed = req => METRICS_TOKEN &&
  (req.headers.authorization === `Bearer ${METRICS_TOKEN}` ||
   new URL(req.url, "http://x").searchParams.get("token") === METRICS_TOKEN);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const origin = req.headers.origin || "";
  if (origin === ALLOWED_ORIGIN || origin === "https://www.vermar.live" || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  }
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

  if (url.pathname === "/health") return json(res, 200, { ok: true, subs: Object.keys(store.subs).length, vapidEfimero: vapidEphemeral, beachesCache: beachCache.status() });
  if (req.method === "GET" && url.pathname === "/api/beaches") {
    try {
      const payload = await beachCache.getBeaches();
      const ageSec = Math.max(0, Math.floor((Date.now() - Date.parse(payload.fetchedAt)) / 1000));
      const ttlSec = Math.floor(payload.ttlMs / 1000);
      const maxAge = payload.stale ? 60 : Math.max(0, ttlSec - ageSec);
      res.setHeader("Cache-Control", `public, max-age=${maxAge}, s-maxage=${maxAge}, stale-while-revalidate=1800, stale-if-error=86400`);
      res.setHeader("Age", String(ageSec));
      return json(res, 200, payload);
    } catch (e) {
      // Sin dato bueno y Open-Meteo caído: 502 honesto, el frontend cae a
      // su método directo por playa y a la caché local.
      res.setHeader("Cache-Control", "no-store");
      return json(res, 502, { error: "sin datos de playas todavía", detail: e.message });
    }
  }
  if (req.method === "POST" && url.pathname === "/api/beaches/seed") {
    // Solo desde la web (Origin permitido/localhost) y con freno por IP.
    // La validación fuerte de contenido vive en beaches-cache.seed().
    const allowed = origin === ALLOWED_ORIGIN || origin === "https://www.vermar.live"
      || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    if (!allowed) return json(res, 403, { error: "origen no permitido" });
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
    const last = seedAttempts.get(ip) || 0;
    if (Date.now() - last < 5 * 60 * 1000) return json(res, 429, { error: "siembra demasiado frecuente" });
    seedAttempts.set(ip, Date.now());
    const b = await readBody(req, 1024 * 1024);
    if (!b?.beaches) return json(res, 400, { error: "sin playas" });
    const result = beachCache.seed(b.beaches, Date.parse(b.fetchedAt));
    return json(res, result.accepted ? 201 : 200, result);
  }
  if (url.pathname === "/api/vapid-public-key") return json(res, 200, { publicKey: vapidPublic });

  if (req.method === "POST" && url.pathname === "/api/subscribe") {
    const b = await readBody(req);
    if (!b?.subscription?.endpoint || !b.subscription.keys?.p256dh || !b.subscription.keys?.auth)
      return json(res, 400, { error: "suscripción incompleta" });
    if (!SPORTS.includes(b.sport)) return json(res, 400, { error: "deporte no válido" });
    if (b.beachId && !BEACHES.some(x => x.id === b.beachId)) return json(res, 400, { error: "playa no válida" });
    const id = subId(b.subscription.endpoint);
    store.subs[id] = { id, subscription: b.subscription, sport: b.sport,
      beachId: b.beachId || null, lang: ["es", "en", "de"].includes(b.lang) ? b.lang : "es",
      createdAt: store.subs[id]?.createdAt || new Date().toISOString(),
      lastAlertDate: store.subs[id]?.lastAlertDate || null, candidate: null };
    save();
    return json(res, 201, { ok: true, id });
  }
  if (req.method === "POST" && url.pathname === "/api/unsubscribe") {
    const b = await readBody(req);
    const id = b?.id || (b?.endpoint && subId(b.endpoint));
    if (id && store.subs[id]) { delete store.subs[id]; store.metrics.unsubscribes++; save(); }
    return json(res, 200, { ok: true });
  }
  if (req.method === "POST" && url.pathname === "/api/click") {
    const b = await readBody(req);
    if (b?.id && store.subs[b.id]) {
      store.metrics.clicks++;
      const day = madridDate();
      store.metrics.byDay[day] = store.metrics.byDay[day] || { sent: 0, clicks: 0 };
      store.metrics.byDay[day].clicks++;
      save();
    }
    return json(res, 200, { ok: true });
  }
  if (url.pathname === "/api/metrics") {
    if (!METRICS_TOKEN) return json(res, 503, { error: "METRICS_TOKEN sin configurar" });
    if (!authed(req)) return json(res, 401, { error: "token" });
    return json(res, 200, metricsSummary());
  }
  if (req.method === "POST" && url.pathname === "/api/evaluate") {
    if (!authed(req)) return json(res, 401, { error: "token" });
    return json(res, 200, await evaluate(url.searchParams.get("force") === "1"));
  }
  if (req.method === "POST" && url.pathname === "/api/test-push") {
    if (!authed(req)) return json(res, 401, { error: "token" });
    const b = await readBody(req);
    const targets = b?.id && store.subs[b.id] ? [store.subs[b.id]] : Object.values(store.subs);
    let sent = 0;
    for (const sub of targets)
      if (await sendTo(sub, { title: "🌊 Vermar", body: "Alerta de prueba: así se verá cuando el mar esté brutal.",
        id: sub.id, url: "https://vermar.live/?utm_source=push&utm_medium=prueba" })) sent++;
    save();
    return json(res, 200, { ok: true, sent });
  }
  return json(res, 404, { error: "no encontrado" });
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`[vermar-push] escuchando en ${PORT}`));
  // Evaluador horario. En Render Free el servicio duerme sin visitas:
  // solo evalúa despierto. Para garantía horaria, servidor central.
  setInterval(() => evaluate().catch(e => console.error("evaluate", e.message)), 3600 * 1000);
  setTimeout(() => evaluate().catch(e => console.error("evaluate", e.message)), 60 * 1000);
}
module.exports = { server, evaluate, metricsSummary, store, beachCache };
