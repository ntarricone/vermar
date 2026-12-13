const BEACHES = [
  { id: "la-herradura", name: "La Herradura", town: "La Herradura", lat: 36.732, lon: -3.743, pilot: true },
  { id: "san-cristobal", name: "San Cristóbal", town: "Almuñécar", lat: 36.728, lon: -3.694 },
  { id: "puerta-del-mar", name: "Puerta del Mar", town: "Almuñécar", lat: 36.729, lon: -3.687 },
  { id: "salobrena", name: "Playa de Salobreña", town: "Salobreña", lat: 36.739, lon: -3.590 },
  { id: "playa-granada", name: "Playa Granada", town: "Motril", lat: 36.718, lon: -3.522 },
  { id: "burriana", name: "Burriana", town: "Nerja", lat: 36.744, lon: -3.868 },
];

const T = {
  es: {
    tagline: "¿Cómo está la playa ahora?",
    pilot: "📷 Cámaras en instalación · Piloto en La Herradura. De momento, estado del mar con datos reales, sin directo falso.",
    loading: "Mirando el mar…", camSoon: "Cámara en instalación", camPilot: "Piloto cámara",
    green: "Para bañarse", yellow: "Con cuidado", red: "Mejor no",
    wave: "Oleaje", wind: "Viento", water: "Agua", air: "Aire",
    updated: "Actualizado", demoTag: "Patrocinador demo", sponsorTitle: "Tu chiringuito aquí",
    sponsorText: "La gente mira Vermar antes de bajar a la playa. Ese es el momento de aparecer.",
    source: "Datos: Open-Meteo Marine y Weather, actualizados cada hora. El semáforo es orientativo, no sustituye la bandera del socorrista.",
    sunrise: "Amanecer", sunset: "Atardecer", share: "Compartir por WhatsApp",
    verdict: { green: "Mar tranquilo. Buen momento para bajar.", yellow: "Hay algo de mar o viento. Baño con cuidado.", red: "Mar movido. Hoy mejor paseo y chiringuito." },
    shareText: (b, s) => `🌊 ${b}: ${s}. Mira cómo está la playa ahora en Vermar`,
    error: "No pudimos mirar el mar ahora. Prueba en unos minutos.",
  },
  en: {
    tagline: "How is the beach right now?",
    pilot: "📷 Cameras being installed · Pilot in La Herradura. For now, real sea conditions, no fake live feed.",
    loading: "Checking the sea…", camSoon: "Camera coming", camPilot: "Camera pilot",
    green: "Good for a swim", yellow: "Take care", red: "Better not",
    wave: "Waves", wind: "Wind", water: "Water", air: "Air",
    updated: "Updated", demoTag: "Demo sponsor", sponsorTitle: "Your beach bar here",
    sponsorText: "People check Vermar before heading to the beach. That is the moment to show up.",
    source: "Data: Open-Meteo Marine and Weather, updated hourly. The traffic light is guidance only, it does not replace the lifeguard flag.",
    sunrise: "Sunrise", sunset: "Sunset", share: "Share on WhatsApp",
    verdict: { green: "Calm sea. Good time to go down.", yellow: "Some waves or wind. Swim with care.", red: "Rough sea. Today: a walk and the beach bar." },
    shareText: (b, s) => `🌊 ${b}: ${s}. See how the beach looks right now on Vermar`,
    error: "We could not check the sea right now. Try again in a few minutes.",
  },
  de: {
    tagline: "Wie ist der Strand gerade?",
    pilot: "📷 Kameras in Installation · Pilot in La Herradura. Vorerst echte Meeresdaten, kein falscher Livestream.",
    loading: "Wir schauen aufs Meer…", camSoon: "Kamera kommt", camPilot: "Kamera-Pilot",
    green: "Gut zum Baden", yellow: "Vorsicht", red: "Lieber nicht",
    wave: "Wellen", wind: "Wind", water: "Wasser", air: "Luft",
    updated: "Aktualisiert", demoTag: "Demo-Sponsor", sponsorTitle: "Ihre Strandbar hier",
    sponsorText: "Die Leute schauen auf Vermar, bevor sie an den Strand gehen. Genau dann müssen Sie sichtbar sein.",
    source: "Daten: Open-Meteo Marine und Weather, stündlich aktualisiert. Die Ampel ist nur eine Orientierung und ersetzt nicht die Flagge der Rettungsschwimmer.",
    sunrise: "Sonnenaufgang", sunset: "Sonnenuntergang", share: "Per WhatsApp teilen",
    verdict: { green: "Ruhiges Meer. Gute Zeit, um runterzugehen.", yellow: "Etwas Wellengang oder Wind. Vorsichtig baden.", red: "Bewegtes Meer. Heute lieber Spaziergang und Strandbar." },
    shareText: (b, s) => `🌊 ${b}: ${s}. Schau dir an, wie der Strand gerade ist, auf Vermar`,
    error: "Wir konnten das Meer gerade nicht prüfen. Bitte in ein paar Minuten erneut versuchen.",
  },
};

let lang = (typeof localStorage !== "undefined" && localStorage.getItem("vermar-lang")) || "es";
let data = {};

function light(wave, wind) {
  if (wave < 0.5 && wind < 20) return "green";
  if (wave < 1.0 && wind < 35) return "yellow";
  return "red";
}
if (typeof module !== "undefined") module.exports = { light, BEACHES };

async function fetchBeach(b) {
  const [marine, weather] = await Promise.all([
    fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${b.lat}&longitude=${b.lon}&current=wave_height,wave_period,sea_surface_temperature&timezone=Europe%2FMadrid`).then(r => r.json()),
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${b.lat}&longitude=${b.lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,weather_code&daily=sunrise,sunset&timezone=Europe%2FMadrid`).then(r => r.json()),
  ]);
  return {
    wave: marine.current.wave_height,
    period: marine.current.wave_period,
    water: marine.current.sea_surface_temperature,
    air: weather.current.temperature_2m,
    wind: weather.current.wind_speed_10m,
    time: marine.current.time,
    sunrise: weather.daily.sunrise[0].slice(11, 16),
    sunset: weather.daily.sunset[0].slice(11, 16),
  };
}

const fmt = (n, d = 1) => n == null ? "—" : n.toFixed(d).replace(".", lang === "en" ? "." : ",");

function render() {
  const t = T[lang];
  document.documentElement.lang = lang;
  for (const [id, key] of [["tagline","tagline"],["pilot","pilot"],["demoTag","demoTag"],["sponsorTitle","sponsorTitle"],["sponsorText","sponsorText"],["source","source"]])
    document.getElementById(id).textContent = t[key];
  document.querySelectorAll(".langs button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));

  const grid = document.getElementById("grid");
  if (!Object.keys(data).length) { grid.innerHTML = `<p class="loading">${t.loading}</p>`; return; }
  grid.innerHTML = BEACHES.map(b => {
    const d = data[b.id]; if (!d) return "";
    const l = light(d.wave, d.wind);
    return `<button class="card" data-id="${b.id}" aria-label="${b.name}">
      <div class="scene"><span class="cam">📷 ${b.pilot ? t.camPilot : t.camSoon}</span></div>
      <div class="body">
        <div class="row"><div><h2>${b.name}</h2><p class="town">${b.town}</p></div>
        <span class="light ${l}"><span class="dot"></span>${t[l]}</span></div>
        <div class="metrics">
          <div><b>${fmt(d.wave, 2)} m</b><span>${t.wave}</span></div>
          <div><b>${fmt(d.wind, 0)} km/h</b><span>${t.wind}</span></div>
          <div><b>${fmt(d.water)}°</b><span>${t.water}</span></div>
          <div><b>${fmt(d.air)}°</b><span>${t.air}</span></div>
        </div>
        <p class="updated">${t.updated} ${d.time.slice(11, 16)}</p>
      </div></button>`;
  }).join("");
  grid.querySelectorAll(".card").forEach(c => c.onclick = () => openDetail(c.dataset.id));
}

function openDetail(id) {
  const t = T[lang], b = BEACHES.find(x => x.id === id), d = data[id];
  const l = light(d.wave, d.wind);
  const share = encodeURIComponent(t.shareText(b.name, t[l]) + " " + location.href);
  document.getElementById("detailBody").innerHTML = `
    <div class="scene"><span class="cam">📷 ${b.pilot ? t.camPilot : t.camSoon}</span></div>
    <div class="row"><div><h2>${b.name}</h2><p class="town">${b.town} · ${t.updated} ${d.time.slice(11, 16)}</p></div>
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
    <a class="share" href="https://wa.me/?text=${share}" target="_blank" rel="noopener">${t.share}</a>`;
  document.getElementById("detail").hidden = false;
}

if (typeof document !== "undefined") {
  document.querySelectorAll(".langs button").forEach(b => b.onclick = () => {
    lang = b.dataset.lang; localStorage.setItem("vermar-lang", lang); render();
  });
  document.getElementById("close").onclick = () => document.getElementById("detail").hidden = true;
  document.getElementById("detail").addEventListener("click", e => {
    if (e.target.id === "detail") e.target.hidden = true;
  });
  render();
  Promise.all(BEACHES.map(async b => { data[b.id] = await fetchBeach(b); }))
    .then(render)
    .catch(() => { document.getElementById("grid").innerHTML = `<p class="loading">${T[lang].error}</p>`; });
}
