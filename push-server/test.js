// Tests del backend push: umbrales, ventana, endpoints y métricas.
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
process.env.DATA_FILE = path.join(os.tmpdir(), `vermar-push-test-${process.pid}.json`);
process.env.METRICS_TOKEN = "test-token";
const { bestWindow, hourOk, alertText } = require("./evaluator");
const { createBeachCache, openMeteoUrls, normalizeBeach, sanitizeSeedBeach } = require("./beaches-cache");
const BEACHES = require("./beaches.json");

// Open-Meteo simulado: lista por ubicación, como con coordenadas múltiples.
const fakeMarine = () => ({
  current: { time: "2026-12-17T10:45", wave_height: 0.32, wave_direction: 90, wave_period: 4,
    sea_surface_temperature: 16.6, swell_wave_height: 0.2, swell_wave_direction: 80, swell_wave_period: 5 },
  hourly: { time: ["2026-12-17T10:00", "2026-12-17T11:00"], wave_height: [0.3, 0.3] },
  daily: { time: ["2026-12-17", "2026-12-18"], wave_height_max: [0.4, 0.5] },
});
const fakeWeather = () => ({
  current: { time: "2026-12-17T10:45", temperature_2m: 14, wind_speed_10m: 8, wind_direction_10m: 270,
    wind_gusts_10m: 15, weather_code: 61, precipitation: 0.4, rain: 0.4 },
  hourly: { time: ["2026-12-17T10:00", "2026-12-17T11:00"], wind_speed_10m: [8, 9],
    wind_direction_10m: [270, 270], wind_gusts_10m: [15, 16],
    precipitation_probability: [80, 70], precipitation: [0.4, 0.2] },
  daily: { time: ["2026-12-17", "2026-12-18"], sunrise: ["2026-12-17T08:10", "2026-12-18T08:11"],
    sunset: ["2026-12-17T17:55", "2026-12-18T17:56"], temperature_2m_max: [16, 18],
    temperature_2m_min: [10, 11], wind_speed_10m_max: [12, 10], wind_gusts_10m_max: [20, 18],
    wind_direction_10m_dominant: [270, 260], weather_code: [61, 0],
    precipitation_probability_max: [80, 0] },
});
let upstreamCalls = 0, upstreamFails = false;
const realFetch = global.fetch;
global.fetch = async (url, opts) => {
  const u = String(url);
  if (!u.includes("open-meteo.com")) return realFetch(url, opts);
  upstreamCalls++;
  if (upstreamFails) return { ok: false, status: 429, json: async () => ({}) };
  const n = new URL(u).searchParams.get("latitude").split(",").length;
  const payload = Array.from({ length: n }, () => u.includes("marine") ? fakeMarine() : fakeWeather());
  return { ok: true, status: 200, json: async () => payload };
};
const { server, beachCache } = require("./server");

const H = (hh, windKn, extra = {}) => ({
  time: `2026-12-14T${String(hh).padStart(2, "0")}:00`,
  windKmh: windKn * 1.852, gustKmh: windKn * 1.852 * 1.3,
  wave: 0.2, swell: 0.2, swellPeriod: 4, ...extra,
});

// Umbrales ALERTAS.md
assert.strictEqual(hourOk("windsurf", H(12, 20)), true);
assert.strictEqual(hourOk("windsurf", H(12, 12)), false, "windsurf flojo no dispara");
assert.strictEqual(hourOk("windsurf", H(12, 20, { gustKmh: 40 * 1.852 })), false, "rachas >35 no");
assert.strictEqual(hourOk("kitesurf", H(12, 20)), true);
assert.strictEqual(hourOk("kitesurf", H(12, 32)), false);
assert.strictEqual(hourOk("surf", H(12, 4, { swell: 1.0, swellPeriod: 9 })), true);
assert.strictEqual(hourOk("surf", H(12, 15, { swell: 1.0, swellPeriod: 9 })), false, "onshore fuerte no");
assert.strictEqual(hourOk("sup", H(9, 3)), true);
assert.strictEqual(hourOk("buceo", H(9, 5)), true);
assert.strictEqual(hourOk("buceo", H(9, 5, { wave: 0.8 })), false);

// Ventana >=2 h diurna; un pico suelto no dispara
const win = bestWindow("windsurf", [H(10, 10), H(11, 20), H(12, 22), H(13, 21), H(14, 8)]);
assert.deepStrictEqual([win.start, win.end, win.hours], ["11:00", "14:00", 3]);
assert.strictEqual(bestWindow("windsurf", [H(11, 25), H(12, 5)]), null, "pico de 1 h no");
assert.strictEqual(bestWindow("windsurf", [H(3, 25), H(4, 25)]), null, "madrugada no");
assert.ok(alertText("windsurf", "La Herradura", win, "es").body.includes("según previsión"));

(async () => {
  // Caché backend: shape idéntico al que consume app.js, con sky/clima.
  const normalized = normalizeBeach(fakeMarine(), fakeWeather());
  assert.strictEqual(normalized.wave, 0.32);
  assert.strictEqual(normalized.sky.kind, "rain");
  assert.strictEqual(normalized.sky.rainProb, 80);
  assert.strictEqual(normalized.sunrise, "08:10");
  assert.strictEqual(normalized.forecast.length, 1);
  assert.strictEqual(normalized.forecast[0].sky, "clear");
  assert.throws(() => normalizeBeach({ current: {} }, fakeWeather()), /incompletos/);
  const urls = openMeteoUrls(BEACHES);
  assert.strictEqual(new URL(urls.marine).searchParams.get("latitude").split(",").length, 23);
  assert.strictEqual(new URL(urls.weather).searchParams.get("longitude").split(",").length, 23);

  // Single-flight + TTL: 20 clientes a la vez = 2 llamadas salientes;
  // dentro del TTL, cero llamadas nuevas.
  let clock = Date.parse("2026-12-17T10:00:00Z");
  const quiet = { log() {}, error() {} };
  const cache = createBeachCache({ beaches: BEACHES, ttlMs: 30 * 60 * 1000,
    retryMs: 5 * 60 * 1000, now: () => clock, logger: quiet });
  upstreamCalls = 0;
  const many = await Promise.all(Array.from({ length: 20 }, () => cache.getBeaches()));
  assert.strictEqual(upstreamCalls, 2, "single-flight: una recarga para 20 clientes");
  assert.ok(many.every(p => !p.stale && Object.keys(p.beaches).length === 23));
  await cache.getBeaches();
  assert.strictEqual(upstreamCalls, 2, "dentro del TTL no se llama a Open-Meteo");

  // Stale-while-revalidate: vencida responde stale al instante y refresca
  // en fondo; tras asentarse, vuelve fresca.
  clock += 31 * 60 * 1000;
  const stalePayload = await cache.getBeaches();
  assert.strictEqual(stalePayload.stale, true, "vencida se marca stale");
  await cache.settled();
  assert.strictEqual(upstreamCalls, 4, "refresco en fondo: 2 llamadas");
  assert.strictEqual((await cache.getBeaches()).stale, false);

  // Stale-on-error: Open-Meteo corta (429) y se sirve lo último bueno;
  // no se reintenta hasta retryMs.
  clock += 31 * 60 * 1000;
  upstreamFails = true;
  assert.strictEqual((await cache.getBeaches()).stale, true);
  await cache.settled();
  assert.strictEqual(upstreamCalls, 6, "un intento fallido");
  assert.strictEqual((await cache.getBeaches()).stale, true);
  await cache.settled();
  assert.strictEqual(upstreamCalls, 6, "sin martillar tras el fallo");
  clock += 6 * 60 * 1000;
  upstreamFails = false;
  assert.strictEqual((await cache.getBeaches()).stale, true, "responde stale mientras refresca");
  await cache.settled();
  assert.strictEqual((await cache.getBeaches()).stale, false, "se recupera solo");

  // Sin dato bueno y API caída: error propagado (frontend cae a directo).
  const coldCache = createBeachCache({ beaches: BEACHES, now: () => clock, logger: quiet });
  upstreamFails = true;
  const callsBeforeCold = upstreamCalls;
  await assert.rejects(coldCache.getBeaches(), /429/);
  await assert.rejects(coldCache.getBeaches(), /429/);
  assert.strictEqual(upstreamCalls, callsBeforeCold + 2, "en frío no se martilla la API cortada");
  upstreamFails = false;

  // Siembra de cliente: completa y plausible entra; envenenada o con dato
  // fresco, fuera. Tras sembrar, getBeaches no llama a Open-Meteo.
  const seedData = Object.fromEntries(BEACHES.map(b => [b.id, normalized]));
  const poisoned = { ...seedData, "la-herradura": { ...normalized, wave: 999 } };
  assert.strictEqual(coldCache.seed(poisoned, clock).accepted, false, "oleaje imposible fuera");
  const incoherent = { ...seedData, velilla: { ...normalized, sky: { ...normalized.sky, kind: "clear" } } };
  assert.strictEqual(coldCache.seed(incoherent, clock).accepted, false, "cielo incoherente fuera");
  assert.strictEqual(coldCache.seed(seedData, clock - 3 * 3600 * 1000).accepted, false, "siembra vieja fuera");
  assert.strictEqual(coldCache.seed(seedData, clock).accepted, true);
  const callsBeforeSeedRead = upstreamCalls;
  const seeded = await coldCache.getBeaches();
  assert.strictEqual(seeded.stale, false);
  assert.strictEqual(seeded.source, "cliente");
  assert.strictEqual(upstreamCalls, callsBeforeSeedRead, "leer sembrado no llama a Open-Meteo");
  assert.strictEqual(coldCache.seed(seedData, clock).accepted, false, "con dato fresco no se siembra");
  const xss = JSON.parse(JSON.stringify(normalized));
  xss.forecast[0].windows = { calm: { start: "<img src=x onerror=alert(1)>", end: "12:00", wind: 5 } };
  xss.extra = "<script>alert(1)</script>";
  const cleaned = sanitizeSeedBeach(xss, clock);
  assert.strictEqual(cleaned.forecast[0].windows.calm, null, "ventana con HTML fuera");
  assert.strictEqual(cleaned.extra, undefined, "campos desconocidos fuera");

  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (p, body, headers = {}) => fetch(base + p, {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body) });

  const key = await (await fetch(base + "/api/vapid-public-key")).json();
  assert.ok(key.publicKey.length > 50, "clave pública VAPID");

  // Endpoint de playas cacheadas: primera vez 2 llamadas salientes,
  // segunda sale de caché; CORS y Cache-Control públicos.
  upstreamCalls = 0;
  let rb = await fetch(base + "/api/beaches", { headers: { Origin: "https://vermar.live" } });
  assert.strictEqual(rb.status, 200);
  assert.strictEqual(rb.headers.get("access-control-allow-origin"), "https://vermar.live");
  assert.ok((rb.headers.get("cache-control") || "").includes("public"));
  assert.ok((rb.headers.get("cache-control") || "").includes("stale-while-revalidate"));
  const beachesPayload = await rb.json();
  assert.strictEqual(beachesPayload.stale, false);
  assert.ok(beachesPayload.fetchedAt);
  assert.strictEqual(Object.keys(beachesPayload.beaches).length, 23);
  assert.strictEqual(beachesPayload.beaches["la-herradura"].sky.kind, "rain");
  assert.strictEqual(upstreamCalls, 2, "primera carga: 2 llamadas para 23 playas");
  rb = await fetch(base + "/api/beaches", { headers: { Origin: "http://localhost:8000" } });
  assert.strictEqual(rb.status, 200);
  assert.strictEqual(rb.headers.get("access-control-allow-origin"), "http://localhost:8000");
  await rb.json();
  assert.strictEqual(upstreamCalls, 2, "segunda respuesta desde caché, sin Open-Meteo");
  assert.strictEqual(beachCache.status().upstreamCalls, 2);
  // Siembra por HTTP: origen ajeno fuera; con dato fresco no acepta;
  // segunda siembra seguida de la misma IP, frenada.
  let rs = await post("/api/beaches/seed", { beaches: {} }, { Origin: "https://evil.example" });
  assert.strictEqual(rs.status, 403);
  rs = await post("/api/beaches/seed",
    { fetchedAt: new Date().toISOString(), beaches: beachesPayload.beaches },
    { Origin: "https://vermar.live" });
  assert.strictEqual(rs.status, 200);
  assert.strictEqual((await rs.json()).accepted, false, "ya hay dato fresco");
  rs = await post("/api/beaches/seed", { beaches: {} }, { Origin: "https://vermar.live" });
  assert.strictEqual(rs.status, 429, "freno de siembras por IP");

  const sub = { subscription: { endpoint: "https://push.example/abc", keys: { p256dh: "x", auth: "y" } },
    sport: "windsurf", beachId: "la-herradura", lang: "es" };
  let r = await post("/api/subscribe", sub);
  assert.strictEqual(r.status, 201);
  const { id } = await r.json();
  r = await post("/api/subscribe", { ...sub, sport: "ajedrez" });
  assert.strictEqual(r.status, 400, "deporte inválido");
  r = await post("/api/subscribe", { ...sub, beachId: "no-existe" });
  assert.strictEqual(r.status, 400, "playa inválida");

  r = await fetch(base + "/api/metrics");
  assert.strictEqual(r.status, 401, "métricas protegidas");
  r = await fetch(base + "/api/metrics", { headers: { Authorization: "Bearer test-token" } });
  const m = await r.json();
  assert.strictEqual(m.suscripciones, 1);
  assert.strictEqual(m.porDeporte.windsurf, 1);
  assert.strictEqual(m.porPlaya["la-herradura"], 1);

  await post("/api/click", { id });
  await post("/api/unsubscribe", { id });
  const m2 = await (await fetch(base + "/api/metrics?token=test-token")).json();
  assert.strictEqual(m2.suscripciones, 0);
  assert.strictEqual(m2.clics, 1);
  assert.strictEqual(m2.bajas, 1);

  server.close();
  fs.rmSync(process.env.DATA_FILE, { force: true });
  console.log("vermar-push tests OK");
})().catch(e => { console.error(e); process.exit(1); });
