// Evaluador de condiciones excepcionales según umbrales de ALERTAS.md.
// Entrada: series horarias Open-Meteo ya normalizadas. Salida: mejor ventana
// de >=2 h consecutivas en horario diurno que cruza el umbral del deporte,
// o null. Modelo, no medición local: el texto de la alerta dice «previsión».

const kn = kmh => (Number.isFinite(kmh) ? kmh / 1.852 : null);

// hour: { time, windKmh, gustKmh, windDir, wave, swell, swellPeriod }
function hourOk(sport, h) {
  const wind = kn(h.windKmh), gust = kn(h.gustKmh);
  switch (sport) {
    case "windsurf":
      return wind >= 18 && (gust == null || gust <= 35);
    case "kitesurf":
      return wind >= 15 && wind <= 28 && (gust == null || gust <= 1.6 * wind);
    case "surf":
      // Offshore por spot solo consta en 2 playas; de momento viento flojo.
      return h.swell >= 0.8 && h.swellPeriod >= 7 && wind < 8;
    case "sup":
      return wind < 6 && h.wave < 0.3;
    case "buceo":
      return h.wave < 0.4 && wind < 10;
    default:
      return false;
  }
}

function bestWindow(sport, hours) {
  let best = null, run = [];
  const flush = () => {
    if (run.length >= 2) {
      const avgWindKn = run.reduce((a, h) => a + (kn(h.windKmh) || 0), 0) / run.length;
      const cand = {
        date: run[0].time.slice(0, 10),
        start: run[0].time.slice(11, 16),
        end: String(Number(run[run.length - 1].time.slice(11, 13)) + 1).padStart(2, "0") + ":00",
        hours: run.length,
        avgWindKn: Math.round(avgWindKn),
        maxSwell: Math.max(...run.map(h => h.swell || 0)),
      };
      if (!best || cand.hours > best.hours ||
          (cand.hours === best.hours && cand.avgWindKn > best.avgWindKn)) best = cand;
    }
    run = [];
  };
  for (const h of hours) {
    const hh = Number(h.time.slice(11, 13));
    if (hh >= 8 && hh <= 20 && hourOk(sport, h)) run.push(h);
    else flush();
  }
  flush();
  return best;
}

const SPORT_LABEL = {
  es: { windsurf: "windsurf", kitesurf: "kitesurf", surf: "surf", sup: "SUP", buceo: "buceo" },
  en: { windsurf: "windsurfing", kitesurf: "kitesurfing", surf: "surfing", sup: "SUP", buceo: "diving" },
  de: { windsurf: "Windsurfen", kitesurf: "Kitesurfen", surf: "Surfen", sup: "SUP", buceo: "Tauchen" },
};

function alertText(sport, beachName, win, lang = "es") {
  const label = (SPORT_LABEL[lang] || SPORT_LABEL.es)[sport] || sport;
  const detail = sport === "surf"
    ? `swell ${win.maxSwell.toFixed(1)} m`
    : `${win.avgWindKn} kn`;
  const body = {
    es: `${label} en ${beachName}: ${detail} de ${win.start} a ${win.end} según previsión. Mira la playa en Vermar.`,
    en: `${label} at ${beachName}: ${detail} from ${win.start} to ${win.end} per forecast. Check the beach on Vermar.`,
    de: `${label} in ${beachName}: ${detail} von ${win.start} bis ${win.end} laut Vorhersage. Strand auf Vermar ansehen.`,
  }[lang] || "";
  return { title: "🌊 Vermar", body };
}

module.exports = { hourOk, bestWindow, alertText, kn };
