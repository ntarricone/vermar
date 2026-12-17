const assert = require("assert");
const fs = require("fs");
const { light, skyFor, rainLevel, coldLevel, knots, compass, BEACHES, BEACH_INFO, infoFor, NAUTICAL, nauticalFor, bestToday, windTrend, bestWindWindow, wetsuitFor, buildForecast, calmWindow, dayWindow, sportWindowMode, filterBeaches, SPONSORS, SPONSOR_TIERS, SPONSOR_TIERS_NORMAL, sponsorsFor, ZONES, ZONE_SPONSORS, zonePackPrice, zoneForBeach, zoneSponsorForBeach, STREAMS, streamFor, CAMERAS, camerasFor, cameraAt, streamForCamera, principalForCamera, youtubeThumb, SPONSOR_WHATSAPP, COAST_STRETCHES, AFFILIATE_ZONES, affiliateZones, sponsorFor, sponsorWhatsAppUrl, affiliateWhatsAppUrl, recordSearchMiss, ALERT_SPORTS, PUSH_API, urlBase64ToUint8Array, loadAlertPref, saveAlertPref, shouldShowAlertPopup, alertPopupForced, sponsorTextFor, T, fetchJson, fetchBeach, fetchCachedBeaches, seedBackendCache, backendCacheFresh, validBeachData, loadCache, saveCache, cacheFresh, beachPath, beachRouteSlug, beachIdFromPath, beachIdFromHash } = require("./app.js");
assert.strictEqual(light(0.2, 8), "green");
assert.strictEqual(light(0.7, 10), "yellow");
assert.strictEqual(light(0.2, 28), "yellow");
assert.strictEqual(light(1.4, 10), "red");
assert.strictEqual(light(0.2, 50), "red");
// Cielo/lluvia/frío/sol en el semáforo.
assert.strictEqual(skyFor(0), "clear"); assert.strictEqual(skyFor(3), "cloudy");
assert.strictEqual(skyFor(45), "fog"); assert.strictEqual(skyFor(53), "drizzle");
assert.strictEqual(skyFor(61), "rain"); assert.strictEqual(skyFor(95), "storm");
assert.strictEqual(skyFor(71), "snow"); assert.strictEqual(skyFor(null), null);
assert.strictEqual(light(0.2, 8, { kind: "rain", code: 61, air: 20 }), "yellow", "lluvia degrada verde");
assert.strictEqual(light(0.2, 8, { kind: "drizzle", code: 53, air: 20 }), "yellow");
assert.strictEqual(light(0.2, 8, { kind: "storm", code: 95, air: 20 }), "red", "tormenta rojo");
assert.strictEqual(light(0.2, 8, { kind: "rain", code: 65, air: 20 }), "red", "lluvia fuerte rojo");
assert.strictEqual(light(0.2, 8, { kind: "cloudy", precip: 3, air: 20 }), "red", "precipitación fuerte rojo");
assert.strictEqual(light(0.2, 8, { kind: "cloudy", rainProb: 80, air: 20 }), "yellow", "probabilidad alta máximo amarillo");
assert.strictEqual(light(0.2, 8, { kind: "cloudy", rainProb: 40, air: 20 }), "green");
assert.strictEqual(light(0.2, 8, null), "green", "sin cielo, comportamiento actual");
assert.strictEqual(light(0.2, 8, { kind: "clear", air: 14 }), "yellow", "frío <16 máximo amarillo");
assert.strictEqual(light(0.2, 8, { kind: "clear", air: 10 }), "red", "frío serio <12 rojo");
assert.strictEqual(light(0.2, 8, { kind: "clear", air: 18 }), "green");
assert.strictEqual(light(0.2, 8, { kind: "clear", air: 25, rainProb: 80 }), "green", "sol cálido compensa probabilidad");
assert.strictEqual(light(0.2, 8, { kind: "clear", air: 25, precip: 0.4 }), "yellow", "sol no tapa lluvia real");
assert.strictEqual(light(1.4, 8, { kind: "clear", air: 28 }), "red", "sol no tapa mar peligroso");
assert.strictEqual(light(0.2, 8, { kind: "storm", air: 28 }), "red", "sol/calor no tapa tormenta");
assert.strictEqual(coldLevel({ air: 15.9 }), 1); assert.strictEqual(coldLevel({}), 0);
assert.strictEqual(rainLevel({ rainProb: 60 }), 1); assert.strictEqual(rainLevel(null), 0);
assert.strictEqual(BEACHES.length, 23);
assert.strictEqual(new Set(BEACHES.map(b=>b.id)).size, BEACHES.length, "ids únicos");
for (const b of BEACHES) assert.ok(b.lat>36.6 && b.lat<36.8 && b.lon>-4 && b.lon<-3.1, "coords Costa Tropical "+b.id);
const html = fs.readFileSync("index.html", "utf8") + fs.readFileSync("app.js", "utf8");
assert.ok(!html.includes("jfKfPfyJRdk"), "no lo-fi fake live");
assert.ok(html.includes("La Herradura ya emite en vivo"));
assert.ok(html.includes("og:image"));
assert.ok(!html.includes("sin directo falso"));
assert.ok(html.includes("gnpt-solutions.onrender.com"));
assert.ok(html.includes("wa.me"));
const pat = fs.readFileSync("patrocinio.html", "utf8");
// Venta clara: hoy 0 €; principal 50 lanzamiento (normal 90), upsells opcionales 30/+20/zona 40.
for (const txt of ["Tu negocio bajo la cámara de tu playa", "Oferta de lanzamiento", "<s>90</s> 50", "Primer mes gratis",
  "sin permanencia", "Hoy pagas 0 €", "Opcional: también puedes sumar", "Segundo espacio en tu playa", "30 €/mes lanzamiento · normal 50 €",
  "Exclusividad total", "+20 €/mes lanzamiento · total 70 € · normal 130 €", "40 €/playa lanzamiento · normal 72 €",
  "Your business below your beach camera", "Launch offer", "First month free", "Optional: you can also add",
  "Ihr Geschäft unter der Kamera Ihres Strandes", "Einführungsangebot", "Erster Monat gratis", "Optional: Sie können auch hinzufügen",
  "Sin logo sobre la cámara", "botón de reservas por WhatsApp", "Así te ven"])
  assert.ok(pat.includes(txt), "patrocinio incluye " + txt);
for (const txt of ["Pack zona", "zonePacks", "afiliados.html", '"250"', '"500"', "desde 50", "Elige tu nivel"])
  assert.ok(!pat.includes(txt), "patrocinio público sin " + txt);
assert.ok(!pat.includes("QR"), "sin QR en patrocinio");
assert.ok(pat.includes("34652238918"), "CTA WhatsApp");
assert.ok(pat.includes("Directo real, nunca falso"));
assert.ok(!pat.includes("Nuestros valores"), "sin sección de valores duplicada");
// P0 usuario: home/detalle sin B2B ni precios; solo enlace discreto en el pie.
const indexOnly = fs.readFileSync("index.html", "utf8");
for (const txt of ["desde 50", "Tu chiringuito aquí", "Sé afiliado", 'class="sponsor"'])
  assert.ok(!indexOnly.includes(txt), "home sin B2B " + txt);
assert.ok(indexOnly.includes('href="patrocinio.html">Para negocios'), "enlace negocios discreto en pie");
assert.ok(!html.includes("detailSponsor(b.name)"), "detalle sin CTA patrocina");
// «Anúnciate aquí» sutil en home y detalle, sin precios, con playa al llegar.
assert.strictEqual(T.es.advertiseHere, "Anúnciate aquí");
assert.strictEqual(T.en.advertiseHere, "Advertise here");
assert.strictEqual(T.de.advertiseHere, "Hier werben");
assert.ok(indexOnly.includes('id="advertiseLink"'), "anúnciate en home");
assert.ok(html.includes('patrocinio.html?playa=${encodeURIComponent(b.id)}'), "anúnciate detalle con playa");
assert.ok(!/advertiseHere[^\n]*€/.test(html), "anúnciate sin precio");
assert.ok(/\.advertise-here\{[^}]*background:#fff8e6[^}]*border:1\.5px dashed #e8c96a/.test(fs.readFileSync("styles.css","utf8")), "anúnciate cajita amarillita punteada");
assert.ok(pat.includes('get("playa")'), "patrocinio recibe la playa");
assert.ok(html.indexOf("${player}") < html.indexOf('class="verdict"') &&
  html.indexOf('class="verdict"') < html.indexOf("${banner}"), "detalle cámara→veredicto→principal");


// Patrocinio por playa: dos huecos por slug (principal/secundario), sin
// negocios inventados en producción (ambos null en todas las playas).
assert.deepStrictEqual(SPONSOR_TIERS, { principal: 50, secundario: 30, exclusivo: 70 });
assert.deepStrictEqual(SPONSOR_TIERS_NORMAL, { principal: 90, secundario: 50, exclusivo: 130 });
assert.strictEqual(SPONSOR_TIERS.exclusivo - SPONSOR_TIERS.principal, 20, "exclusividad lanzamiento +20");
assert.ok(SPONSOR_TIERS_NORMAL.exclusivo < SPONSOR_TIERS_NORMAL.principal + SPONSOR_TIERS_NORMAL.secundario, "exclusivo normal con descuento");
assert.deepStrictEqual(Object.keys(SPONSORS).sort(), BEACHES.map(b => b.id).sort());
assert.ok(Object.values(SPONSORS).every(s => s.principal === null && s.secundario === null), "sin patrocinadores inventados");
assert.strictEqual(SPONSOR_WHATSAPP, "34652238918");
// Zonas de venta: 6 zonas cubren las 23 playas una sola vez; pack −20%.
// Almuñécar y La Herradura son zonas distintas.
assert.strictEqual(ZONES.length, 6);
assert.deepStrictEqual(ZONES.flatMap(z => z.beaches).sort(), BEACHES.map(b => b.id).sort(), "zonas cubren 23 playas");
assert.deepStrictEqual(ZONES.map(z => zonePackPrice(z)), [240, 40, 240, 80, 160, 160], "zona lanzamiento 40/playa");
assert.strictEqual(zoneForBeach("la-herradura").id, "la-herradura");
assert.strictEqual(zoneForBeach("san-cristobal").id, "almunecar");
assert.ok(Object.values(ZONE_SPONSORS).every(v => v === null), "sin patrocinador de zona inventado");
assert.strictEqual(zoneSponsorForBeach("la-herradura"), null);
for (const b of BEACHES) {
  assert.strictEqual(sponsorFor(b.id), null);
  const url = sponsorWhatsAppUrl(b, "es");
  assert.ok(url.startsWith("https://wa.me/34652238918?text="), url);
  assert.strictEqual(decodeURIComponent(url.split("?text=")[1]),
    `Hola, quiero patrocinar la playa ${b.name} en Vermar`);
}
// Textos demo específicos por playa en los tres idiomas.
assert.strictEqual(T.es.sponsorBeachTitle("La Herradura"), "Tu chiringuito frente a La Herradura aquí");
assert.ok(T.en.sponsorBeachTitle("Burriana").includes("Burriana"));
assert.ok(T.de.sponsorBeachTitle("Burriana").includes("Burriana"));
assert.strictEqual(T.es.demoTag, "Para negocios");
assert.ok(!/patrocinador|sponsor/i.test([T.es.sponsorPrincipal,T.es.sponsorSecondary,T.es.sponsorZone("Nerja"),T.en.sponsorPrincipal,T.de.sponsorPrincipal].join(" ")), "sin etiqueta patrocinador para el usuario");
assert.strictEqual(T.es.sponsorPrincipal, "En esta playa");
assert.strictEqual(T.es.sponsorCard, "Tu negocio aquí");
assert.ok(html.includes("sponsor-slot") && !html.includes("beach-sponsor"), "sin tarjeta demo de patrocinador en producción");
// Carga de patrocinador real: nombre/texto/enlace/logo, texto por idioma con fallback.
const real = { name: "Ejemplo", text: { es: "Hola", de: "Hallo" }, url: "https://example.com", logo: "https://example.com/logo.png" };
assert.strictEqual(sponsorFor("la-herradura", { "la-herradura": real }), real);
// Dos huecos: principal + secundario de otra categoría; exclusivo ocupa ambos.
const dos = { "la-herradura": { principal: real, secundario: { name: "Escuela", category: "SUP" } } };
assert.strictEqual(sponsorsFor("la-herradura", dos).principal, real);
assert.strictEqual(sponsorsFor("la-herradura", dos).secundario.name, "Escuela");
assert.strictEqual(sponsorsFor("la-herradura", dos).exclusivo, false);
const excl = sponsorsFor("la-herradura", { "la-herradura": { principal: { ...real, exclusivo: true }, secundario: { name: "Otro" } } });
assert.strictEqual(excl.exclusivo, true);
assert.strictEqual(excl.secundario.name, "Ejemplo", "exclusivo bloquea al secundario ajeno");
assert.deepStrictEqual(sponsorsFor("la-herradura"), { principal: null, secundario: null, exclusivo: false });
assert.ok(html.includes("sponsor-secondary") && html.includes("detail-has-secondary"), "estructura secundario/lateral");
assert.strictEqual(sponsorTextFor(real, "de"), "Hallo");
assert.strictEqual(sponsorTextFor(real, "en"), "Hola");
assert.strictEqual(sponsorTextFor({ text: "Plano" }, "de"), "Plano");

// IA-friendly: playas.json y llms.txt generados desde BEACHES (node generate-ai.js).
const playas = JSON.parse(fs.readFileSync("playas.json", "utf8"));
assert.strictEqual(playas.playas.length, BEACHES.length);
for (const [i, b] of BEACHES.entries()) {
  const p = playas.playas[i];
  assert.strictEqual(p.slug, b.id);
  assert.strictEqual(p.nombre, b.name);
  assert.strictEqual(p.municipio, b.town);
  assert.deepStrictEqual(p.coordenadas, { latitud: b.lat, longitud: b.lon });
  assert.strictEqual(p.url, `https://vermar.live/playa/${b.id}`);
  assert.strictEqual(p.camara.enVivo, b.id === "la-herradura",
    "solo La Herradura en vivo, ninguna inventada");
  assert.strictEqual(p.patrocinio.precioEurMesTemporada, 50);
  assert.strictEqual(p.patrocinio.precioNormalEurMesTemporada, 90);
  assert.strictEqual(p.patrocinio.disponible, true);
}
assert.ok(playas.camaras.includes("Cámaras en vivo en: La Herradura"));
assert.strictEqual(playas.patrocinio.precioEurMesTemporada, 50);
assert.strictEqual(playas.patrocinio.precioNormalEurMesTemporada, 90);
assert.strictEqual(playas.patrocinio.segundoEspacioEurMesTemporada, 30);
assert.strictEqual(playas.patrocinio.segundoEspacioNormalEurMesTemporada, 50);
assert.strictEqual(playas.patrocinio.exclusividadTotalEurMesTemporada, 70);
assert.strictEqual(playas.patrocinio.zonaEurPorPlayaMesTemporada, 40);
assert.strictEqual(playas.patrocinio.zonaNormalEurPorPlayaMesTemporada, 72);
assert.strictEqual(playas.patrocinio.zonaDescuentoPorPlayaPorcentaje, 20);
assert.strictEqual(playas.patrocinio.exclusividadTotalExtraEurMesTemporada, 20);
assert.strictEqual(playas.patrocinio.primerMesGratis, true);
for (const p of playas.playas) {
  assert.strictEqual(p.patrocinio.exclusividadTotalExtraEurMesTemporada, 20);
  assert.strictEqual(p.patrocinio.primerMesGratis, true);
}
const llms = fs.readFileSync("llms.txt", "utf8");
assert.ok(llms.startsWith("# Vermar"));
assert.ok(llms.includes("Cámaras en vivo en: La Herradura"));
assert.ok(llms.includes("https://vermar.live/playas.json"));
for (const txt of ["lanzamiento 50 €/mes", "en vez de 90 €", "primer mes", "segundo espacio 30 €/mes lanzamiento (normal 50 €)", "+20 €/mes lanzamiento, total 70 € (normal 130 €)", "40 € por playa lanzamiento (normal 72 €)", "50 €/mes cobrado genera 15 €/mes", "sin logo sobre la cámara"])
  assert.ok(llms.includes(txt), "llms incluye " + txt);
for (const b of BEACHES) assert.ok(llms.includes(`/playa/${b.id}`), "llms enlaza " + b.id);
const afiliados = fs.readFileSync("afiliados.html", "utf8");
for (const txt of ["50 € cobrados → 15 €/mes para ti", "30 % de lo efectivamente cobrado", "cinco negocios de 50 € = 75 €/mes"])
  assert.ok(afiliados.includes(txt), "afiliados comisión sobre cobrado " + txt);
const gestion = fs.readFileSync("gestion.html", "utf8");
for (const txt of ["price:50,normal:90", "price:30,normal:50", "price:70,normal:130", "40&nbsp;€/playa lanzamiento"])
  assert.ok(gestion.includes(txt), "gestión escalera " + txt);
const robots = fs.readFileSync("robots.txt", "utf8");
for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot"])
  assert.ok(robots.includes(`User-agent: ${bot}`), "robots permite " + bot);
assert.ok(!/^Disallow: \/$/m.test(robots), "robots no bloquea la raíz");
assert.ok(robots.includes("Sitemap: https://vermar.live/sitemap.xml"));
// schema.org válido y meta descripción en index y patrocinio.
for (const file of ["index.html", "patrocinio.html"]) {
  const page = fs.readFileSync(file, "utf8");
  assert.ok(/<meta name="description" content="[^"]{50,}"/.test(page), "meta descripción " + file);
  const blocks = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length >= 1, "JSON-LD en " + file);
  for (const [, json] of blocks) assert.strictEqual(JSON.parse(json)["@context"], "https://schema.org");
}
const indexHtml = fs.readFileSync("index.html", "utf8");
const itemList = [...indexHtml.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map(([, j]) => JSON.parse(j)).find(x => x["@type"] === "ItemList");
assert.strictEqual(itemList.numberOfItems, BEACHES.length);
assert.strictEqual(itemList.itemListElement[7].item.name, "La Herradura");
assert.ok(fs.readFileSync("app.js", "utf8").includes("beachPath"), "ruta real por playa");
// Ruta real /playa/<slug>, compatibilidad con el hash viejo.
assert.strictEqual(beachPath("el-playazo"), "/playa/el-playazo");
assert.strictEqual(beachIdFromPath("/playa/el-playazo"), "el-playazo");
assert.strictEqual(beachIdFromPath("/playa/el-playazo/"), "el-playazo");
assert.strictEqual(beachIdFromPath("/playa/no-existe"), null);
assert.strictEqual(beachRouteSlug("/playa/no-existe"), "no-existe");
assert.strictEqual(beachIdFromPath("/"), null);
assert.strictEqual(beachIdFromHash("#playa-la-herradura"), "la-herradura");
assert.strictEqual(beachIdFromHash("#playa-no-existe"), null);
assert.strictEqual(beachIdFromHash(""), null);
const sitemap = fs.readFileSync("sitemap.xml", "utf8");
for (const b of BEACHES) assert.ok(sitemap.includes(`https://vermar.live/playa/${b.id}`), "sitemap " + b.id);

// Directo real por playa: solo La Herradura en vivo (cámara piloto en casa de Nahuel,
// 2026-12-15); el resto vacío, sin directo falso. Solo embeds de YouTube.
assert.deepStrictEqual(Object.keys(STREAMS).sort(), BEACHES.map(b => b.id).sort());
assert.strictEqual(STREAMS["la-herradura"],
  "https://www.youtube.com/embed/live_stream?channel=UCk_oscCflWT1CwcPzZAyt0w&autoplay=1&mute=1&playsinline=1&rel=0&controls=0&disablekb=1&fs=0&iv_load_policy=3");
assert.ok(Object.entries(STREAMS).every(([id, v]) => id === "la-herradura" || v === ""),
  "solo La Herradura tiene directo");
for (const b of BEACHES)
  assert.strictEqual(streamFor(b.id), b.id === "la-herradura" ? STREAMS[b.id] : null);
assert.strictEqual(streamFor("la-herradura", { "la-herradura": "https://www.youtube.com/embed/abc123_-X?autoplay=1&mute=1" }),
  "https://www.youtube.com/embed/abc123_-X?autoplay=1&mute=1");
assert.strictEqual(streamFor("x", { x: "https://www.youtube-nocookie.com/embed/abc123" }),
  "https://www.youtube-nocookie.com/embed/abc123");
for (const bad of ["https://evil.example/embed/abc", "http://www.youtube.com/embed/abc",
  "https://www.youtube.com/watch?v=abc", "javascript:alert(1)", "", null, 42])
  assert.strictEqual(streamFor("x", { x: bad }), null, "rechaza " + bad);
assert.ok(T.es.camLive.includes("En vivo") && T.en.camLive.includes("Live") && T.de.camLive.includes("Live"));
assert.ok(html.includes("streamFor") && html.includes('class="player"'), "reproductor en el detalle");
// Varias cámaras por playa: estructura lista, hoy una por playa; solo La Herradura en vivo.
assert.deepStrictEqual(Object.keys(CAMERAS).sort(), BEACHES.map(b => b.id).sort());
for (const b of BEACHES) {
  assert.strictEqual(camerasFor(b.id).length, 1);
  assert.strictEqual(streamForCamera(camerasFor(b.id)[0]),
    b.id === "la-herradura" ? STREAMS[b.id] : null);
  assert.strictEqual(principalForCamera(camerasFor(b.id)[0]), null);
}
const tres = { "la-herradura": [
  { id: "lh-1", point: "Frente a Bambú", stream: "https://www.youtube.com/embed/aaa111", principal: { name: "Bambú" } },
  { id: "lh-2", point: "Frente a Szimple", stream: "https://www.youtube.com/embed/bbb222", principal: { name: "Szimple" } },
  { id: "lh-3", point: "Frente a Detako", stream: "", principal: null },
]};
assert.strictEqual(cameraAt("la-herradura", 1, tres).camera.principal.name, "Szimple");
assert.strictEqual(cameraAt("la-herradura", 3, tres).index, 0, "flecha siguiente da la vuelta");
assert.strictEqual(cameraAt("la-herradura", -1, tres).index, 2, "flecha anterior da la vuelta");
assert.strictEqual(cameraAt("la-herradura", 1, tres).total, 3);
assert.strictEqual(streamForCamera(tres["la-herradura"][0]), "https://www.youtube.com/embed/aaa111");
assert.strictEqual(streamForCamera(tres["la-herradura"][2]), null);
assert.strictEqual(youtubeThumb("https://www.youtube.com/embed/aaa111"), "https://i.ytimg.com/vi/aaa111/maxresdefault.jpg");
assert.ok(html.includes("scene-thumb") && html.includes("thumbForBeach(b.id)"),
  "captura real de la cámara en el listado");
assert.ok(html.includes("Playas con cámara en vivo primero"),
  "playas con cámara primero en el listado");
assert.ok(html.includes("cam-thumbs") && html.includes("data-cam-step"), "selector de cámaras en el detalle");
// Kit de instalación: guía + script de emisión sin secretos.
const guia = fs.readFileSync("INSTALACION-CAMARA.md", "utf8");
for (const txt of ["C320WS", "rtsp://", ":554/stream1", "stream2", "ffmpeg", "YouTube",
  "sin audio", "plano general", "DHCP", "emitir.sh"])
  assert.ok(guia.includes(txt), "guía incluye " + txt);
const emitir = fs.readFileSync("emitir.sh", "utf8");
for (const txt of ["RTSP_URL", "YOUTUBE_STREAM_KEY", "ffmpeg", "x.rtmp.youtube.com", ".env.local", "3500k"])
  assert.ok(emitir.includes(txt), "emitir.sh incluye " + txt);
assert.ok(!/rtsp:\/\/[^\s"']+:[^\s"'@]+@/.test((emitir + guia).replace(/USUARIO:CLAVE/g, "")),
  "sin credenciales RTSP reales en el repo");
const vigilar = fs.readFileSync("vigilar.sh", "utf8");
for (const txt of ["HEARTBEAT_URL", "ALERT_WEBHOOK", "ffprobe", "Cámara caída", "Cámara viva"])
  assert.ok(vigilar.includes(txt), "vigilar.sh incluye " + txt);
// Servidor central: scripts listos, systemd por cámara, sin secretos.
const servidor = ["servidor/README.md", "servidor/instalar-servidor.sh",
  "servidor/anadir-camara.sh", "servidor/vermar-emitir.sh", "servidor/vermar-cam@.service"]
  .map(f => fs.readFileSync(f, "utf8")).join("\n");
for (const txt of ["Hetzner", "CX22", "20 TB", "WireGuard", "Tailscale", "systemd",
  "Restart=always", "vermar-cam@", "/etc/vermar/", "14,1 TB", "stream2", "MODO"])
  assert.ok(servidor.includes(txt), "servidor incluye " + txt);
assert.ok(guia.includes("servidor central") && guia.includes("servidor/README.md"));
assert.ok(!/rtsp:\/\/[^\s"']+:[^\s"'@]+@/.test(
  servidor.replace(/USUARIO:CLAVE|\$\{USUARIO\}:\$\{CLAVE\}/g, "")),
  "sin credenciales en servidor/");

// Afiliados: página pública ES/EN/DE enlazada, 30% sin promesas, contrato y kit.
const afi = fs.readFileSync("afiliados.html", "utf8");
for (const txt of ["30%", "15 €", "75 €", "Ejemplo, no promesa",
  "Quiero ser afiliado Vermar en [zona]", "34652238918",
  "Tu zona, tu comisión", "Ganas el 30% de lo cobrado", "Elige tu zona",
  "CONTRATO-AFILIADO.md", "AFILIADOS.md",
  "I want to be a Vermar affiliate in [area]", "not a promise",
  "Ich möchte Vermar-Partner in [Zone] werden", "kein Versprechen"])
  assert.ok(afi.includes(txt), "afiliados incluye " + txt);
assert.ok(!afi.includes("QR"), "sin QR en afiliados");
assert.ok(!afi.includes("Exclusividad de zona, condicionada"), "detalles enlazados, no en la página");
assert.ok(!afi.includes("Cómo empezar"), "sin pasos duplicados en afiliados");
assert.ok(!indexHtml.includes("afiliados.html"), "afiliados no se promociona en home");
assert.ok(!pat.includes("afiliados.html"), "afiliados no se promociona en patrocinio");
assert.ok(fs.readFileSync("sitemap.xml", "utf8").includes("afiliados.html"));
assert.strictEqual(playas.afiliados.url, "https://vermar.live/afiliados.html");
assert.ok(playas.afiliados.representantePorZona.includes("30%"));
assert.ok(llms.includes("afiliados.html") && llms.includes("15 €/mes"));
const contrato = fs.readFileSync("CONTRATO-AFILIADO.md", "utf8");
for (const txt of ["30 %", "propiedad de Vermar", "sin audio", "No competencia",
  "revisarla un abogado", "[ ]", "Exclusividad territorial condicionada",
  "ninguna promesa de ingresos"])
  assert.ok(contrato.includes(txt), "contrato incluye " + txt);
// Zonas filtrables por playa/tramo: fuente única BEACHES, La Herradura primero,
// todas libres, expansión próximamente sin playas ni acuerdos inventados.
assert.deepStrictEqual(COAST_STRETCHES.map(x => x.id),
  ["cadiz", "costa-del-sol-occidental", "costa-del-sol-oriental", "costa-tropical", "almeria", "siguientes-tramos"]);
assert.deepStrictEqual(COAST_STRETCHES.filter(x => x.status === "en-marcha").map(x => x.id), ["costa-tropical"]);
for (const st of COAST_STRETCHES) for (const l of ["es", "en", "de"]) assert.ok(st.name[l], "tramo " + st.id + " " + l);
assert.deepStrictEqual(Object.keys(AFFILIATE_ZONES).sort(), BEACHES.map(b => b.id).sort());
assert.ok(Object.values(AFFILIATE_ZONES).every(z => z === "libre"), "todas las zonas libres");
const zones = affiliateZones();
assert.strictEqual(zones.length, 23);
assert.strictEqual(zones[0].id, "la-herradura", "empezamos por La Herradura");
assert.strictEqual(zones[0].pilot, true);
assert.deepStrictEqual(zones.map(z => z.id).sort(), BEACHES.map(b => b.id).sort());
assert.ok(zones.every(z => z.stretch === "costa-tropical" && z.status === "libre"));
for (const b of BEACHES) {
  const url = affiliateWhatsAppUrl(b, "es");
  assert.ok(url.startsWith("https://wa.me/34652238918?text="), url);
  assert.strictEqual(decodeURIComponent(url.split("?text=")[1]),
    `Quiero ser afiliado Vermar en la zona de ${b.name}`);
}
assert.ok(affiliateWhatsAppUrl(BEACHES[7], "en").includes(encodeURIComponent("I want to be a Vermar affiliate in the La Herradura area")));
assert.ok(affiliateWhatsAppUrl(BEACHES[7], "de").includes(encodeURIComponent("Ich möchte Vermar-Partner in der Zone La Herradura werden")));
// La lista generada en afiliados.html coincide con la fuente única.
const genZones = JSON.parse(afi.match(/const BEACH_ZONES = (\[.*\]);/)[1]);
assert.deepStrictEqual(genZones, zones);
const genStretches = JSON.parse(afi.match(/const COAST_STRETCHES = (\[.*\]);/)[1]);
assert.deepStrictEqual(genStretches, COAST_STRETCHES);
for (const txt of ["Elige tu zona", "Pick your area", "Wählen Sie Ihre Zone",
  "Empezamos por La Herradura", "Busca tu playa o municipio", "Todos los tramos",
  "Zona libre", "Piloto · empezamos aquí", "Pedir esta zona",
  "Quiero ser afiliado Vermar en la zona de", "no hay playas publicadas ni acuerdos",
  "Area available", "Claim this area", "Zone frei", "Diese Zone sichern",
  'id="zoneSearch"', 'id="stretchChips"', 'id="zones"', "normalize(\"NFD\")"])
  assert.ok(afi.includes(txt), "afiliados zonas incluye " + txt);
// playas.json y llms.txt con zonas y expansión.
assert.strictEqual(playas.afiliados.zonasLibresCostaTropical, 23);
assert.strictEqual(playas.afiliados.zonasUrl, "https://vermar.live/afiliados.html#zonas");
assert.deepStrictEqual(playas.afiliados.expansionPorTramos.map(x => [x.tramo, x.estado]), [
  ["cadiz", "próximamente"], ["costa-del-sol-occidental", "próximamente"],
  ["costa-del-sol-oriental", "próximamente"], ["costa-tropical", "en marcha"],
  ["almeria", "próximamente"], ["siguientes-tramos", "próximamente"]]);
for (const p of playas.playas) {
  assert.strictEqual(p.afiliado.zona, "libre");
  assert.strictEqual(p.afiliado.tramo, "costa-tropical");
  assert.ok(decodeURIComponent(p.afiliado.whatsapp.split("?text=")[1]).includes(p.nombre));
}
for (const txt of ["afiliados.html#zonas", "zona de afiliado libre", "Costa del Sol",
  "Almería", "Cádiz", "próximamente", "sin playas"])
  assert.ok(llms.includes(txt), "llms zonas incluye " + txt);

const kit = fs.readFileSync("KIT-AFILIADO.md", "utf8");
for (const txt of ["Guion de captación", "Checklist del primer acuerdo", "30 %",
  "sin permanencia", "No cobrar nada"])
  assert.ok(kit.includes(txt), "kit incluye " + txt);


// Visitante: info por playa con fuente, filtros, mejores hoy por tramo, sin geolocalización.
assert.deepStrictEqual(Object.keys(BEACH_INFO).sort(), BEACHES.map(b => b.id).sort());
for (const b of BEACHES) {
  const info = infoFor(b.id);
  assert.ok(info.desc.es && info.desc.en && info.desc.de, "desc 3 idiomas " + b.id);
  assert.ok(info.parking.es && info.access.es && info.services.es, "info " + b.id);
  assert.ok(/^https:\/\//.test(info.source), "fuente " + b.id);
  for (const tag of info.tags)
    assert.ok(["chiringuito","accesible","aparcamiento","tranquila","familiar","nudista"].includes(tag), tag);
  const pj = playas.playas.find(x => x.slug === b.id);
  assert.deepStrictEqual(pj.visitante.etiquetas, info.tags);
  assert.deepStrictEqual(pj.visitante.porConfirmar, info.confirm);
  assert.strictEqual(pj.visitante.fuente, info.source);
}
assert.ok(infoFor("cantarrijan").tags.includes("nudista"));
assert.ok(infoFor("canuelo").tags.includes("nudista"));
assert.ok(!BEACHES.some(b => b.id !== "cantarrijan" && b.id !== "canuelo" && infoFor(b.id).tags.includes("nudista")),
  "nudista solo donde consta");
assert.ok(infoFor("la-herradura").tags.includes("accesible"));
assert.ok(infoFor("el-playazo").confirm.includes("access"), "dudoso marcado por confirmar");
assert.deepStrictEqual(filterBeaches(BEACHES, { query: "herradura" }).map(b => b.id), ["la-herradura"]);
assert.deepStrictEqual(filterBeaches(BEACHES, { query: "ALMUNECAR" }).length, 6);
assert.ok(filterBeaches(BEACHES, { tags: ["nudista"] }).every(b => ["cantarrijan","canuelo"].includes(b.id)));
assert.strictEqual(filterBeaches(BEACHES, { stretch: "almeria" }).length, 0, "tramo sin playas aún");
const fakeData = Object.fromEntries(BEACHES.map((b, i) => [b.id, { wave: i / 50, wind: 5 }]));
assert.deepStrictEqual(bestToday(BEACHES, fakeData), BEACHES.slice(0, 3).map(b => b.id),
  "mejores hoy = menor oleaje en verde, sin ranking inventado");
for (const txt of ["¿Dónde estás?", "Where are you?", "Wo sind Sie?", "Mejores hoy",
  "Más sobre esta playa", "More about this beach", "Mehr über diesen Strand",
  "vermar-stretch", "por confirmar"])
  assert.ok(html.includes(txt), "visitante incluye " + txt);
assert.ok(!html.includes("geolocation"), "sin geolocalización");
assert.ok(fs.readFileSync("DATOS-PLAYAS.md", "utf8").includes("Por confirmar"));
assert.ok(llms.includes("¿Dónde estás?") && llms.includes("por confirmar"));

// Náutica: viento en nudos/rachas/dirección, filtro y actividades solo con fuente.
assert.ok(Math.abs(knots(18.52) - 10) < 1e-9);
assert.strictEqual(knots(null), null);
assert.strictEqual(compass(0), "N"); assert.strictEqual(compass(45), "NE");
assert.strictEqual(compass(225), "SO"); assert.strictEqual(compass(225, "en"), "SW");
assert.strictEqual(compass(270, "de"), "W"); assert.strictEqual(compass(null), null);
// Náutica: tendencia, mejor ventana diurna, neopreno y orientación con fuente.
const hourly = Array.from({length: 36}, (_, i) => ({ time: `2026-12-13T${String(i % 24).padStart(2,"0")}:00`.replace("2026-12-13", i < 24 ? "2026-12-13" : "2026-12-14"),
  wind: i === 15 ? 37.04 : 9.26, gust: 18.52, dir: 270 }));
assert.strictEqual(windTrend(hourly, "2026-12-13T13:45").direction, "rising");
const win = bestWindWindow(hourly, "2026-12-13T13:45", "08:14", "17:58");
assert.strictEqual(win.when, "today"); assert.ok(Math.abs(win.avgKn - 10) < 0.01);
assert.strictEqual(wetsuitFor(16.6), "s43"); assert.strictEqual(wetsuitFor(25), "none"); assert.strictEqual(wetsuitFor(null), null);
for (const lang of ["es","en","de"]) for (const k of ["forAthletes","bestWindow","modelNote","suit"])
  assert.ok(T[lang][k], `falta ${k} en ${lang}`);
assert.ok(nauticalFor("playa-granada").orientationSource.includes("awa-watersports"));
assert.ok(!nauticalFor("velilla").orientation, "sin orientación inventada");
assert.deepStrictEqual(Object.keys(NAUTICAL).sort(),
  ["burriana","calahonda-granada","cantarrijan","castell-de-ferro","la-herradura","maro","playa-granada","velilla"]);
for (const [id, n] of Object.entries(NAUTICAL)) {
  assert.ok(BEACHES.some(b => b.id === id), "playa real " + id);
  assert.ok(n.activities.length && n.activities.every(a =>
    ["windsurf","kitesurf","SUP","surf","buceo"].includes(a)), "actividades " + id);
  assert.ok(/^https:\/\//.test(n.source), "fuente náutica " + id);
  const pj = playas.playas.find(x => x.slug === id);
  assert.deepStrictEqual(pj.visitante.nautica.actividades, n.activities);
  assert.strictEqual(pj.visitante.nautica.fuente, n.source);
}
for (const b of BEACHES) if (!nauticalFor(b.id))
  assert.strictEqual(playas.playas.find(x => x.slug === b.id).visitante.nautica, null,
    "sin spot inventado " + b.id);
assert.deepStrictEqual(filterBeaches(BEACHES, { tags: ["nautica"] }).map(b => b.id).sort(),
  Object.keys(NAUTICAL).sort());
for (const txt of ["Para deportes náuticos", "For water sports", "Für Wassersport",
  "wind_gusts_10m", "wind_direction_10m", "hourly=wind_speed_10m", "swell_wave_period", "rachas", "gusts", "Böen", "windhero", "athleteBlock", "Para deportistas"])
  assert.ok(html.includes(txt), "náutica incluye " + txt);
assert.ok(llms.includes("deportes náuticos") && llms.includes("nudos"));

// Pronóstico próximos días: sutil y expandible en el detalle, sin hoy y sin home.
const fc = buildForecast(
  { time: ["2026-12-13","2026-12-14","2026-12-15","2026-12-16","2026-12-17","2026-12-18","2026-12-19"],
    wave_height_max: [0.54, 0.10, 0.16, 0.14, 0.98, 1.32, 0.2] },
  { time: ["2026-12-13","2026-12-14","2026-12-15","2026-12-16","2026-12-17","2026-12-18","2026-12-19"],
    wind_speed_10m_max: [8, 7.8, 8, 8.3, 19.4, 33.2, 9],
    temperature_2m_max: [18.1, 17.8, 17.2, 17.3, 18, 18, 19],
    temperature_2m_min: [11.8, 11.6, 12, 11, 12.6, 11.8, 12],
    wind_direction_10m_dominant: [47, 32, 11, 312, 275, 294, 90] },
  "2026-12-13T18:22");
assert.strictEqual(fc.length, 5, "cinco próximos días, sin hoy");
assert.strictEqual(fc[0].date, "2026-12-14");
assert.strictEqual(fc[0].light, "green"); assert.strictEqual(fc[4].light, "red");
assert.deepStrictEqual(buildForecast(null, null, "2026-12-13"), []);
const fcRain = buildForecast(
  { time: ["2026-12-13","2026-12-14","2026-12-15","2026-12-16"], wave_height_max: [0.2,0.2,0.2,0.2] },
  { time: ["2026-12-13","2026-12-14","2026-12-15","2026-12-16"], wind_speed_10m_max: [8,8,8,8],
    temperature_2m_max: [20,20,20,11], temperature_2m_min: [12,12,12,5],
    weather_code: [0,61,95,0], precipitation_probability_max: [0,80,90,0] },
  "2026-12-13T10:00");
assert.strictEqual(fcRain[0].light, "yellow", "forecast lluvia degrada");
assert.strictEqual(fcRain[1].light, "red", "forecast tormenta rojo");
assert.strictEqual(fcRain[2].light, "red", "forecast frío serio rojo");
for (const [l, txt] of [["es","Próximos días"],["en","Next days"],["de","Nächste Tage"]])
  assert.strictEqual(T[l].nextDays, txt);
for (const txt of ["wave_height_max", "wind_speed_10m_max", "temperature_2m_max", "forecast_days=6", "forecastBlock", "Próximos días"])
  assert.ok(html.includes(txt), "pronóstico incluye " + txt);
assert.ok(html.indexOf("${forecastBlock(d, t)}") > html.indexOf('class="bigmetrics"'), "pronóstico tras lo de hoy");
assert.ok(html.indexOf("${forecastBlock(d, t)}") < html.indexOf("${athleteBlock(b, d, t)}"), "pronóstico antes que deportistas");

// Popup del día: tramos solo con luz y según intención, sin «mejor» genérico.
const hourlyFc = [];
for (let h = 0; h < 24; h++)
  hourlyFc.push({ time: `2026-12-14T${String(h).padStart(2, "0")}:00`,
    wind: h >= 17 ? 1 : (h >= 10 && h <= 12 ? 4 : (h >= 14 && h <= 16 ? 30 : 18)),
    wave: h >= 14 && h <= 16 ? 1.2 : 0.2, gust: 25, dir: 45 });
const sunriseFc = "2026-12-14T08:20", sunsetFc = "2026-12-14T17:59";
// Aunque 17:00–20:00 sea lo más calmado, en diciembre ya es de noche.
const cw = calmWindow(hourlyFc, "2026-12-14", sunriseFc, sunsetFc);
assert.strictEqual(cw.start, "10:00"); assert.strictEqual(cw.end, "13:00");
assert.strictEqual(Math.round(cw.wind), 4);
assert.strictEqual(calmWindow(hourlyFc, "2026-12-14"), null, "sin amanecer/atardecer no se inventa ventana");
assert.strictEqual(calmWindow(hourlyFc, "2026-12-15", sunriseFc, sunsetFc), null, "sin horas de ese día, sin ventana");
assert.strictEqual(calmWindow(null, "2026-12-14", sunriseFc, sunsetFc), null);
const windyFc = dayWindow(hourlyFc, "2026-12-14", sunriseFc, sunsetFc, "windy");
assert.strictEqual(windyFc.start, "14:00", "windsurf/kite: tramo con más viento");
const wavyFc = dayWindow(hourlyFc, "2026-12-14", sunriseFc, sunsetFc, "wavy");
assert.strictEqual(wavyFc.start, "14:00", "surf: tramo con más oleaje");
assert.ok(wavyFc.wave > 1);
assert.strictEqual(sportWindowMode("surf"), "wavy");
assert.strictEqual(sportWindowMode("windsurf"), "windy");
assert.strictEqual(sportWindowMode("kitesurf"), "windy");
assert.strictEqual(sportWindowMode("SUP"), "calm");
assert.strictEqual(sportWindowMode("buceo"), "calm");
const fcBest = buildForecast(
  { time: ["2026-12-13", "2026-12-14"], wave_height_max: [0.5, 0.1] },
  { time: ["2026-12-13", "2026-12-14"], wind_speed_10m_max: [8, 20],
    temperature_2m_max: [18, 18], temperature_2m_min: [12, 12],
    wind_direction_10m_dominant: [47, 45],
    sunrise: ["2026-12-13T08:19", sunriseFc], sunset: ["2026-12-13T17:59", sunsetFc] },
  "2026-12-13T18:22", hourlyFc);
assert.strictEqual(fcBest[0].windows.calm.start, "10:00", "tramo calmado pegado al día");
assert.strictEqual(fcBest[0].windows.windy.start, "14:00");
assert.strictEqual(fcBest[0].windows.wavy.start, "14:00");
assert.strictEqual(fcBest[0].sunrise, "08:20"); assert.strictEqual(fcBest[0].sunset, "17:59");
for (const [l, txt] of [["es", "Toca un día"], ["en", "Tap a day"], ["de", "Tag antippen"]])
  assert.ok(T[l].forecastTap.includes(txt), "hint " + l);
for (const l of ["es", "en", "de"]) {
  assert.ok(T[l].forecastCalm && T[l].forecastWindy && T[l].forecastWavy && T[l].forecastRough, "tramos " + l);
  assert.ok(!/mejor|best|beste/i.test(T[l].forecastTap), "sin mejor genérico " + l);
}
for (const txt of ["data-fdate", "showDayPopup", "dayPopup", "forecastCalm", "forecastWindy",
  "forecastWavy", "sportWindowMode", "hourly=wave_height", 'activeTags.has("nautica")'])
  assert.ok(html.includes(txt), "popup día incluye " + txt);
assert.ok(!html.includes("data-fline"), "sin línea inline antigua");
const cssFc = fs.readFileSync("styles.css", "utf8");
for (const txt of [".frow.on{", ".day-card{", ".daymetrics{", "#dayPopup{", "#dayPopup[hidden]"])
  assert.ok(cssFc.includes(txt), "css popup día incluye " + txt);
assert.ok(fs.readFileSync("index.html", "utf8").includes('id="dayPopup"'), "contenedor popup día");

// Detalle móvil: cabecera siempre visible con volver, marca, idioma y patrocinador.
const idx = fs.readFileSync("index.html", "utf8"), css = fs.readFileSync("styles.css", "utf8");
for (const txt of ['class="detail-head"', 'id="backLabel"', 'class="detail-brand"', "Vermar",
  'class="langs detail-langs"', 'class="detail-scroll"'])
  assert.ok(idx.includes(txt), "cabecera detalle incluye " + txt);
assert.ok(idx.indexOf("detail-head") < idx.indexOf("detail-scroll"), "cabecera fuera del scroll");
for (const txt of [".detail-head{flex:none", "height:100dvh", ".detail-scroll{flex:1;overflow-y:auto",
  "body.detail-page>header", ".back-btn{flex:none;min-height:44px", ".detail-banner{"])
  assert.ok(css.includes(txt), "css detalle incluye " + txt);
for (const [l, back] of [["es","Volver"],["en","Back"],["de","Zurück"]])
  assert.strictEqual(T[l].back, back);
assert.ok(html.includes("detail-banner") && html.includes("closeDetail") && html.includes("openDetailId"),
  "banner patrocinador y cierre del detalle cableados");
// El vídeo va arriba y la franja del patrocinador justo debajo, sin taparlo ni
// una cabecera grande empujándolo: banner fuera de la cabecera, tras el player.
const appJs = fs.readFileSync("app.js", "utf8");
assert.ok(!idx.includes("detailSponsorBanner"), "sin banner en la cabecera");
assert.ok(appJs.indexOf("${player}") < appJs.indexOf('class="verdict"'), "veredicto tras la cámara");
assert.ok(appJs.indexOf('class="verdict"') < appJs.indexOf("${banner}"), "principal tras el veredicto");
// Volver no se corta: sin la regla antigua que lo ponía absoluto a la derecha.
assert.ok(!css.includes("#close{position:absolute"), "sin #close absoluto antiguo");
assert.ok(css.includes(".detail-nav{display:grid"), "cabecera detalle en rejilla sin desborde");
// Detalle como página propia: sin home de fondo, sin modal, un solo popup.
for (const txt of ["body.detail-page #detail{position:static", "body.detail-page .sheet{",
  "body.detail-page>main", "display:none!important"])
  assert.ok(css.includes(txt), "css página playa incluye " + txt);
assert.ok(!idx.includes('role="dialog" aria-modal="true" aria-label="Vermar"'), "detalle sin modal");
assert.ok(idx.includes('<base href="/">'), "assets desde la raíz en /playa/<slug>");
assert.ok(idx.includes('id="close" class="back-btn" href="/"'), "volver es enlace a la home");
assert.ok(appJs.includes('href="${beachPath(b.id)}"'), "tarjetas enlazan a la ruta real");
assert.ok(appJs.includes("un solo popup cada vez") || appJs.includes("Un solo popup cada vez"),
  "alertas y día nunca apilados");
assert.ok(appJs.includes("closeAlertPopup(null)"), "abrir el día cierra alertas");
// Home sin ruido: zona elegida discreta y recordada, filtros tras botón.
for (const txt of ['id="zoneBar"', 'id="filtersBtn"', 'id="tagRow" hidden', "zone-current",
  "stretchChosen", "zonePickerOpen", "filtersOpen", "cambiar"])
  assert.ok(html.includes(txt) || idx.includes(txt), "home limpia incluye " + txt);

(async () => {
  // Reintentos con backoff: falla dos veces (red y HTTP 503) y a la tercera entra.
  let calls = 0; const delays = [];
  const flaky = async () => {
    calls++;
    if (calls === 1) throw new Error("network down");
    if (calls === 2) return { ok: false, status: 503, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ hola: "mar" }) };
  };
  const out = await fetchJson("https://example.invalid", {
    fetchImpl: flaky, sleepImpl: async ms => delays.push(ms), baseDelay: 100,
  });
  assert.deepStrictEqual(out, { hola: "mar" });
  assert.strictEqual(calls, 3);
  assert.strictEqual(delays.length, 2);
  assert.ok(delays[1] > delays[0], "backoff creciente");

  // Si todo falla, agota reintentos y lanza (la UI cae a caché).
  let calls2 = 0;
  await assert.rejects(fetchJson("https://example.invalid", {
    fetchImpl: async () => { calls2++; throw new Error("down"); },
    sleepImpl: async () => {}, retries: 2,
  }));
  assert.strictEqual(calls2, 3);

  // fetchBeach valida payload: sin oleaje no hay semáforo, se trata como fallo.
  const empty = async () => ({ ok: true, status: 200, json: async () => ({ current: {}, daily: {} }) });
  await assert.rejects(fetchBeach(BEACHES[0], { fetchImpl: empty, sleepImpl: async () => {}, retries: 0 }));

  // Caché: guardar última lectura buena y recuperarla con su hora; basura se descarta.
  const store = { v: null, getItem() { return this.v; }, setItem(k, v) { this.v = v; } };
  const good = { wave: 0.2, wind: 8, water: 16.6, air: 19, time: "2026-12-13T13:00", sunrise: "08:10", sunset: "17:55", sky: { kind: "rain", code: 61, rainProb: 80, air: 14 } };
  saveCache(store, { "la-herradura": good, rota: { wave: "x" } });
  const loaded = loadCache(store);
  assert.ok(loaded.savedAt, "caché con hora de guardado");
  assert.deepStrictEqual(loaded.data["la-herradura"], good);
  assert.strictEqual(loaded.data.rota, undefined, "entradas inválidas fuera");
  store.v = "{no-json";
  assert.strictEqual(loadCache(store), null);
  // Caché anterior al clima (sin sky): fuera, no puede dar verde lloviendo.
  saveCache(store, { "la-herradura": { wave: 0.2, wind: 8, time: "2026-12-13T13:00" } });
  assert.strictEqual(loadCache(store), null, "caché sin cielo descartada");
  // TTL: caché reciente y completa no se vuelve a pedir; vieja o parcial sí.
  const now = Date.parse("2026-12-17T10:00:00Z");
  const recent = { savedAt: "2026-12-17T09:45:00Z", data: { "la-herradura": good } };
  assert.strictEqual(cacheFresh(recent, ["la-herradura"], now), true);
  assert.strictEqual(cacheFresh(recent, ["la-herradura", "velilla"], now), false, "parcial no alcanza");
  assert.strictEqual(cacheFresh({ savedAt: "2026-12-17T09:00:00Z", data: recent.data }, ["la-herradura"], now), false, "vieja se refresca");
  assert.strictEqual(cacheFresh(null, ["la-herradura"], now), false);
  assert.strictEqual(cacheFresh({ savedAt: "basura", data: recent.data }, ["la-herradura"], now), false);

  // Caché backend generalizada: 1 llamada a nuestra API, shape validado,
  // entradas rotas fuera, stale y fetchedAt se propagan.
  assert.strictEqual(validBeachData(good), true);
  assert.strictEqual(validBeachData({ wave: 0.2, wind: 8, time: "x" }), false, "sin sky no vale");
  let apiUrl = null;
  const apiOk = async url => { apiUrl = url; return { ok: true, status: 200, json: async () => ({
    fetchedAt: "2026-12-17T09:00:00.000Z", stale: true,
    beaches: { "la-herradura": good, velilla: { wave: "x" }, inventada: good } }) }; };
  const fromApi = await fetchCachedBeaches({ fetchImpl: apiOk, sleepImpl: async () => {} });
  assert.strictEqual(apiUrl, "https://vermar-push.onrender.com/api/beaches");
  assert.deepStrictEqual(Object.keys(fromApi.data), ["la-herradura"], "solo playas válidas conocidas");
  assert.strictEqual(fromApi.stale, true);
  assert.strictEqual(fromApi.fetchedAt, "2026-12-17T09:00:00.000Z");
  // Guardar con fetchedAt viejo no finge frescura local.
  saveCache(store, fromApi.data, fromApi.fetchedAt);
  assert.strictEqual(loadCache(store).savedAt, "2026-12-17T09:00:00.000Z");
  assert.strictEqual(cacheFresh(loadCache(store), ["la-herradura"], now), false, "stale backend no frena refresco");
  await assert.rejects(fetchCachedBeaches({ sleepImpl: async () => {},
    fetchImpl: async () => ({ ok: false, status: 502, json: async () => ({}) }) }), /502/);
  await assert.rejects(fetchCachedBeaches({ sleepImpl: async () => {},
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ beaches: {} }) }) }),
    /sin playas válidas/);
  // El arranque pide primero la API cacheada y solo cae a directo si falla.
  assert.ok(appJs.includes("fetchCachedBeaches()") && appJs.includes("fetchDirect(toFetch)"),
    "frontend: API cacheada primero, directo como fallback");
  // Siembra tras directo: solo con las 23 playas válidas, fire-and-forget.
  let seedCall = null;
  const fullData = Object.fromEntries(BEACHES.map(b => [b.id, good]));
  assert.strictEqual(await seedBackendCache(fullData, {
    fetchImpl: async (url, opts) => { seedCall = { url, opts }; return { ok: true }; } }), true);
  assert.strictEqual(seedCall.url, "https://vermar-push.onrender.com/api/beaches/seed");
  assert.strictEqual(Object.keys(JSON.parse(seedCall.opts.body).beaches).length, 23);
  seedCall = null;
  assert.strictEqual(await seedBackendCache({ "la-herradura": good }, {
    fetchImpl: async () => { seedCall = true; return { ok: true }; } }), false);
  assert.strictEqual(seedCall, null, "parcial no siembra");
  assert.strictEqual(await seedBackendCache(fullData, {
    fetchImpl: async () => { throw new Error("down"); } }), false, "siembra fallida no rompe");
  // Chequeo barato de frescura backend: solo true con fresh explícito.
  assert.strictEqual(await backendCacheFresh({
    fetchImpl: async () => ({ ok: true, json: async () => ({ beachesCache: { fresh: true } }) }) }), true);
  assert.strictEqual(await backendCacheFresh({
    fetchImpl: async () => ({ ok: true, json: async () => ({ beachesCache: { fresh: false } }) }) }), false);
  assert.strictEqual(await backendCacheFresh({
    fetchImpl: async () => { throw new Error("cold"); } }), false, "cold start: asumir que falta sembrar");
  assert.ok(appJs.includes("backendCacheFresh().then"), "caché local fresca también siembra backend vacía");

  // Alertas náuticas: popup único con push web real, sin WhatsApp ni ruido inline.
  assert.deepStrictEqual(ALERT_SPORTS, ["windsurf", "kitesurf", "surf", "sup", "buceo"]);
  assert.strictEqual(T.es.alertTitle, "No te pierdas cuando el mar esté brutal");
  assert.strictEqual(T.en.alertTitle, "Don’t miss it when the sea is epic");
  assert.strictEqual(T.de.alertTitle, "Nicht verpassen, wenn das Meer brutal ist");
  assert.ok(T.es.alertText.includes("Windsurf, surf o algo de eso"));
  assert.strictEqual(T.es.alertWait, "Activar alertas");
  assert.strictEqual(PUSH_API, "https://vermar-push.onrender.com");
  assert.deepStrictEqual([...urlBase64ToUint8Array("AQID")], [1, 2, 3], "VAPID base64url a bytes");
  const alertStore = { v: null, getItem() { return this.v; }, setItem(k, v) { this.v = v; } };
  assert.strictEqual(shouldShowAlertPopup(loadAlertPref(alertStore)), true, "primera intención náutica: popup");
  saveAlertPref(alertStore, { sport: "kitesurf", beachId: "playa-granada", saved: true, dismissed: false });
  assert.deepStrictEqual(loadAlertPref(alertStore), { sport: "kitesurf", beachId: "playa-granada", dismissed: false, saved: true, subscribed: false });
  assert.strictEqual(shouldShowAlertPopup(loadAlertPref(alertStore)), false, "apuntado: no repetir");
  saveAlertPref(alertStore, { sport: "surf", beachId: null, dismissed: true, saved: false });
  assert.strictEqual(shouldShowAlertPopup(loadAlertPref(alertStore)), false, "descartado: no repetir");
  alertStore.v = JSON.stringify({ dismissed: true });
  assert.strictEqual(shouldShowAlertPopup(loadAlertPref(alertStore)), false, "descarte sin deporte también se recuerda");
  alertStore.v = JSON.stringify({ sport: "inventado" });
  assert.strictEqual(loadAlertPref(alertStore), null, "deporte inválido fuera");
  // ?alertas=1 fuerza el popup sin borrar la preferencia guardada.
  assert.strictEqual(alertPopupForced("?alertas=1"), true);
  assert.strictEqual(alertPopupForced("?utm_source=x&alertas=1"), true);
  assert.strictEqual(alertPopupForced("?alertas=0"), false);
  assert.strictEqual(alertPopupForced(""), false);
  assert.strictEqual(alertPopupForced(null), false);
  saveAlertPref(alertStore, { sport: "surf", beachId: null, dismissed: true, saved: false });
  const prefBefore = alertStore.v;
  assert.strictEqual(shouldShowAlertPopup(loadAlertPref(alertStore), alertPopupForced("?alertas=1")), true, "forzado: se ve aunque descartado");
  assert.strictEqual(alertStore.v, prefBefore, "forzar no toca la preferencia guardada");
  const appSrc = fs.readFileSync("app.js", "utf8");
  assert.ok(appSrc.includes('if (activatingNautical) maybeShowAlertPopup(null)'), "popup al activar filtro náutico");
  assert.ok(appSrc.includes('athletes.addEventListener("toggle"'), "popup al abrir Para deportistas");
  assert.ok(appSrc.includes("if (alertPopupForced(location.search)) maybeShowAlertPopup(null, true)"), "?alertas=1 muestra el popup al cargar");
  assert.ok(appSrc.includes("closeAlertPopup(forced ? null :"), "cerrar el popup forzado no toca la preferencia");
  assert.ok(appSrc.includes('id="alertPopupTitle"'), "popup con titular grande");
  assert.ok(!appSrc.includes("alertBlock") && !appSrc.includes("alertBox"), "sin bloque inline duplicado");
  assert.ok(appSrc.includes("Notification.requestPermission()"), "pide permiso push de verdad");
  assert.ok(appSrc.includes("pushManager.subscribe"), "suscripción Push API");
  assert.ok(appSrc.includes("/api/vapid-public-key"), "clave VAPID del backend");
  assert.ok(!appSrc.includes("alertWhatsAppUrl"), "sin lista de espera por WhatsApp");
  const swSrc = fs.readFileSync("sw.js", "utf8");
  assert.ok(swSrc.includes('addEventListener("push"') && swSrc.includes("/api/click"), "SW recibe push y registra clic");
  const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
  assert.strictEqual(manifest.display, "standalone");
  assert.ok(manifest.icons.some(i => i.sizes === "512x512"), "icono PWA 512");
  const indexSrc = fs.readFileSync("index.html", "utf8");
  assert.ok(indexSrc.includes('id="alertPopup"'), "raíz del popup");
  assert.ok(!indexSrc.includes('id="alertBox"'), "sin contenedor inline");
  assert.ok(indexSrc.includes('rel="manifest"'), "manifest enlazado");
  // Baja visible y fácil: enlace en el pie, estado suscrito y confirmación.
  assert.ok(indexSrc.includes('id="alertsLink"'), "enlace Alertas en el pie");
  assert.strictEqual(T.es.alertLink, "🔔 Alertas");
  assert.strictEqual(T.en.alertLink, "🔔 Alerts");
  assert.strictEqual(T.de.alertLink, "🔔 Alerts");
  assert.strictEqual(T.es.alertOff, "Desactivar alertas");
  assert.strictEqual(T.en.alertOff, "Turn off alerts");
  assert.strictEqual(T.de.alertOff, "Alerts deaktivieren");
  assert.strictEqual(T.es.alertOffDone, "Alertas desactivadas. Ya no te avisaremos.");
  assert.ok(T.en.alertOffDone.includes("Alerts off") && T.de.alertOffDone.includes("deaktiviert"), "confirmación de baja EN/DE");
  assert.ok(T.es.alertSubscribedText("windsurf", "La Herradura").includes("darlas de baja"), "estado suscrito explica la baja");
  assert.ok(appSrc.includes("alertsLink.onclick = () => maybeShowAlertPopup(null, true)"), "el pie abre el popup");
  assert.ok(appSrc.includes("await currentPushSubscription()"), "estado suscrito comprobado en el navegador");
  assert.ok(appSrc.includes("t.alertSubscribedTitle") && appSrc.includes("showStatus(t.alertOffDone)"), "popup suscrito y confirmación de baja");
  assert.ok(appSrc.includes("/api/unsubscribe") && appSrc.includes("await sub.unsubscribe()"), "baja en backend y navegador");
  assert.ok(fs.existsSync("ALERTAS.md"), "ALERTAS.md existe");

  // Acceso negocios discreto en el pie público, al panel de negocios separado.
  assert.ok(indexSrc.includes('id="bizLink"') && indexSrc.includes('href="negocio.html"'), "enlace Acceso negocios en el pie");
  assert.ok(!indexSrc.includes('gestion.html#negocio'), "pie ya no apunta al admin");
  assert.strictEqual(T.es.bizLink, "Acceso negocios");
  assert.strictEqual(T.en.bizLink, "Business access");
  assert.strictEqual(T.de.bizLink, "Zugang für Betriebe");

  // Paneles separados: gestion.html solo admin, negocio.html solo chiringuitos.
  const gest = fs.readFileSync("gestion.html", "utf8");
  for (const txt of ["DEMO", "datos de ejemplo", "siempre cae en Nahuel", "nunca directo al chiringuito",
    "Resumen", "Zonas, playas y cámaras", "Leads WhatsApp", "Incidencias", "Afiliados", "Alertas push",
    "Derivar al chiringuito", "Sin datos reales de clientes", "noindex", "solo Nahuel", "Visitas por playa",
    "Métricas Nahuel", "Panel admin"])
    assert.ok(gest.includes(txt), "gestion admin incluye " + txt);
  for (const txt of ["Mi negocio", "Mi foto / banner", "bizBannerFile", "bizEnter", "Acceso negocio de pago"])
    assert.ok(!gest.includes(txt), "gestion admin ya no incluye " + txt);
  const neg = fs.readFileSync("negocio.html", "utf8");
  for (const txt of ["Mi foto / banner", "recorte seguro", "Pendiente de revisión de Nahuel",
    "no se guarda ningún archivo en el servidor", 'accept="image/jpeg,image/png,image/webp"',
    "URL.createObjectURL", "object-fit:cover", "DEMO", "datos de ejemplo", "noindex",
    "Mi negocio", "demo sin credenciales reales", "WhatsApp de derivación", "Mi info básica",
    "Reportar incidencia", "El visitante siempre escribe primero a Nahuel", "Tu playa:",
    "Sin datos reales de clientes"])
    assert.ok(neg.includes(txt), "negocio incluye " + txt);
  for (const txt of ["Métricas Nahuel", "Visitas por playa", "Afiliados por zona", "Derivar al chiringuito", "Cola de Nahuel"])
    assert.ok(!neg.includes(txt), "negocio no incluye admin " + txt);

  // Búsquedas sin resultado: registro local normalizado con conteo.
  const mem = {}; const fakeStorage = { getItem:k=>mem[k]||null, setItem:(k,v)=>{mem[k]=v;} };
  assert.strictEqual(recordSearchMiss(fakeStorage, "ab"), null, "término corto no se registra");
  recordSearchMiss(fakeStorage, "Torrox", 1000);
  const misses = recordSearchMiss(fakeStorage, "  TORROX ", 2000);
  assert.deepStrictEqual(misses, [{ term:"torrox", count:2, last:2000 }], "miss normalizado y contado");
  assert.ok(appSrc.includes("recordSearchMiss(localStorage"), "la web registra búsquedas sin resultado");

  // Backoffice: zonas, huecos gestionables, oportunidades, búsquedas y BBDD.
  for (const txt of ["Pantallazo por zona","Pack zona Principal","Huecos y oportunidades",
    "potencial libre","Búsquedas sin resultado","vermar-search-misses",
    "vermar-admin-demo-v1","Restablecer datos demo",
    // Alta de negocio separada de vender: contacto primero, hueco después.
    "Dar de alta negocio","openBiz","saveBiz","bizOverlay","Solo datos de contacto",
    "Sin compra todavía","assignmentsFor","ensureBusinesses","openBizFromSell",
    "Vender hueco","openSell","saveSell","slotSummaryHtml","sellOverlay",
    "Vender este hueco","playa, cámara y nivel",
    // Venta guiada: hueco primero, banner/pago opcional después.
    "Paso 1 de 2 · hueco","Hueco fijado desde la ficha","Añadir banner / pago",
    "sellStep","openCam","camStep","saveCamWizard","Añadir cámara","Sin directo queda",
    // Alta guiada zona -> playa -> cámara, sin sub-playas.
    "＋ Zona","＋ Playa","＋ Cámara","openZone","saveZone","openBeachWizard","saveBeachWizard",
    "Sin sub-playas","Guardar y añadir playa","Guardar y añadir cámara","fillZoneFilters",
    "servidor/schema.sql","BASE-DE-DATOS.md"])
    assert.ok(gest.includes(txt), "gestion incluye " + txt);
  const mig001 = fs.readFileSync("servidor/migraciones/001_inicial.sql","utf8");
  for (const t of ["zonas","playas","camaras","negocios","huecos","pagos","leads","busquedas","incidencias"])
    assert.ok(mig001.includes("create table "+t), "migración 001 tabla " + t);
  assert.ok(fs.existsSync("servidor/migraciones/002_varias_camaras.sql"), "migración 002 existe");
  assert.ok(fs.existsSync("servidor/migraciones/003_zonal.sql"), "migración 003 existe");
  assert.ok(fs.existsSync("servidor/aplicar-migraciones.sh"), "script migraciones existe");
  assert.ok(fs.readFileSync("servidor/seed.sql","utf8").includes("'la-herradura'"), "seed incluye La Herradura");
  assert.ok(fs.existsSync("BASE-DE-DATOS.md"), "BASE-DE-DATOS.md existe");

  // Vista Zonas: jerarquía zona > playa > cámara en filas legibles.
  for (const txt of ["Hotel zonal","Pack zona lanzamiento 40","zone-block","beach-block","cam-row",
    "Hueco libre para vender","no cambia al pasar de cámara","ZONE_BEACH_COUNT","beachBlock","camRow"])
    assert.ok(gest.includes(txt), "gestion zonas jerarquía incluye " + txt);
  assert.ok(!gest.includes("beachCard"), "gestion zonas sin tarjetas estrechas beachCard");
  // Venta solo desde hueco concreto: sin Vender global ni desde negocio.
  for (const txt of ["sellBlockReason","Hueco fijado desde la ficha","Elegir playa para vender",
    "No se puede vender dos veces","Vender desde una playa"])
    assert.ok(gest.includes(txt), "gestion venta por hueco incluye " + txt);
  for (const txt of ['onclick="openSell()"', "openSell({bizId"])
    assert.ok(!gest.includes(txt), "gestion sin venta global/desde negocio " + txt);
  // Sin formularios duplicados ni textos técnicos en la vista principal.
  for (const txt of ["slotEditHtml","saveSlot","createBiz","nbName","banner_foto_url","Alta de negocio</h3>","addCamBtn","newCamPoint",
    // Alta y venta ya no van mezcladas en un solo formulario.
    "Vender / dar de alta negocio","sellName","sellPhone","sellCat","sellEmail"])
    assert.ok(!gest.includes(txt), "gestion sin duplicado/técnico " + txt);

  console.log("vermar tests OK");
})().catch(e => { console.error(e); process.exit(1); });
