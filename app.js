const BEACHES = [
  { id: "el-playazo", name: "El Playazo", town: "Nerja", lat: 36.74268, lon: -3.89569 },
  { id: "la-torrecilla", name: "La Torrecilla", town: "Nerja", lat: 36.74164, lon: -3.88270 },
  { id: "calahonda-nerja", name: "Calahonda", town: "Nerja", lat: 36.74484, lon: -3.87509 },
  { id: "burriana", name: "Burriana", town: "Nerja", lat: 36.744, lon: -3.868 },
  { id: "maro", name: "Maro", town: "Nerja", lat: 36.75369, lon: -3.83432 },
  { id: "canuelo", name: "Cala del Cañuelo", town: "Nerja", lat: 36.74484, lon: -3.78994 },
  { id: "cantarrijan", name: "Cantarriján", town: "Almuñécar", lat: 36.73722, lon: -3.77583 },
  { id: "la-herradura", name: "La Herradura", town: "La Herradura", lat: 36.732, lon: -3.743, pilot: true },
  { id: "cotobro", name: "Cotobro", town: "Almuñécar", lat: 36.73327, lon: -3.71525 },
  { id: "san-cristobal", name: "San Cristóbal", town: "Almuñécar", lat: 36.728, lon: -3.694 },
  { id: "puerta-del-mar", name: "Puerta del Mar", town: "Almuñécar", lat: 36.729, lon: -3.687 },
  { id: "velilla", name: "Velilla", town: "Almuñécar", lat: 36.73861, lon: -3.66861 },
  { id: "tesorillo", name: "El Tesorillo", town: "Almuñécar", lat: 36.74355, lon: -3.66293 },
  { id: "la-guardia", name: "La Guardia", town: "Salobreña", lat: 36.74050, lon: -3.59608 },
  { id: "salobrena", name: "Playa de Salobreña", town: "Salobreña", lat: 36.739, lon: -3.590 },
  { id: "poniente-motril", name: "Poniente", town: "Motril", lat: 36.71879, lon: -3.54271 },
  { id: "playa-granada", name: "Playa Granada", town: "Motril", lat: 36.718, lon: -3.522 },
  { id: "carchuna", name: "Carchuna", town: "Motril", lat: 36.69544, lon: -3.44112 },
  { id: "calahonda-granada", name: "Calahonda", town: "Motril", lat: 36.69877, lon: -3.41596 },
  { id: "castell-de-ferro", name: "Castell de Ferro", town: "Gualchos", lat: 36.72184, lon: -3.35777 },
  { id: "la-mamola", name: "La Mamola", town: "Polopos", lat: 36.74565, lon: -3.28008 },
  { id: "melicena", name: "Melicena", town: "Sorvilán", lat: 36.75119, lon: -3.23572 },
  { id: "la-rabita", name: "La Rábita", town: "Albuñol", lat: 36.74698, lon: -3.17117 },
];

// Patrocinador específico por playa, por slug. null = hueco libre (se muestra el demo).
// Para cargar uno real: { name: "Nombre", text: { es: "...", en: "...", de: "..." },
//   url: "https://...", logo: "https://..." }  (logo opcional, text puede ser string)
const SPONSORS = Object.fromEntries(BEACHES.map(b => [b.id, null]));
const SPONSOR_WHATSAPP = "34652238918";

// Expansión por tramos de costa, de oeste a este. Solo la Costa Tropical está
// en marcha, con las 23 playas de BEACHES; el resto es «próximamente», sin
// playas ni acuerdos inventados: se abren cuando haya representante y acuerdos.
const COAST_STRETCHES = [
  { id: "cadiz", status: "proximamente",
    name: { es: "Cádiz", en: "Cádiz", de: "Cádiz" } },
  { id: "costa-del-sol-occidental", status: "proximamente",
    name: { es: "Costa del Sol occidental", en: "Western Costa del Sol", de: "Westliche Costa del Sol" } },
  { id: "costa-del-sol-oriental", status: "proximamente",
    name: { es: "Costa del Sol oriental", en: "Eastern Costa del Sol", de: "Östliche Costa del Sol" } },
  { id: "costa-tropical", status: "en-marcha",
    name: { es: "Costa Tropical", en: "Costa Tropical", de: "Costa Tropical" } },
  { id: "almeria", status: "proximamente",
    name: { es: "Almería", en: "Almería", de: "Almería" } },
  { id: "siguientes-tramos", status: "proximamente",
    name: { es: "Siguientes tramos", en: "Next stretches", de: "Nächste Abschnitte" } },
];

// Zona de afiliado por playa, por slug: "libre" u "ocupada". Todas libres
// salvo que conste un acuerdo de afiliado firmado; al firmar uno, cambiar aquí.
const AFFILIATE_ZONES = Object.fromEntries(BEACHES.map(b => [b.id, "libre"]));

// Lista de zonas para afiliados: La Herradura primero (piloto, empezamos ahí)
// y el resto en el orden de BEACHES. Todas en el tramo Costa Tropical.
function affiliateZones(beaches = BEACHES, zones = AFFILIATE_ZONES) {
  const pilot = beaches.filter(b => b.pilot);
  const rest = beaches.filter(b => !b.pilot);
  return [...pilot, ...rest].map(b => ({
    id: b.id, name: b.name, town: b.town, stretch: "costa-tropical",
    status: zones[b.id] || "libre", pilot: !!b.pilot,
  }));
}

// Directo real por playa, por slug. Vacío = sin cámara en vivo (nunca directo falso).
// Para activar una playa, descomentar su línea con la URL de embed de YouTube:
// Solo se aceptan embeds de youtube.com / youtube-nocookie.com (ver streamFor).
const STREAMS = Object.fromEntries(BEACHES.map(b => [b.id, ""]));
// STREAMS["la-herradura"] = "https://www.youtube.com/embed/VIDEO_ID?autoplay=1&mute=1&playsinline=1&rel=0";

// Devuelve la URL de embed si es un embed de YouTube válido; si no, null.
function streamFor(id, streams = STREAMS) {
  const url = streams && streams[id];
  if (!url || typeof url !== "string") return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    if (!["www.youtube.com", "youtube.com", "www.youtube-nocookie.com", "youtube-nocookie.com"].includes(u.hostname)) return null;
    if (!/^\/embed\/[\w-]+$/.test(u.pathname)) return null;
    return url;
  } catch { return null; }
}

const T = {
  es: {
    tagline: "¿Cómo está la playa ahora?",
    pilot: "📷 Cámaras en instalación · Piloto en La Herradura. De momento, estado del mar con datos reales, sin directo falso.",
    loading: "Mirando el mar…", camSoon: "Cámara en instalación", camPilot: "Piloto cámara", camLive: "🔴 En vivo",
    green: "Para bañarse", yellow: "Con cuidado", red: "Mejor no",
    wave: "Oleaje", wind: "Viento", water: "Agua", air: "Aire",
    updated: "Actualizado", demoTag: "Patrocinador demo", sponsorTitle: "Tu chiringuito aquí",
    sponsorText: "La gente mira Vermar antes de bajar a la playa. Ese es el momento de aparecer.",
    sponsorBeachTitle: b => `Tu chiringuito frente a ${b} aquí`,
    sponsorBeachText: b => `La gente mira cómo está ${b} antes de bajar. Tu negocio, justo en ese momento.`,
    sponsorCta: "Quiero patrocinar esta playa", sponsorCard: "Patrocina esta playa",
    sponsorMsg: b => `Hola, quiero patrocinar la playa ${b} en Vermar`,
    affiliateMsg: b => `Quiero ser afiliado Vermar en la zona de ${b}`,
    sponsoredBy: "Patrocinado por", sponsorVisit: "Ver negocio",
    source: "Datos: Open-Meteo Marine y Weather, actualizados cada hora. El semáforo es orientativo, no sustituye la bandera del socorrista.",
    sunrise: "Amanecer", sunset: "Atardecer", share: "Compartir por WhatsApp",
    verdict: { green: "Mar tranquilo. Buen momento para bajar.", yellow: "Hay algo de mar o viento. Baño con cuidado.", red: "Mar movido. Hoy mejor paseo y chiringuito." },
    shareText: (b, s) => `🌊 ${b}: ${s}. Mira cómo está la playa ahora en Vermar`,
    error: "No pudimos mirar el mar ahora. Prueba en unos minutos.",
    cached: "Última lectura guardada",
    sponsorLink: "Valores y patrocinio: desde 50 €/mes por playa →",
    affiliateLink: "¿Conoces tu zona? Sé afiliado Vermar: 30% de lo cobrado →",
    detailSponsor: b => `Patrocina ${b} desde 50 €/mes →`,
  },
  en: {
    tagline: "How is the beach right now?",
    pilot: "📷 Cameras being installed · Pilot in La Herradura. For now, real sea conditions, no fake live feed.",
    loading: "Checking the sea…", camSoon: "Camera coming", camPilot: "Camera pilot", camLive: "🔴 Live",
    green: "Good for a swim", yellow: "Take care", red: "Better not",
    wave: "Waves", wind: "Wind", water: "Water", air: "Air",
    updated: "Updated", demoTag: "Demo sponsor", sponsorTitle: "Your beach bar here",
    sponsorText: "People check Vermar before heading to the beach. That is the moment to show up.",
    sponsorBeachTitle: b => `Your beach bar by ${b} here`,
    sponsorBeachText: b => `People check how ${b} looks before heading down. Your business, right at that moment.`,
    sponsorCta: "I want to sponsor this beach", sponsorCard: "Sponsor this beach",
    sponsorMsg: b => `Hello, I want to sponsor ${b} beach on Vermar`,
    affiliateMsg: b => `I want to be a Vermar affiliate in the ${b} area`,
    sponsoredBy: "Sponsored by", sponsorVisit: "Visit business",
    source: "Data: Open-Meteo Marine and Weather, updated hourly. The traffic light is guidance only, it does not replace the lifeguard flag.",
    sunrise: "Sunrise", sunset: "Sunset", share: "Share on WhatsApp",
    verdict: { green: "Calm sea. Good time to go down.", yellow: "Some waves or wind. Swim with care.", red: "Rough sea. Today: a walk and the beach bar." },
    shareText: (b, s) => `🌊 ${b}: ${s}. See how the beach looks right now on Vermar`,
    error: "We could not check the sea right now. Try again in a few minutes.",
    cached: "Last saved reading",
    sponsorLink: "Values and sponsorship: from €50/month per beach →",
    affiliateLink: "Know your area? Be a Vermar affiliate: 30% of what is collected →",
    detailSponsor: b => `Sponsor ${b} from €50/month →`,
  },
  de: {
    tagline: "Wie ist der Strand gerade?",
    pilot: "📷 Kameras in Installation · Pilot in La Herradura. Vorerst echte Meeresdaten, kein falscher Livestream.",
    loading: "Wir schauen aufs Meer…", camSoon: "Kamera kommt", camPilot: "Kamera-Pilot", camLive: "🔴 Live",
    green: "Gut zum Baden", yellow: "Vorsicht", red: "Lieber nicht",
    wave: "Wellen", wind: "Wind", water: "Wasser", air: "Luft",
    updated: "Aktualisiert", demoTag: "Demo-Sponsor", sponsorTitle: "Ihre Strandbar hier",
    sponsorText: "Die Leute schauen auf Vermar, bevor sie an den Strand gehen. Genau dann müssen Sie sichtbar sein.",
    sponsorBeachTitle: b => `Ihre Strandbar bei ${b} hier`,
    sponsorBeachText: b => `Die Leute schauen, wie es in ${b} aussieht, bevor sie runtergehen. Ihr Geschäft, genau in diesem Moment.`,
    sponsorCta: "Ich möchte diesen Strand sponsern", sponsorCard: "Diesen Strand sponsern",
    sponsorMsg: b => `Hallo, ich möchte den Strand ${b} auf Vermar sponsern`,
    affiliateMsg: b => `Ich möchte Vermar-Partner in der Zone ${b} werden`,
    sponsoredBy: "Gesponsert von", sponsorVisit: "Geschäft ansehen",
    source: "Daten: Open-Meteo Marine und Weather, stündlich aktualisiert. Die Ampel ist nur eine Orientierung und ersetzt nicht die Flagge der Rettungsschwimmer.",
    sunrise: "Sonnenaufgang", sunset: "Sonnenuntergang", share: "Per WhatsApp teilen",
    verdict: { green: "Ruhiges Meer. Gute Zeit, um runterzugehen.", yellow: "Etwas Wellengang oder Wind. Vorsichtig baden.", red: "Bewegtes Meer. Heute lieber Spaziergang und Strandbar." },
    shareText: (b, s) => `🌊 ${b}: ${s}. Schau dir an, wie der Strand gerade ist, auf Vermar`,
    error: "Wir konnten das Meer gerade nicht prüfen. Bitte in ein paar Minuten erneut versuchen.",
    cached: "Letzte gespeicherte Messung",
    sponsorLink: "Werte und Sponsoring: ab 50 €/Monat pro Strand →",
    affiliateLink: "Kennen Sie Ihre Zone? Vermar-Partner werden: 30 % vom Eingezogenen →",
    detailSponsor: b => `${b} sponsern ab 50 €/Monat →`,
  },
};

let lang = (typeof localStorage !== "undefined" && localStorage.getItem("vermar-lang")) || "es";
let data = {};
const staleIds = new Set(); // playas que se ven desde caché, aún sin refrescar
const CACHE_KEY = "vermar-cache-v1";

function light(wave, wind) {
  if (wave < 0.5 && wind < 20) return "green";
  if (wave < 1.0 && wind < 35) return "yellow";
  return "red";
}

const sponsorFor = (id, sponsors = SPONSORS) => sponsors[id] || null;

function sponsorWhatsAppUrl(beach, langCode = lang) {
  const t = T[langCode] || T.es;
  return `https://wa.me/${SPONSOR_WHATSAPP}?text=${encodeURIComponent(t.sponsorMsg(beach.name))}`;
}

function affiliateWhatsAppUrl(beach, langCode = lang) {
  const t = T[langCode] || T.es;
  return `https://wa.me/${SPONSOR_WHATSAPP}?text=${encodeURIComponent(t.affiliateMsg(beach.name))}`;
}

function sponsorTextFor(sponsor, langCode = lang) {
  if (!sponsor || !sponsor.text) return "";
  if (typeof sponsor.text === "string") return sponsor.text;
  return sponsor.text[langCode] || sponsor.text.es || sponsor.text.en || "";
}

const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const sleep = ms => new Promise(r => setTimeout(r, ms));

// GET JSON con timeout y reintentos con backoff exponencial + jitter.
// Open-Meteo a veces corta o tarda; un solo intento dejaba la pantalla en error.
async function fetchJson(url, opts = {}) {
  const fetchImpl = opts.fetchImpl || fetch;
  const sleepImpl = opts.sleepImpl || sleep;
  const retries = opts.retries ?? 3;
  const baseDelay = opts.baseDelay ?? 600;
  const timeout = opts.timeout ?? 8000;
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), timeout) : null;
      try {
        const r = await fetchImpl(url, ctrl ? { signal: ctrl.signal } : undefined);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return await r.json();
      } finally { if (timer) clearTimeout(timer); }
    } catch (e) {
      lastErr = e;
      if (attempt < retries) await sleepImpl(baseDelay * 2 ** attempt + Math.random() * 250);
    }
  }
  throw lastErr;
}

async function fetchBeach(b, opts = {}) {
  const [marine, weather] = await Promise.all([
    fetchJson(`https://marine-api.open-meteo.com/v1/marine?latitude=${b.lat}&longitude=${b.lon}&current=wave_height,wave_period,sea_surface_temperature&timezone=Europe%2FMadrid`, opts),
    fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${b.lat}&longitude=${b.lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code&daily=sunrise,sunset&timezone=Europe%2FMadrid`, opts),
  ]);
  const d = {
    wave: marine?.current?.wave_height,
    period: marine?.current?.wave_period,
    water: marine?.current?.sea_surface_temperature,
    air: weather?.current?.temperature_2m,
    wind: weather?.current?.wind_speed_10m,
    time: marine?.current?.time,
    sunrise: weather?.daily?.sunrise?.[0]?.slice(11, 16),
    sunset: weather?.daily?.sunset?.[0]?.slice(11, 16),
  };
  // Sin oleaje/viento/hora no hay semáforo fiable: se trata como fallo y manda la caché.
  if (!Number.isFinite(d.wave) || !Number.isFinite(d.wind) || !d.time) throw new Error("datos incompletos");
  return d;
}

// Caché de la última lectura buena, con su hora, para pintar el semáforo sin red.
function loadCache(storage) {
  try {
    const raw = storage && storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.data) return null;
    const clean = {};
    for (const b of BEACHES) {
      const d = parsed.data[b.id];
      if (d && Number.isFinite(d.wave) && Number.isFinite(d.wind) && d.time) clean[b.id] = d;
    }
    return Object.keys(clean).length ? { savedAt: parsed.savedAt || null, data: clean } : null;
  } catch { return null; }
}

function saveCache(storage, beachData) {
  try {
    if (storage) storage.setItem(CACHE_KEY, JSON.stringify({ savedAt: new Date().toISOString(), data: beachData }));
  } catch { /* almacenamiento lleno o bloqueado: la web sigue sin caché */ }
}

if (typeof module !== "undefined") module.exports = { light, BEACHES, SPONSORS, STREAMS, streamFor, SPONSOR_WHATSAPP, COAST_STRETCHES, AFFILIATE_ZONES, affiliateZones, sponsorFor, sponsorWhatsAppUrl, affiliateWhatsAppUrl, sponsorTextFor, T, fetchJson, fetchBeach, loadCache, saveCache, CACHE_KEY };

const fmt = (n, d = 1) => n == null ? "—" : n.toFixed(d).replace(".", lang === "en" ? "." : ",");

function render() {
  const t = T[lang];
  document.documentElement.lang = lang;
  for (const [id, key] of [["tagline","tagline"],["pilot","pilot"],["demoTag","demoTag"],["sponsorTitle","sponsorTitle"],["sponsorText","sponsorText"],["source","source"],["sponsorLink","sponsorLink"],["affiliateLink","affiliateLink"]])
    document.getElementById(id).textContent = t[key];
  document.querySelectorAll(".langs button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));

  const grid = document.getElementById("grid");
  if (!Object.keys(data).length) { grid.innerHTML = `<p class="loading">${t.loading}</p>`; return; }
  grid.innerHTML = BEACHES.map(b => {
    const d = data[b.id]; if (!d) return "";
    const l = light(d.wave, d.wind);
    return `<button class="card" data-id="${b.id}" aria-label="${b.name}">
      <div class="scene"><span class="cam${streamFor(b.id) ? " live" : ""}">${streamFor(b.id) ? t.camLive : `📷 ${b.pilot ? t.camPilot : t.camSoon}`}</span></div>
      <div class="body">
        <div class="row"><div><h2>${b.name}</h2><p class="town">${b.town}</p></div>
        <span class="light ${l}"><span class="dot"></span>${t[l]}</span></div>
        <div class="metrics">
          <div><b>${fmt(d.wave, 2)} m</b><span>${t.wave}</span></div>
          <div><b>${fmt(d.wind, 0)} km/h</b><span>${t.wind}</span></div>
          <div><b>${fmt(d.water)}°</b><span>${t.water}</span></div>
          <div><b>${fmt(d.air)}°</b><span>${t.air}</span></div>
        </div>
        <p class="updated">${staleIds.has(b.id) ? `${t.cached} · ` : ""}${t.updated} ${d.time.slice(11, 16)}</p>
        ${sponsorFor(b.id)
          ? `<p class="sponsor-slot real">${t.sponsoredBy} ${esc(sponsorFor(b.id).name)}</p>`
          : `<p class="sponsor-slot">${t.sponsorCard}</p>`}
      </div></button>`;
  }).join("");
  grid.querySelectorAll(".card").forEach(c => c.onclick = () => openDetail(c.dataset.id));
}

function openDetail(id) {
  const t = T[lang], b = BEACHES.find(x => x.id === id), d = data[id];
  if (!b || !d) return;
  // URL estable por playa (la que publica playas.json): /#playa-<slug>
  if (location.hash !== `#playa-${id}`) history.replaceState(null, "", `#playa-${id}`);
  const l = light(d.wave, d.wind);
  const share = encodeURIComponent(t.shareText(b.name, t[l]) + " " + location.href);
  const sponsor = sponsorFor(b.id);
  const sponsorBlock = sponsor ? `
    <section class="beach-sponsor real">
      <span class="demo real">${t.sponsoredBy}</span>
      ${sponsor.logo ? `<img class="sponsor-logo" src="${esc(sponsor.logo)}" alt="${esc(sponsor.name)}">` : ""}
      <strong>${esc(sponsor.name)}</strong>
      ${sponsorTextFor(sponsor) ? `<p>${esc(sponsorTextFor(sponsor))}</p>` : ""}
      ${sponsor.url ? `<a class="sponsor-cta" href="${esc(sponsor.url)}" target="_blank" rel="noopener">${t.sponsorVisit}</a>` : ""}
    </section>` : `
    <section class="beach-sponsor">
      <span class="demo">${t.demoTag}</span>
      <strong>${t.sponsorBeachTitle(b.name)}</strong>
      <p>${t.sponsorBeachText(b.name)}</p>
      <a class="sponsor-cta" href="${sponsorWhatsAppUrl(b)}" target="_blank" rel="noopener">${t.sponsorCta}</a>
    </section>`;
  const stream = streamFor(b.id);
  const player = stream ? `
    <div class="player"><span class="cam live">${t.camLive}</span>
      <iframe src="${esc(stream)}" title="${esc(b.name)} — Vermar" loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>` : `
    <div class="scene"><span class="cam">📷 ${b.pilot ? t.camPilot : t.camSoon}</span></div>`;
  document.getElementById("detailBody").innerHTML = `
    ${player}
    <div class="row"><div><h2>${b.name}</h2><p class="town">${b.town} · ${staleIds.has(b.id) ? `${t.cached} · ` : ""}${t.updated} ${d.time.slice(11, 16)}</p></div>
    <span class="light ${l}"><span class="dot"></span>${t[l]}</span></div>
    <p class="verdict">${t.verdict[l]}</p>
    <div class="bigmetrics">
      <div><b>${fmt(d.wave, 2)} m</b><span>${t.wave}</span></div>
      <div><b>${fmt(d.wind, 0)} km/h</b><span>${t.wind}</span></div>
      <div><b>${fmt(d.water)}°C</b><span>${t.water}</span></div>
      <div><b>${fmt(d.air)}°C</b><span>${t.air}</span></div>
      <div><b>${d.sunrise}</b><span>🌅 ${t.sunrise}</span></div>
      <div><b>${d.sunset}</b><span>🌇 ${t.sunset}</span></div>
    </div>
    ${sponsorBlock}
    <a class="share" href="https://wa.me/?text=${share}" target="_blank" rel="noopener">${t.share}</a>
    <a class="detail-sponsor" href="patrocinio.html">${t.detailSponsor(b.name)}</a>`;
  document.getElementById("detail").hidden = false;
}

if (typeof document !== "undefined") {
  document.querySelectorAll(".langs button").forEach(b => b.onclick = () => {
    lang = b.dataset.lang; localStorage.setItem("vermar-lang", lang); render();
  });
  document.getElementById("close").onclick = () => {
    document.getElementById("detail").hidden = true;
    history.replaceState(null, "", location.pathname);
  };
  // Enlace profundo /#playa-<slug>: abrir el detalle en cuanto haya datos de esa playa.
  const hashBeach = () => {
    const m = location.hash.match(/^#playa-(.+)$/);
    if (m && data[m[1]]) openDetail(m[1]);
  };
  document.getElementById("detail").addEventListener("click", e => {
    if (e.target.id === "detail") e.target.hidden = true;
  });
  // 1) Pintar ya con la última lectura buena si existe: semáforo visible sin esperar a la red.
  const cached = loadCache(localStorage);
  if (cached) { data = cached.data; for (const id of Object.keys(data)) staleIds.add(id); }
  render();
  hashBeach();
  // 2) Refrescar playa a playa: un fallo no tumba al resto ni borra la caché de esa playa.
  let fresh = 0;
  Promise.all(BEACHES.map(async b => {
    try {
      data[b.id] = await fetchBeach(b);
      staleIds.delete(b.id);
      fresh++;
      saveCache(localStorage, data);
      render();
    } catch { /* se queda la lectura en caché de esta playa, si la había */ }
  })).then(() => {
    if (fresh > 0) { render(); hashBeach(); }
    else if (!Object.keys(data).length)
      document.getElementById("grid").innerHTML = `<p class="loading">${T[lang].error}</p>`;
    // Si todo falló pero hay caché, el semáforo en caché se queda con su hora y etiqueta.
  });
}
