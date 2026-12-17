// Caché backend generalizada de playas para Vermar.
//
// El navegador pide GET /api/beaches a este servidor y no 46 llamadas
// (23 playas × marine+weather) a Open-Meteo por cliente. Una recarga del
// servidor son 2 llamadas salientes: Open-Meteo acepta múltiples
// coordenadas separadas por coma y devuelve una lista en el mismo orden
// (verificado en marine-api y en la documentación de forecast).
//
// Reglas de resiliencia:
// - TTL en memoria (30 min por defecto, alineado con la caché local web).
// - Single-flight: aunque lleguen 100 clientes con la caché vencida, hay
//   una sola recarga en curso.
// - Stale-while-revalidate: con dato vencido se responde lo último bueno
//   marcado stale y se refresca en segundo plano.
// - Stale-on-error: si Open-Meteo falla (p. ej. 429 por límite), se sigue
//   sirviendo lo último bueno marcado stale; nunca se tumba la web.
// - Tras un fallo se espera retryMs antes de reintentar, para no martillar
//   una API que ya cortó.
// - Sin ningún dato bueno todavía, el error se propaga y el frontend cae a
//   su método directo por playa + caché local, como antes de esta caché.
// - Siembra de cliente: la cuota gratuita de Open-Meteo es por IP y la IP
//   saliente de Render es compartida con otros tenants (verificado
//   2026-12-17: 429 diario también desde producción). Por eso, cuando un
//   cliente tuvo que caer a directo, puede sembrar el resultado completo
//   y validado en esta caché; los siguientes clientes leen de aquí. Solo
//   se acepta si no hay dato fresco, con rangos/tiempos plausibles y
//   campos saneados. Es dato meteorológico público de bajo riesgo; aun
//   así, un cliente malicioso podría sembrar valores plausibles pero
//   falsos durante un TTL si gana la carrera tras un cold start.
//
// El shape por playa es el mismo que consume app.js (fetchBeach), incluido
// sky/clima y forecast con ventanas. La normalización vive duplicada aquí
// porque el servicio Render vermar-push despliega solo push-server/ y no
// puede importar ../app.js; los tests de ambos lados fijan el shape.

const DEFAULT_TTL_MS = 30 * 60 * 1000;
const DEFAULT_RETRY_MS = 5 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 10000;

// --- semáforo/clima: espejo de app.js (skyFor/rainLevel/coldLevel/light) ---
function skyFor(code) {
  if (!Number.isFinite(code)) return null;
  if (code === 0 || code === 1) return "clear";
  if (code === 2 || code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "storm";
  return null;
}
function rainLevel(skyInfo) {
  if (!skyInfo) return 0;
  const info = typeof skyInfo === "string" ? { kind: skyInfo } : skyInfo;
  const kind = info.kind || skyFor(info.code);
  const precip = Number.isFinite(info.precip) ? info.precip : null;
  const prob = Number.isFinite(info.rainProb) ? info.rainProb : null;
  if (kind === "storm" || info.code === 65 || info.code === 82 || (precip != null && precip >= 2.5)) return 2;
  if (kind === "rain" || kind === "drizzle" || kind === "snow" || (precip != null && precip > 0) || (prob != null && prob >= 60)) return 1;
  return 0;
}
function coldLevel(skyInfo) {
  const air = skyInfo && typeof skyInfo === "object" ? skyInfo.air : null;
  if (!Number.isFinite(air)) return 0;
  if (air < 12) return 2;
  if (air < 16) return 1;
  return 0;
}
function light(wave, wind, skyInfo) {
  let base = "red";
  if (wave < 0.5 && wind < 20) base = "green";
  else if (wave < 1.0 && wind < 35) base = "yellow";
  const rain = rainLevel(skyInfo);
  const cold = coldLevel(skyInfo);
  if (rain === 2 || cold === 2) return "red";
  if (base === "green" && (rain === 1 || cold === 1)) {
    const info = skyInfo && typeof skyInfo === "object" ? skyInfo : {};
    const sunnyWarm = (info.kind || skyFor(info.code)) === "clear"
      && Number.isFinite(info.air) && info.air >= 22
      && !(info.precip > 0);
    if (rain === 1 && cold === 0 && sunnyWarm) return "green";
    return "yellow";
  }
  return base;
}

// --- ventanas de un día y pronóstico: espejo de app.js ---
function dayWindow(hourly, date, sunrise, sunset, mode = "calm") {
  if (!Array.isArray(hourly) || !sunrise || !sunset) return null;
  const dayStart = sunrise.slice(11, 16), dayEnd = sunset.slice(11, 16);
  let chosen = null;
  for (let i = 0; i + 2 < hourly.length; i++) {
    const pts = hourly.slice(i, i + 3), first = pts[0];
    if (!first.time || first.time.slice(0, 10) !== date) continue;
    const hh = Number(first.time.slice(11, 13));
    const start = first.time.slice(11, 16);
    const end = String(hh + 3).padStart(2, "0") + ":00";
    if (start < dayStart || end > dayEnd) continue;
    if (!pts.every(h => h.time.slice(0, 10) === date && Number.isFinite(h.wind))) continue;
    if (mode === "wavy" && !pts.every(h => Number.isFinite(h.wave))) continue;
    const wind = pts.reduce((a, h) => a + h.wind, 0) / 3;
    const wave = pts.every(h => Number.isFinite(h.wave))
      ? pts.reduce((a, h) => a + h.wave, 0) / 3 : null;
    const score = mode === "wavy" ? wave : wind;
    const better = !chosen || (mode === "calm" ? score < chosen.score : score > chosen.score);
    if (better)
      chosen = { start, end, wind, wave, score, dir: pts[1].dir,
        gust: Math.max(...pts.map(h => h.gust || 0)) || null };
  }
  if (chosen) delete chosen.score;
  return chosen;
}

function buildForecast(marineDaily, weatherDaily, todayIso, hourly) {
  const dates = weatherDaily?.time || marineDaily?.time || [];
  const today = (todayIso || dates[0] || "").slice(0, 10);
  const out = [];
  dates.forEach((date, i) => {
    if (date <= today || out.length >= 5) return;
    const wave = marineDaily?.wave_height_max?.[i];
    const wind = weatherDaily?.wind_speed_10m_max?.[i];
    if (!Number.isFinite(wave) || !Number.isFinite(wind)) return;
    const sunrise = weatherDaily?.sunrise?.[i], sunset = weatherDaily?.sunset?.[i];
    const windows = {
      calm: dayWindow(hourly, date, sunrise, sunset, "calm"),
      windy: dayWindow(hourly, date, sunrise, sunset, "windy"),
      wavy: dayWindow(hourly, date, sunrise, sunset, "wavy"),
    };
    const skyCode = weatherDaily?.weather_code?.[i];
    const rainProb = weatherDaily?.precipitation_probability_max?.[i];
    out.push({ date, wave, wind,
      sky: skyFor(skyCode), skyCode, rainProb,
      gust: weatherDaily?.wind_gusts_10m_max?.[i],
      dir: weatherDaily?.wind_direction_10m_dominant?.[i],
      tMax: weatherDaily?.temperature_2m_max?.[i],
      tMin: weatherDaily?.temperature_2m_min?.[i],
      sunrise: sunrise?.slice(11, 16), sunset: sunset?.slice(11, 16),
      windows, best: windows.calm,
      light: light(wave, wind, { code: skyCode, rainProb, air: weatherDaily?.temperature_2m_max?.[i] }) });
  });
  return out;
}

// Normaliza una playa desde las respuestas marine+weather de Open-Meteo.
// Mismo shape y misma validación que fetchBeach en app.js.
function normalizeBeach(marine, weather) {
  const waveByTime = {};
  (marine?.hourly?.time || []).forEach((time, i) => { waveByTime[time] = marine.hourly.wave_height?.[i]; });
  const hourlyAll = (weather?.hourly?.time || []).map((time, i) => ({
      time, wind: weather.hourly.wind_speed_10m?.[i],
      gust: weather.hourly.wind_gusts_10m?.[i], dir: weather.hourly.wind_direction_10m?.[i],
      wave: waveByTime[time],
      rainProb: weather.hourly.precipitation_probability?.[i],
      precip: weather.hourly.precipitation?.[i],
    })).filter(h => Number.isFinite(h.wind));
  const nowIso = weather?.current?.time || marine?.current?.time || "";
  const nextProbs = hourlyAll.filter(h => h.time >= nowIso.slice(0, 13) + ":00")
    .slice(0, 6).map(h => h.rainProb).filter(Number.isFinite);
  const skyCode = weather?.current?.weather_code;
  const precip = weather?.current?.precipitation;
  const rainProb = nextProbs.length ? Math.max(...nextProbs) : null;
  const d = {
    sky: { code: skyCode, kind: skyFor(skyCode), precip, rain: weather?.current?.rain, rainProb, air: weather?.current?.temperature_2m },
    skyCode, precip, rainProb,
    wave: marine?.current?.wave_height,
    period: marine?.current?.wave_period,
    waveDir: marine?.current?.wave_direction,
    swell: marine?.current?.swell_wave_height,
    swellPeriod: marine?.current?.swell_wave_period,
    swellDir: marine?.current?.swell_wave_direction,
    water: marine?.current?.sea_surface_temperature,
    air: weather?.current?.temperature_2m,
    wind: weather?.current?.wind_speed_10m,
    gust: weather?.current?.wind_gusts_10m,
    windDir: weather?.current?.wind_direction_10m,
    time: marine?.current?.time,
    sunrise: weather?.daily?.sunrise?.[0]?.slice(11, 16),
    sunset: weather?.daily?.sunset?.[0]?.slice(11, 16),
    hourlyWind: hourlyAll.slice(0, 48),
    forecast: buildForecast(marine?.daily, weather?.daily, marine?.current?.time, hourlyAll),
  };
  if (!Number.isFinite(d.wave) || !Number.isFinite(d.wind) || !d.time) throw new Error("datos incompletos");
  return d;
}

function openMeteoUrls(beaches) {
  const lat = beaches.map(b => b.lat).join(",");
  const lon = beaches.map(b => b.lon).join(",");
  return {
    marine: `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=wave_height,wave_direction,wave_period,sea_surface_temperature,swell_wave_height,swell_wave_direction,swell_wave_period&hourly=wave_height&daily=wave_height_max&forecast_days=6&timezone=Europe%2FMadrid`,
    weather: `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,precipitation,rain&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation_probability,precipitation&forecast_days=6&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,weather_code,precipitation_probability_max&timezone=Europe%2FMadrid`,
  };
}

async function fetchJson(url, fetchImpl, timeoutMs) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const r = await fetchImpl(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { if (timer) clearTimeout(timer); }
}

// Una recarga = 2 llamadas salientes para todas las playas.
async function fetchAllBeaches(beaches, fetchImpl, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const urls = openMeteoUrls(beaches);
  const [marineList, weatherList] = await Promise.all([
    fetchJson(urls.marine, fetchImpl, timeoutMs),
    fetchJson(urls.weather, fetchImpl, timeoutMs),
  ]);
  // Con una sola coordenada Open-Meteo devuelve objeto; con varias, lista.
  const asList = x => Array.isArray(x) ? x : [x];
  const marine = asList(marineList), weather = asList(weatherList);
  if (marine.length !== beaches.length || weather.length !== beaches.length)
    throw new Error(`Open-Meteo devolvió ${marine.length}/${weather.length} ubicaciones para ${beaches.length} playas`);
  const data = {};
  beaches.forEach((b, i) => { data[b.id] = normalizeBeach(marine[i], weather[i]); });
  return data;
}

const numIn = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;
const optNumIn = (v, min, max) => v == null || numIn(v, min, max);
const hhmm = v => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

// Valida y sanea una siembra de cliente: solo campos conocidos, rangos
// plausibles, cielo coherente con su código y hora reciente.
function sanitizeSeedBeach(d, nowMs) {
  if (!d || typeof d !== "object") return null;
  const timeMs = Date.parse(d.time);
  if (!numIn(d.wave, 0, 15) || !numIn(d.wind, 0, 200) || !Number.isFinite(timeMs)
      || Math.abs(nowMs - timeMs) > 3 * 3600 * 1000) return null;
  if (!optNumIn(d.air, -20, 50) || !optNumIn(d.water, 0, 40) || !optNumIn(d.gust, 0, 250)
      || !optNumIn(d.precip, 0, 100) || !optNumIn(d.rainProb, 0, 100)
      || !optNumIn(d.period, 0, 30) || !optNumIn(d.swell, 0, 15)) return null;
  const sky = d.sky;
  if (!sky || typeof sky !== "object" || sky.kind !== skyFor(sky.code)) return null;
  if (!optNumIn(sky.precip, 0, 100) || !optNumIn(sky.rain, 0, 100)
      || !optNumIn(sky.rainProb, 0, 100) || !optNumIn(sky.air, -20, 50)) return null;
  if (d.sunrise != null && !hhmm(d.sunrise)) return null;
  if (d.sunset != null && !hhmm(d.sunset)) return null;
  if (!Array.isArray(d.hourlyWind) || d.hourlyWind.length > 48) return null;
  if (!Array.isArray(d.forecast) || d.forecast.length > 5) return null;
  const hourlyWind = [];
  for (const h of d.hourlyWind) {
    if (!h || typeof h.time !== "string" || !numIn(h.wind, 0, 200)) return null;
    hourlyWind.push({ time: h.time, wind: h.wind,
      gust: optNumIn(h.gust, 0, 250) ? h.gust : null,
      dir: optNumIn(h.dir, 0, 360) ? h.dir : null,
      wave: optNumIn(h.wave, 0, 15) ? h.wave : null,
      rainProb: optNumIn(h.rainProb, 0, 100) ? h.rainProb : null,
      precip: optNumIn(h.precip, 0, 100) ? h.precip : null });
  }
  const sanitizeWindow = w => {
    if (!w || typeof w !== "object") return null;
    if (!hhmm(w.start) || !hhmm(w.end) || !numIn(w.wind, 0, 200)) return null;
    return { date: typeof w.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(w.date) ? w.date : null,
      start: w.start, end: w.end, wind: w.wind,
      wave: optNumIn(w.wave, 0, 15) ? w.wave : null,
      dir: optNumIn(w.dir, 0, 360) ? w.dir : null,
      gust: optNumIn(w.gust, 0, 250) ? w.gust : null };
  };
  const forecast = [];
  for (const f of d.forecast) {
    if (!f || typeof f.date !== "string" || !numIn(f.wave, 0, 15) || !numIn(f.wind, 0, 200)) return null;
    if (f.sky !== skyFor(f.skyCode)) return null;
    forecast.push({ date: f.date, wave: f.wave, wind: f.wind, sky: f.sky, skyCode: f.skyCode,
      rainProb: optNumIn(f.rainProb, 0, 100) ? f.rainProb : null,
      gust: optNumIn(f.gust, 0, 250) ? f.gust : null,
      dir: optNumIn(f.dir, 0, 360) ? f.dir : null,
      tMax: optNumIn(f.tMax, -20, 50) ? f.tMax : null,
      tMin: optNumIn(f.tMin, -20, 50) ? f.tMin : null,
      sunrise: hhmm(f.sunrise) ? f.sunrise : null,
      sunset: hhmm(f.sunset) ? f.sunset : null,
      windows: { calm: sanitizeWindow(f.windows?.calm),
        windy: sanitizeWindow(f.windows?.windy), wavy: sanitizeWindow(f.windows?.wavy) },
      best: sanitizeWindow(f.best),
      light: ["green", "yellow", "red"].includes(f.light) ? f.light : light(f.wave, f.wind, { code: f.skyCode, rainProb: f.rainProb, air: f.tMax }) });
  }
  return {
    sky: { code: sky.code, kind: sky.kind, precip: sky.precip ?? null,
      rain: sky.rain ?? null, rainProb: sky.rainProb ?? null, air: sky.air ?? null },
    skyCode: d.skyCode ?? sky.code, precip: d.precip ?? null, rainProb: d.rainProb ?? null,
    wave: d.wave, period: d.period ?? null, waveDir: optNumIn(d.waveDir, 0, 360) ? d.waveDir : null,
    swell: d.swell ?? null, swellPeriod: optNumIn(d.swellPeriod, 0, 30) ? d.swellPeriod : null,
    swellDir: optNumIn(d.swellDir, 0, 360) ? d.swellDir : null,
    water: d.water ?? null, air: d.air ?? null, wind: d.wind, gust: d.gust ?? null,
    windDir: optNumIn(d.windDir, 0, 360) ? d.windDir : null, time: d.time,
    sunrise: d.sunrise ?? null, sunset: d.sunset ?? null, hourlyWind, forecast,
  };
}

function createBeachCache({
  beaches,
  fetchImpl = fetch,
  ttlMs = DEFAULT_TTL_MS,
  retryMs = DEFAULT_RETRY_MS,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  now = () => Date.now(),
  logger = console,
} = {}) {
  let entry = null;        // { fetchedAtMs, data }
  let inflight = null;     // promesa de recarga en curso (single-flight)
  let lastErrorAtMs = null;
  let lastError = null;
  let upstreamCalls = 0;   // contador para demostrar caché en logs/tests

  const ageMs = () => entry ? now() - entry.fetchedAtMs : null;
  const isFresh = () => entry && ageMs() < ttlMs;

  function refresh() {
    if (inflight) return inflight;
    upstreamCalls += 2;
    inflight = fetchAllBeaches(beaches, fetchImpl, timeoutMs)
      .then(data => {
        entry = { fetchedAtMs: now(), data, source: "open-meteo" };
        lastError = null; lastErrorAtMs = null;
        logger.log(`[vermar-cache] recarga OK: ${Object.keys(data).length} playas, 2 llamadas a Open-Meteo`);
        return entry;
      })
      .catch(err => {
        lastError = err; lastErrorAtMs = now();
        logger.error(`[vermar-cache] recarga falló (${err.message}); ${entry ? "sirvo lo último bueno como stale" : "sin dato bueno todavía"}`);
        throw err;
      })
      .finally(() => { inflight = null; });
    return inflight;
  }

  // Devuelve { fetchedAt, stale, ttlMs, beaches }.
  // Con caché vencida responde stale al instante y refresca en fondo
  // (salvo que el último intento haya fallado hace poco).
  async function getBeaches() {
    if (isFresh()) return payload(false);
    if (entry) {
      const retryDue = lastErrorAtMs == null || now() - lastErrorAtMs >= retryMs;
      if (retryDue) refresh().catch(() => { /* stale-on-error ya logueado */ });
      return payload(true);
    }
    // En frío tras un fallo reciente no se martilla la API: error rápido
    // y el frontend cae a directo (y siembra el resultado).
    if (lastError && lastErrorAtMs != null && now() - lastErrorAtMs < retryMs) throw lastError;
    await refresh(); // primera carga: si falla, el frontend cae a directo
    return payload(false);
  }

  function payload(stale) {
    return {
      fetchedAt: new Date(entry.fetchedAtMs).toISOString(),
      stale,
      ttlMs,
      source: entry.source || "open-meteo",
      beaches: entry.data,
    };
  }

  // Siembra de un cliente que cayó a directo. Solo completa y sin dato
  // fresco; devuelve {accepted, reason?}.
  function seed(data, fetchedAtMs) {
    if (isFresh()) return { accepted: false, reason: "ya hay dato fresco" };
    if (!data || typeof data !== "object") return { accepted: false, reason: "sin datos" };
    const when = Number.isFinite(fetchedAtMs) ? fetchedAtMs : now();
    if (when < now() - 2 * 3600 * 1000 || when > now() + 5 * 60 * 1000)
      return { accepted: false, reason: "hora de siembra fuera de rango" };
    const clean = {};
    for (const b of beaches) {
      const d = sanitizeSeedBeach(data[b.id], now());
      if (!d) return { accepted: false, reason: `playa inválida: ${b.id}` };
      clean[b.id] = d;
    }
    entry = { fetchedAtMs: when, data: clean, source: "cliente" };
    lastError = null; lastErrorAtMs = null;
    logger.log(`[vermar-cache] siembra de cliente aceptada: ${beaches.length} playas`);
    return { accepted: true };
  }

  function status() {
    return {
      cached: !!entry,
      fetchedAt: entry ? new Date(entry.fetchedAtMs).toISOString() : null,
      ageMs: ageMs(),
      fresh: !!isFresh(),
      refreshing: !!inflight,
      lastError: lastError ? lastError.message : null,
      upstreamCalls,
      source: entry ? entry.source || "open-meteo" : null,
      ttlMs,
    };
  }

  // Para tests/validación: espera a que termine una recarga en fondo.
  const settled = () => inflight ? inflight.catch(() => {}) : Promise.resolve();

  return { getBeaches, refresh, seed, status, settled };
}

module.exports = {
  createBeachCache, fetchAllBeaches, normalizeBeach, sanitizeSeedBeach, openMeteoUrls,
  skyFor, rainLevel, coldLevel, light, buildForecast,
  DEFAULT_TTL_MS, DEFAULT_RETRY_MS,
};
