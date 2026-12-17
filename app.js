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

// Ruta real por playa: /playa/<slug> (Render reescribe /* a index.html).
// Los enlaces viejos /#playa-<slug> redirigen a la ruta nueva.
const beachPath = id => `/playa/${id}`;
const beachRouteSlug = pathname => {
  const m = String(pathname || "").match(/^\/playa\/([^/]+)\/?$/);
  if (!m) return null;
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
};
const beachIdFromPath = pathname => {
  const slug = beachRouteSlug(pathname);
  return slug && BEACHES.some(b => b.id === slug) ? slug : null;
};
const beachIdFromHash = hash => {
  const m = String(hash || "").match(/^#playa-(.+)$/);
  if (!m) return null;
  let slug = m[1];
  try { slug = decodeURIComponent(slug); } catch { /* slug tal cual */ }
  return BEACHES.some(b => b.id === slug) ? slug : null;
};

// Patrocinadores por playa, por slug. Dos huecos que no compiten:
//   principal  (lanzamiento 50 €/mes, normal 90 €): franja bajo la cámara.
//   secundario (lanzamiento 30 €/mes, normal 50 €): otra categoría; franja discreta abajo en móvil y
//                          lateral en escritorio ≥1280px.
//   exclusivo  (lanzamiento 70 €/mes, normal 130 €): el principal ocupa ambos huecos
//                          y nadie más entra en esa playa.
// Sin logo sobre la cámara: el logo va en la franja, grande y clicable.
// Hueco sin patrocinador real = null; en producción no se inventa ninguno,
// solo se muestra un CTA discreto único. Para cargar uno real:
//   SPONSORS["la-herradura"] = {
//     principal: { name: "Nombre", category: "Chiringuito", text: { es: "..." },
//       url: "https://...", logo: "https://...", photo: "https://..." },
//     secundario: { name: "Otro negocio", category: "Escuela de SUP", ... },
//   };
// Exclusivo: { principal: { ..., exclusivo: true, secondaryText: { es: "..." } } }
const SPONSOR_TIERS = { principal: 50, secundario: 30, exclusivo: 70 };
const SPONSOR_TIERS_NORMAL = { principal: 90, secundario: 50, exclusivo: 130 };
const SPONSORS = Object.fromEntries(BEACHES.map(b => [b.id, { principal: null, secundario: null }]));
const SPONSOR_WHATSAPP = "34652238918";
// Zonas de venta: pack Principal de todas las playas de la zona con −20%
// frente a venderlas sueltas en lanzamiento (50 €/playa; pack 40 €/playa,
// normal 72 €/playa). Se vende en patrocinio.html.
// Dónde se ve el patrocinador de zona: franja discreta en la home del tramo
// y, en el detalle de cada playa de la zona sin Principal propio, como
// bloque secundario «Patrocinador de zona». Nunca tapa a un Principal.
const ZONES = [
  { id: "nerja", name: "Nerja", beaches: ["el-playazo","la-torrecilla","calahonda-nerja","burriana","maro","canuelo"] },
  { id: "la-herradura", name: "La Herradura", beaches: ["la-herradura"] },
  { id: "almunecar", name: "Almuñécar", beaches: ["cantarrijan","cotobro","san-cristobal","puerta-del-mar","velilla","tesorillo"] },
  { id: "salobrena", name: "Salobreña", beaches: ["la-guardia","salobrena"] },
  { id: "motril", name: "Motril", beaches: ["poniente-motril","playa-granada","carchuna","calahonda-granada"] },
  { id: "castell-la-rabita", name: "Castell de Ferro · La Rábita", beaches: ["castell-de-ferro","la-mamola","melicena","la-rabita"] },
];
const ZONE_PACK_DISCOUNT = 0.2;
const zonePackPrice = zone => Math.round(zone.beaches.length * SPONSOR_TIERS.principal * (1 - ZONE_PACK_DISCOUNT));
const zoneForBeach = id => ZONES.find(z => z.beaches.includes(id)) || null;
// Patrocinador de zona por id de zona. Sin patrocinador real = null y no se
// muestra ningún anuncio falso. Para cargar uno real:
//   ZONE_SPONSORS["almunecar"] = { name: "Nombre", category: "Hotel", text: { es: "..." }, url: "https://..." };
const ZONE_SPONSORS = Object.fromEntries(ZONES.map(z => [z.id, null]));
const zoneSponsorForBeach = (id, zoneSponsors = ZONE_SPONSORS) => {
  const zone = zoneForBeach(id);
  return zone ? (zoneSponsors[zone.id] || null) : null;
};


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
// Directo actual del canal, no una emisión concreta: si no emite, no muestra
// la repetición vieja como si fuera en vivo.
STREAMS["la-herradura"] = "https://www.youtube.com/embed/live_stream?channel=UCk_oscCflWT1CwcPzZAyt0w&autoplay=1&mute=1&playsinline=1&rel=0&controls=0&disablekb=1&fs=0&iv_load_policy=3";
// Captura para el listado: última emisión conocida de cada playa con cámara.
const STREAM_THUMB_IDS = { "la-herradura": "ooh4xTy3cfU" };
const thumbForBeach = id => STREAM_THUMB_IDS[id]
  ? `https://i.ytimg.com/vi/${STREAM_THUMB_IDS[id]}/maxresdefault.jpg` : null;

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


// Varias cámaras por playa: playa -> camaras[] (id, nombre del punto,
// stream propio y patrocinador Principal propio de esa cámara).
// El usuario no necesita conocer los nombres: pasa de cámara en cámara
// con flechas/thumbnails y contador; al cambiar, cambian vídeo y Principal.
// Secundario y patrocinador de zona son de la playa/zona y quedan fijos.
// Hoy cada playa tiene una cámara derivada de STREAMS/SPONSORS; para
// agregar otra real (ej. La Herradura frente a otro chiringuito):
//   CAMERAS["la-herradura"].push({ id: "la-herradura-cam-2", point: "Frente a Szimple",
//     stream: "https://www.youtube.com/embed/VIDEO_ID?autoplay=1&mute=1&playsinline=1&rel=0",
//     principal: { name: "Szimple", category: "Chiringuito", url: "https://..." } });
// El selector solo aparece con >1 cámara; con una, el detalle no cambia.
const CAMERAS = Object.fromEntries(BEACHES.map(b => [b.id, [{
  id: `${b.id}-cam-1`, point: "", stream: STREAMS[b.id] || "",
  principal: (SPONSORS[b.id] && SPONSORS[b.id].principal) || null,
}]]));
function validStreamUrl(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    if (!["www.youtube.com", "youtube.com", "www.youtube-nocookie.com", "youtube-nocookie.com"].includes(u.hostname)) return null;
    if (!/^\/embed\/[\w-]+$/.test(u.pathname)) return null;
    return url;
  } catch { return null; }
}
const camerasFor = (id, cameras = CAMERAS) =>
  (cameras && Array.isArray(cameras[id]) && cameras[id].length) ? cameras[id]
    : [{ id: `${id}-cam-1`, point: "", stream: "", principal: null }];
const cameraAt = (id, idx = 0, cameras = CAMERAS) => {
  const list = camerasFor(id, cameras);
  const i = ((idx % list.length) + list.length) % list.length;
  return { camera: list[i], index: i, total: list.length };
};
const streamForCamera = cam => validStreamUrl(cam && cam.stream);
const principalForCamera = cam => (cam && cam.principal) || null;
const youtubeThumb = stream => {
  const m = String(stream || "").match(/\/embed\/([\w-]+)/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/maxresdefault.jpg` : null;
};

// Info visitante por playa, investigada 2026-12-13 (fuentes en DATOS-PLAYAS.md).
// Solo datos que constan en fuente; lo dudoso va en `confirm` y se muestra
// como «por confirmar», nunca como hecho. tags: chiringuito, accesible,
// aparcamiento, tranquila, familiar, nudista.
const BEACH_INFO = {
  "el-playazo": { tags:["chiringuito","aparcamiento","tranquila","familiar"], confirm:["access"],
    desc:{es:"La más larga de Nerja, semiurbana y familiar.",en:"Nerja's longest beach, semi-urban and family-friendly.",de:"Nerjas längster Strand, halbstädtisch und familienfreundlich."},
    parking:{es:"Amplio y gratuito; en temporada alta, antes de las 10:00.",en:"Large and free; in high season, before 10:00.",de:"Groß und kostenlos; in der Hochsaison vor 10:00 Uhr."},
    access:{es:"Punto accesible citado por una fuente y negado por otra.",en:"Accessible point cited by one source, denied by another.",de:"Barrierefreier Punkt von einer Quelle genannt, von anderer verneint."},
    services:{es:"Chiringuitos, duchas, aseos y hamacas en temporada.",en:"Beach bars, showers, toilets and loungers in season.",de:"Strandbars, Duschen, WCs und Liegen in der Saison."},
    source:"https://visita.nerja.es/descubre/playas/playa-el-playazo-p107118" },
  "la-torrecilla": { tags:["chiringuito","accesible","familiar"], confirm:[],
    desc:{es:"Urbana, con paseo marítimo, hoteles y restaurantes.",en:"Urban, with promenade, hotels and restaurants.",de:"Städtisch, mit Promenade, Hotels und Restaurants."},
    parking:{es:"Escaso junto a la playa; hay parking gratuito en Av. del Mediterráneo.",en:"Scarce by the beach; free parking on Av. del Mediterráneo.",de:"Knapp am Strand; kostenloses Parken an der Av. del Mediterráneo."},
    access:{es:"Acceso adaptado con rampa/pasarela y aseo adaptado.",en:"Adapted access with ramp/boardwalk and accessible toilet.",de:"Barrierefreier Zugang mit Rampe/Steg und WC."},
    services:{es:"Restaurantes, duchas, aseos, hamacas y biblioplaya en temporada.",en:"Restaurants, showers, toilets, loungers and beach library in season.",de:"Restaurants, Duschen, WCs, Liegen und Strandbibliothek in der Saison."},
    best:{es:"En julio y agosto, antes de las 11:00 o desde las 18:00.",en:"In July and August, before 11:00 or from 18:00.",de:"Im Juli und August vor 11:00 oder ab 18:00 Uhr."},
    source:"https://www.malaga.es/es/laprovincia/naturaleza/lis_cd-4383/torrecilla" },
  "calahonda-nerja": { tags:[], confirm:["services"],
    desc:{es:"Cala urbana bajo el Balcón de Europa, muy concurrida.",en:"Urban cove below the Balcón de Europa, very busy.",de:"Städtische Bucht unter dem Balcón de Europa, sehr belebt."},
    parking:{es:"Sin aparcamiento propio; parkings del centro a 5–10 min a pie.",en:"No own parking; town car parks 5–10 min walk.",de:"Kein eigenes Parken; Parkhäuser im Zentrum 5–10 Min. zu Fuß."},
    access:{es:"No adaptada: acceso por escalera empedrada en zigzag.",en:"Not adapted: zigzag cobbled stairway access.",de:"Nicht barrierefrei: Zugang über gepflasterte Zickzack-Treppe."},
    services:{es:"Duchas, hamacas y socorrista en temporada; beach club por confirmar.",en:"Showers, loungers and lifeguard in season; beach club to confirm.",de:"Duschen, Liegen und Rettungsschwimmer in der Saison; Beach Club zu bestätigen."},
    best:{es:"Temprano en temporada alta, se llena pronto.",en:"Early in high season, it fills up fast.",de:"Früh in der Hochsaison, sie füllt sich schnell."},
    source:"https://visita.nerja.es/descubre/playas/playa-de-calahonda-p107106" },
  "burriana": { tags:["chiringuito","accesible","familiar"], confirm:[],
    desc:{es:"Urbana, con paseo marítimo y mucha actividad.",en:"Urban, with promenade and lots of activity.",de:"Städtisch, mit Promenade und viel Betrieb."},
    parking:{es:"Hay aparcamiento en la zona; en verano llegar temprano.",en:"Parking in the area; arrive early in summer.",de:"Parken in der Umgebung; im Sommer früh kommen."},
    access:{es:"Punto accesible con pasarela hasta la orilla y aseo adaptado.",en:"Accessible point with boardwalk to the shore and accessible toilet.",de:"Barrierefreier Punkt mit Steg ans Ufer und WC."},
    services:{es:"Chiringuitos, duchas, aseos, hamacas, zona infantil y kayak.",en:"Beach bars, showers, toilets, loungers, kids area and kayaks.",de:"Strandbars, Duschen, WCs, Liegen, Kinderbereich und Kajaks."},
    best:{es:"Temprano en julio y agosto.",en:"Early in July and August.",de:"Früh im Juli und August."},
    source:"https://www.malaga.es/es/laprovincia/naturaleza/lis_cd-4387/burriana" },
  "maro": { tags:["chiringuito"], confirm:["access"],
    desc:{es:"Cala entre acantilados, junto al paraje Maro–Cerro Gordo.",en:"Cove between cliffs, by the Maro–Cerro Gordo reserve.",de:"Bucht zwischen Klippen, am Naturgebiet Maro–Cerro Gordo."},
    parking:{es:"En verano no se baja en coche: lanzadera o bajada a pie desde Maro.",en:"No driving down in summer: shuttle or walk down from Maro.",de:"Im Sommer keine Abfahrt mit dem Auto: Shuttle oder Fußweg ab Maro."},
    access:{es:"Bajada pendiente; acceso adaptado en duda entre fuentes.",en:"Steep descent; adapted access disputed between sources.",de:"Steiler Abstieg; barrierefreier Zugang umstritten."},
    services:{es:"Chiringuito, duchas, aseos, hamacas y kayak en temporada.",en:"Beach bar, showers, toilets, loungers and kayaks in season.",de:"Strandbar, Duschen, WCs, Liegen und Kajaks in der Saison."},
    source:"https://visita.nerja.es/descubre/playas/playa-de-maro-p107113" },
  "canuelo": { tags:["chiringuito","tranquila","nudista"], confirm:["access","services"],
    desc:{es:"Aislada, de grava, en el paraje Maro–Cerro Gordo; uso nudista en una parte.",en:"Secluded, gravel, in the Maro–Cerro Gordo reserve; naturist use in part.",de:"Abgelegen, Kies, im Naturgebiet Maro–Cerro Gordo; teilweise FKK."},
    parking:{es:"Gratuito junto a la N-340; en verano microbús o bajada a pie de más de 1 km.",en:"Free by the N-340; in summer minibus or 1 km+ walk down.",de:"Kostenlos an der N-340; im Sommer Minibus oder über 1 km Fußweg."},
    access:{es:"Acceso difícil a pie; adaptado por confirmar.",en:"Hard access on foot; adapted access to confirm.",de:"Schwerer Zugang zu Fuß; barrierefrei zu bestätigen."},
    services:{es:"Dos chiringuitos y hamacas en verano; duchas/aseos por confirmar.",en:"Two beach bars and loungers in summer; showers/toilets to confirm.",de:"Zwei Strandbars und Liegen im Sommer; Duschen/WCs zu bestätigen."},
    best:{es:"Temprano en verano, el aparcamiento se llena.",en:"Early in summer, parking fills up.",de:"Früh im Sommer, der Parkplatz füllt sich."},
    source:"https://visita.nerja.es/descubre/playas/playa-el-canuelo-p107108" },
  "cantarrijan": { tags:["chiringuito","nudista","tranquila"], confirm:["access"],
    desc:{es:"Naturista, de grava, en dos calas; la segunda, más tranquila y sin servicios.",en:"Naturist, gravel, two coves; the second quieter, no services.",de:"FKK, Kies, zwei Buchten; die zweite ruhiger, ohne Service."},
    parking:{es:"Gratuito arriba junto a la N-340; en verano lanzadera, no se baja en coche.",en:"Free up by the N-340; summer shuttle, no driving down.",de:"Kostenlos oben an der N-340; im Sommer Shuttle."},
    access:{es:"Fuentes contradictorias sobre acceso adaptado.",en:"Contradictory sources on adapted access.",de:"Widersprüchliche Quellen zum barrierefreien Zugang."},
    services:{es:"Dos chiringuitos-restaurante, hamacas y duchas en la primera cala.",en:"Two beach restaurants, loungers and showers in the first cove.",de:"Zwei Strandrestaurants, Liegen und Duschen in der ersten Bucht."},
    best:{es:"En julio y agosto, antes de las 9:30 para aparcar.",en:"In July and August, before 9:30 to park.",de:"Im Juli und August vor 9:30 zum Parken."},
    source:"https://www.visitalmunecar.es/blog/playas/playa-nudista-de-cantarrijan/" },
  "la-herradura": { tags:["chiringuito","accesible","familiar","aparcamiento"], confirm:[],
    desc:{es:"Urbana y familiar, aguas tranquilas en la bahía.",en:"Urban and family-friendly, calm waters in the bay.",de:"Städtisch und familienfreundlich, ruhiges Wasser in der Bucht."},
    parking:{es:"Más de 100 plazas; en verano antes de las 10:00.",en:"Over 100 spaces; in summer before 10:00.",de:"Über 100 Plätze; im Sommer vor 10:00 Uhr."},
    access:{es:"Acceso adaptado, zona de sombra PMR y silla anfibia.",en:"Adapted access, shaded PRM area and amphibious chair.",de:"Barrierefreier Zugang, Schattenbereich und Amphibienstuhl."},
    services:{es:"Chiringuitos, duchas, aseos, hamacas y alquiler náutico.",en:"Beach bars, showers, toilets, loungers and boat hire.",de:"Strandbars, Duschen, WCs, Liegen und Bootsverleih."},
    best:{es:"Antes de las 10:00 en verano.",en:"Before 10:00 in summer.",de:"Vor 10:00 Uhr im Sommer."},
    source:"https://www.visitalmunecar.es/blog/playas/playa-la-herradura/" },
  "cotobro": { tags:["accesible","familiar","tranquila"], confirm:["services"],
    desc:{es:"Urbana estrecha, aguas tranquilas entre dos puntas.",en:"Narrow urban beach, calm waters between two headlands.",de:"Schmaler Stadtstrand, ruhiges Wasser zwischen zwei Kaps."},
    parking:{es:"Pequeño, menos de 50 plazas; limitado en verano.",en:"Small, under 50 spaces; limited in summer.",de:"Klein, unter 50 Plätze; im Sommer begrenzt."},
    access:{es:"Accesible según la carta oficial de playas.",en:"Accessible per the official beach charter.",de:"Barrierefrei laut offizieller Strandcharta."},
    services:{es:"Restaurantes con terraza y duchas; hamacas por confirmar.",en:"Terrace restaurants and showers; loungers to confirm.",de:"Terrassenrestaurants und Duschen; Liegen zu bestätigen."},
    best:{es:"Aparcar antes de las 9:30 en julio y agosto.",en:"Park before 9:30 in July and August.",de:"Im Juli und August vor 9:30 parken."},
    source:"https://www.visitalmunecar.es/blog/playas/playa-de-cotobro/" },
  "san-cristobal": { tags:["chiringuito","accesible","tranquila"], confirm:[],
    desc:{es:"Urbana principal del oeste de Almuñécar, aguas tranquilas.",en:"Almuñécar's main western urban beach, calm waters.",de:"Almuñécars wichtigster westlicher Stadtstrand, ruhiges Wasser."},
    parking:{es:"Más de 100 plazas y subterráneo de pago; superficie regulada en verano.",en:"Over 100 spaces and paid underground; regulated surface in summer.",de:"Über 100 Plätze und kostenpflichtige Tiefgarage; im Sommer reguliert."},
    access:{es:"Pasarelas hasta el agua, aseos adaptados, sombra y baño asistido.",en:"Boardwalks to the water, adapted toilets, shade and assisted bathing.",de:"Stege ans Wasser, barrierefreie WCs, Schatten und Badehilfe."},
    services:{es:"Chiringuitos, socorrismo, duchas, hamacas y zona infantil.",en:"Beach bars, lifeguards, showers, loungers and kids area.",de:"Strandbars, Rettungsschwimmer, Duschen, Liegen und Kinderbereich."},
    best:{es:"Madrugar en julio y agosto.",en:"Early in July and August.",de:"Früh im Juli und August."},
    source:"https://www.visitalmunecar.es/blog/playas/san-cristobal-la-china/" },
  "puerta-del-mar": { tags:["accesible","familiar","tranquila"], confirm:["services"],
    desc:{es:"Urbana céntrica y muy concurrida, junto al centro histórico.",en:"Central, busy urban beach by the old town.",de:"Zentraler, belebter Stadtstrand an der Altstadt."},
    parking:{es:"Subterráneo de pago; en superficie, casi imposible en verano.",en:"Paid underground; surface almost impossible in summer.",de:"Kostenpflichtige Tiefgarage; oben im Sommer fast unmöglich."},
    access:{es:"Acceso a nivel, pasarelas, aseos adaptados y baño asistido.",en:"Level access, boardwalks, adapted toilets and assisted bathing.",de:"Ebener Zugang, Stege, barrierefreie WCs und Badehilfe."},
    services:{es:"Socorrismo, duchas, hamacas y zona infantil; chiringuito en arena por confirmar.",en:"Lifeguards, showers, loungers and kids area; beach bar on sand to confirm.",de:"Rettungsschwimmer, Duschen, Liegen und Kinderbereich; Strandbar zu bestätigen."},
    source:"https://www.visitalmunecar.es/blog/playas/playa-puerta-del-mar/" },
  "velilla": { tags:["chiringuito","accesible","familiar","tranquila","aparcamiento"], confirm:[],
    desc:{es:"La urbana más extensa de Almuñécar, baño tranquilo y protegida del poniente.",en:"Almuñécar's longest urban beach, calm bathing, sheltered from west wind.",de:"Almuñécars längster Stadtstrand, ruhiges Baden, vor Westwind geschützt."},
    parking:{es:"Público amplio y subterráneo; calle abundante, zona azul en verano.",en:"Large public and underground parking; plenty on street, blue zone in summer.",de:"Großes öffentliches und Tiefgaragen-Parken; viel Straße, im Sommer Blaue Zone."},
    access:{es:"Pasarelas, aseos adaptados, zona de sombra PMR y sillas anfibias.",en:"Boardwalks, adapted toilets, shaded PRM area and amphibious chairs.",de:"Stege, barrierefreie WCs, Schattenbereich und Amphibienstühle."},
    services:{es:"Chiringuitos y bares, socorrismo, duchas y hamacas.",en:"Beach bars, lifeguards, showers and loungers.",de:"Strandbars, Rettungsschwimmer, Duschen und Liegen."},
    best:{es:"Junio y septiembre, mejor que julio y agosto; llegar por la mañana.",en:"June and September over July–August; arrive in the morning.",de:"Juni und September statt Juli–August; morgens kommen."},
    source:"https://www.visitalmunecar.es/blog/playas/playa-de-velilla/" },
  "tesorillo": { tags:["chiringuito","familiar","tranquila"], confirm:["access","services"],
    desc:{es:"Cala urbana pequeña entre rocas, con atalaya.",en:"Small urban cove between rocks, with a watchtower.",de:"Kleine städtische Bucht zwischen Felsen, mit Wachturm."},
    parking:{es:"Escaso, menos de 50 plazas; zona azul en temporada alta.",en:"Scarce, under 50 spaces; blue zone in high season.",de:"Knapp, unter 50 Plätze; Blaue Zone in der Hochsaison."},
    access:{es:"Fuentes contradictorias sobre acceso adaptado.",en:"Contradictory sources on adapted access.",de:"Widersprüchliche Quellen zum barrierefreien Zugang."},
    services:{es:"Chiringuito, duchas y hamacas; aseos y socorrismo por confirmar.",en:"Beach bar, showers and loungers; toilets and lifeguard to confirm.",de:"Strandbar, Duschen und Liegen; WCs und Rettungsschwimmer zu bestätigen."},
    best:{es:"Antes de las 10:00 o desde las 18:00.",en:"Before 10:00 or from 18:00.",de:"Vor 10:00 oder ab 18:00 Uhr."},
    source:"https://www.visitalmunecar.es/blog/playas/playa-del-tesorillo/" },
  "la-guardia": { tags:["chiringuito","familiar","tranquila"], confirm:["access","services"],
    desc:{es:"Semiurbana extensa entre cultivos y el Peñón, ocupación media.",en:"Long semi-urban beach between fields and the Peñón, medium occupancy.",de:"Langer halbstädtischer Strand zwischen Feldern und dem Peñón."},
    parking:{es:"Parking grande gratuito al llegar al barrio y plazas en calles.",en:"Large free car park at the neighbourhood entrance and street spaces.",de:"Großer kostenloser Parkplatz am Ortseingang und Straßenplätze."},
    access:{es:"Fuentes contradictorias: TUR4all cita punto accesible y baño asistido.",en:"Contradictory sources: TUR4all cites accessible point and assisted bathing.",de:"Widersprüchlich: TUR4all nennt barrierefreien Punkt und Badehilfe."},
    services:{es:"Chiringuitos, socorrismo, duchas y hamacas; aseos por confirmar.",en:"Beach bars, lifeguards, showers and loungers; toilets to confirm.",de:"Strandbars, Rettungsschwimmer, Duschen und Liegen; WCs zu bestätigen."},
    best:{es:"Llegar temprano para aparcar.",en:"Arrive early to park.",de:"Früh kommen zum Parken."},
    source:"https://turismosalobrena.com/es/naturaleza-y-costa-tropical/" },
  "salobrena": { tags:["chiringuito","accesible","familiar"], confirm:["desc"],
    desc:{es:"La más extensa y urbana de Salobreña (La Charca–Salomar, por confirmar).",en:"Salobreña's longest, most urban beach (La Charca–Salomar, to confirm).",de:"Salobreñas längster Stadtstrand (La Charca–Salomar, zu bestätigen)."},
    parking:{es:"Más de 100 plazas; zona azul en el paseo en verano.",en:"Over 100 spaces; blue zone on the promenade in summer.",de:"Über 100 Plätze; Blaue Zone an der Promenade im Sommer."},
    access:{es:"Punto accesible con pasarelas, módulo adaptado y silla anfibia.",en:"Accessible point with boardwalks, adapted module and amphibious chair.",de:"Barrierefreier Punkt mit Stegen, Modul und Amphibienstuhl."},
    services:{es:"Chiringuitos, socorrismo, duchas, aseos y hamacas.",en:"Beach bars, lifeguards, showers, toilets and loungers.",de:"Strandbars, Rettungsschwimmer, Duschen, WCs und Liegen."},
    source:"https://turismosalobrena.com/es/naturaleza-y-costa-tropical/" },
  "poniente-motril": { tags:["chiringuito","accesible","familiar","tranquila"], confirm:[],
    desc:{es:"Urbana extensa y familiar, aguas tranquilas y paseo marítimo.",en:"Long, family urban beach, calm waters and promenade.",de:"Langer Familien-Stadtstrand, ruhiges Wasser und Promenade."},
    parking:{es:"Más de 100 plazas gratuitas junto al paseo; se llena en verano.",en:"Over 100 free spaces by the promenade; fills in summer.",de:"Über 100 kostenlose Plätze an der Promenade; im Sommer voll."},
    access:{es:"Pasarelas anchas, aseos adaptados y dos sillas anfibias.",en:"Wide boardwalks, adapted toilets and two amphibious chairs.",de:"Breite Stege, barrierefreie WCs und zwei Amphibienstühle."},
    services:{es:"Chiringuitos, socorrismo, duchas, hamacas y zona infantil.",en:"Beach bars, lifeguards, showers, loungers and kids area.",de:"Strandbars, Rettungsschwimmer, Duschen, Liegen und Kinderbereich."},
    best:{es:"Antes de las 9:30–10:00 en julio y agosto para aparcar.",en:"Before 9:30–10:00 in July and August to park.",de:"Im Juli und August vor 9:30–10:00 zum Parken."},
    source:"https://motrilturismo.com/es/playas/playa-poniente" },
  "playa-granada": { tags:["chiringuito","accesible","aparcamiento"], confirm:[],
    desc:{es:"Semiurbana junto a zona residencial y golf; pádel-surf y windsurf.",en:"Semi-urban by housing and golf; paddle-surf and windsurf.",de:"Halbstädtisch bei Wohngebiet und Golf; Paddel-Surf und Windsurf."},
    parking:{es:"Dos bolsas de aparcamiento, más de 100 plazas.",en:"Two parking areas, over 100 spaces.",de:"Zwei Parkflächen, über 100 Plätze."},
    access:{es:"Pasarelas con baranda, aseos adaptados y dos sillas anfibias.",en:"Boardwalks with rails, adapted toilets and two amphibious chairs.",de:"Stege mit Geländer, barrierefreie WCs und zwei Amphibienstühle."},
    services:{es:"Chiringuitos en temporada, socorrismo, duchas y alquileres.",en:"Seasonal beach bars, lifeguards, showers and rentals.",de:"Strandbars in der Saison, Rettungsschwimmer, Duschen und Verleih."},
    best:{es:"Aparcar antes de las 10:00 o al atardecer en julio y agosto.",en:"Park before 10:00 or at sunset in July and August.",de:"Im Juli und August vor 10:00 oder bei Sonnenuntergang parken."},
    source:"https://motrilturismo.com/es/playas/playa-granada" },
  "carchuna": { tags:["accesible","aparcamiento"], confirm:["services"],
    desc:{es:"Semiurbana extensa, aguas cristalinas y profundas.",en:"Long semi-urban beach, crystal-clear deep waters.",de:"Langer halbstädtischer Strand, kristallklares tiefes Wasser."},
    parking:{es:"Dos zonas principales, más de 100 plazas.",en:"Two main areas, over 100 spaces.",de:"Zwei Hauptflächen, über 100 Plätze."},
    access:{es:"Dos puntos accesibles en temporada con pasarelas.",en:"Two accessible points in season with boardwalks.",de:"Zwei barrierefreie Punkte in der Saison mit Stegen."},
    services:{es:"Socorrismo, duchas y aseos; chiringuito en la playa por confirmar.",en:"Lifeguards, showers and toilets; beach bar to confirm.",de:"Rettungsschwimmer, Duschen und WCs; Strandbar zu bestätigen."},
    source:"https://motrilturismo.com/es/playas/playa-carchuna" },
  "calahonda-granada": { tags:["accesible","tranquila"], confirm:["services"],
    desc:{es:"Urbana, aguas profundas y transparentes, casi siempre en calma.",en:"Urban, deep clear waters, almost always calm.",de:"Städtisch, tiefes klares Wasser, fast immer ruhig."},
    parking:{es:"Tres zonas, 50–100 plazas.",en:"Three areas, 50–100 spaces.",de:"Drei Flächen, 50–100 Plätze."},
    access:{es:"Pasarelas hasta el baño y aseos adaptados.",en:"Boardwalks to the bathing area and adapted toilets.",de:"Stege zur Badezone und barrierefreie WCs."},
    services:{es:"Socorrismo, duchas, hamacas y zona infantil; chiringuito por confirmar.",en:"Lifeguards, showers, loungers and kids area; beach bar to confirm.",de:"Rettungsschwimmer, Duschen, Liegen und Kinderbereich; Strandbar zu bestätigen."},
    source:"https://motrilturismo.com/es/playas/playa-calahonda" },
  "castell-de-ferro": { tags:["chiringuito","accesible","familiar"], confirm:[],
    desc:{es:"Urbana con paseo marítimo en el núcleo de Castell de Ferro.",en:"Urban with promenade in Castell de Ferro village.",de:"Städtisch mit Promenade im Ort Castell de Ferro."},
    parking:{es:"50–100 plazas; autobús interurbano junto a la playa.",en:"50–100 spaces; intercity bus by the beach.",de:"50–100 Plätze; Überlandbus am Strand."},
    access:{es:"Acceso adaptado, pasarelas, aseos adaptados y apoyo al baño.",en:"Adapted access, boardwalks, adapted toilets and bathing support.",de:"Barrierefreier Zugang, Stege, WCs und Badehilfe."},
    services:{es:"Chiringuitos en el paseo, socorrismo, duchas y zona infantil.",en:"Promenade beach bars, lifeguards, showers and kids area.",de:"Strandbars an der Promenade, Rettungsschwimmer, Duschen und Kinderbereich."},
    best:{es:"Antes de las 10:00 o desde las 18:00.",en:"Before 10:00 or from 18:00.",de:"Vor 10:00 oder ab 18:00 Uhr."},
    source:"https://www.inspain.org/es/granada/gualchos/playas/castell-de-ferro/" },
  "la-mamola": { tags:["chiringuito","familiar","tranquila","aparcamiento"], confirm:["access"],
    desc:{es:"Urbana de arena oscura y aguas tranquilas, con paseo marítimo.",en:"Urban dark-sand beach, calm waters, with promenade.",de:"Städtischer Strand mit dunklem Sand, ruhiges Wasser, Promenade."},
    parking:{es:"Más de 100 plazas; autobús interurbano cerca.",en:"Over 100 spaces; intercity bus nearby.",de:"Über 100 Plätze; Überlandbus in der Nähe."},
    access:{es:"Fuentes contradictorias sobre acceso adaptado.",en:"Contradictory sources on adapted access.",de:"Widersprüchliche Quellen zum barrierefreien Zugang."},
    services:{es:"Chiringuitos en el paseo, socorrismo, duchas y zona infantil.",en:"Promenade beach bars, lifeguards, showers and kids area.",de:"Strandbars an der Promenade, Rettungsschwimmer, Duschen und Kinderbereich."},
    source:"https://www.spain.info/es/playa/mamola/" },
  "melicena": { tags:["chiringuito","accesible","familiar","tranquila"], confirm:[],
    desc:{es:"Tranquila, de arena oscura y ocupación baja.",en:"Quiet, dark sand, low occupancy.",de:"Ruhig, dunkler Sand, wenig besucht."},
    parking:{es:"Menos de 50 plazas en el núcleo; en verano no se estaciona en el paseo.",en:"Under 50 spaces in the village; no promenade parking in summer.",de:"Unter 50 Plätze im Ort; im Sommer kein Parken an der Promenade."},
    access:{es:"Acceso para movilidad reducida en varias fichas.",en:"Reduced-mobility access in several listings.",de:"Zugang für eingeschränkte Mobilität in mehreren Einträgen."},
    services:{es:"Chiringuito, aseos y duchas.",en:"Beach bar, toilets and showers.",de:"Strandbar, WCs und Duschen."},
    best:{es:"Antes de las 10:00 o desde las 18:00.",en:"Before 10:00 or from 18:00.",de:"Vor 10:00 oder ab 18:00 Uhr."},
    source:"https://www.inspain.org/es/granada/sorvilan/playas/melicena/" },
  "la-rabita": { tags:["chiringuito","accesible","familiar"], confirm:[],
    desc:{es:"Urbana de grava frente al pueblo, aguas tranquilas.",en:"Urban gravel beach facing the village, calm waters.",de:"Städtischer Kiesstrand vor dem Ort, ruhiges Wasser."},
    parking:{es:"50–100 plazas en calles del pueblo y zona del paseo.",en:"50–100 spaces on village streets and promenade area.",de:"50–100 Plätze in Ortsstraßen und an der Promenade."},
    access:{es:"Acceso adaptado/PMR en varias fichas.",en:"Adapted/PRM access in several listings.",de:"Barrierefreier Zugang in mehreren Einträgen."},
    services:{es:"Chiringuitos, socorrismo, duchas y zona infantil/deportiva.",en:"Beach bars, lifeguards, showers and kids/sports area.",de:"Strandbars, Rettungsschwimmer, Duschen und Kinder-/Sportbereich."},
    source:"https://www.inspain.org/es/granada/albunol/playas/la-rabita/" },
};

const infoFor = id => BEACH_INFO[id] || { tags: [], confirm: [] };

// Deportes náuticos por playa, solo donde la actividad consta con fuente
// (escuelas/centros en la propia playa o salidas desde ella). Sin spots
// inventados: si no consta, la playa no lleva etiqueta náutica.
const NAUTICAL = {
  "burriana": { activities:["SUP"], source:"https://educare-aventura.com/" },
  "maro": { activities:["SUP"], source:"https://educare-aventura.com/" },
  "cantarrijan": { activities:["buceo"], source:"https://www.buceomarina.com/" },
  "la-herradura": { activities:["windsurf","SUP","buceo"], source:"https://windsurflaherradura.com/",
    orientation:{ es:"Surf: swell ideal SO, O o S; viento offshore N/NE.", en:"Surf: ideal swell SW, W or S; offshore wind N/NE.", de:"Surf: idealer Swell SW, W oder S; Offshore-Wind N/NO." },
    orientationSource:"https://shaperseurope.org/spots/andalucia-mediterranea/la-herradura/" },
  "velilla": { activities:["windsurf"], source:"https://www.turismocostatropical.es/actividades-nauticas/" },
  "playa-granada": { activities:["kitesurf","windsurf","SUP"], source:"https://awa-watersports.com/granada/",
    orientation:{ es:"Funciona con poniente y levante en la misma playa; térmica de poniente de tarde en verano.", en:"Works with both west and east winds on the same beach; afternoon west thermal in summer.", de:"Funktioniert mit West- und Ostwind am selben Strand; nachmittags West-Thermik im Sommer." },
    orientationSource:"https://awa-watersports.com/granada/kitesurf/" },
  "calahonda-granada": { activities:["buceo"], source:"https://www.turismocostatropical.es/actividades-nauticas/" },
  "castell-de-ferro": { activities:["buceo"], source:"https://www.turismocostatropical.es/actividades-nauticas/" },
};
const nauticalFor = id => NAUTICAL[id] || null;

// Puntuación de «mejores hoy» dentro de un tramo: solo semáforo real del
// momento (verde < amarillo < rojo; a igualdad, menos oleaje y viento).
function bestToday(beaches, beachData, limit = 3) {
  const rank = { green: 0, yellow: 1, red: 2 };
  return beaches.filter(b => beachData[b.id])
    .map(b => ({ b, d: beachData[b.id], l: light(beachData[b.id].wave, beachData[b.id].wind, beachData[b.id].sky) }))
    .sort((x, y) => rank[x.l] - rank[y.l] || x.d.wave - y.d.wave || x.d.wind - y.d.wind)
    .slice(0, limit).map(x => x.b.id);
}

// Filtro visitante: texto (nombre/municipio, sin acentos), tramo y etiquetas.
const normTxt = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function filterBeaches(beaches, { query = "", stretch = "costa-tropical", tags = [] } = {}) {
  const q = normTxt(query.trim());
  return beaches.filter(b =>
    stretch === "costa-tropical" &&
    (!q || normTxt(`${b.name} ${b.town}`).includes(q)) &&
    tags.every(tag => tag === "nautica" ? !!nauticalFor(b.id) : infoFor(b.id).tags.includes(tag)));
}

// Búsquedas sin resultado: se registran para saber qué playas agregar.
// Hoy solo en este navegador (localStorage); con servidor central irán a la
// tabla busquedas. Solo término normalizado y conteo, sin datos personales.
const SEARCH_MISS_KEY = "vermar-search-misses";
function recordSearchMiss(storage, term, now = Date.now()) {
  const q = normTxt(String(term || "").trim());
  if (!storage || q.length < 3) return null;
  let list = [];
  try { list = JSON.parse(storage.getItem(SEARCH_MISS_KEY) || "[]"); } catch { list = []; }
  if (!Array.isArray(list)) list = [];
  const found = list.find(x => x && x.term === q);
  if (found) { found.count = (found.count || 1) + 1; found.last = now; }
  else list.push({ term: q, count: 1, last: now });
  list.sort((a, b) => b.count - a.count || b.last - a.last);
  list = list.slice(0, 100);
  try { storage.setItem(SEARCH_MISS_KEY, JSON.stringify(list)); } catch {}
  return list;
}

const T = {
  es: {
    tagline: "¿Cómo está la playa ahora?",
    pilot: "🔴 La Herradura en vivo · resto de cámaras en instalación",
    loading: "Mirando el mar…", camSoon: "Cámara en instalación", camPilot: "Piloto cámara", camLive: "🔴 En vivo", camPrev: "Cámara anterior", camNext: "Cámara siguiente", camOf: (i,n)=>`Cámara ${i} de ${n}`,
    green: "Para bañarse", yellow: "Con cuidado", red: "Mejor no",
    wave: "Oleaje", wind: "Viento", water: "Agua", air: "Aire",
    updated: "Actualizado", stale: "sin refrescar", demoTag: "Para negocios", sponsorTitle: "Tu chiringuito aquí",
    sponsorText: "La gente mira Vermar antes de bajar a la playa. Ese es el momento de aparecer.",
    sponsorBeachTitle: b => `Tu chiringuito frente a ${b} aquí`,
    sponsorBeachText: b => `La gente mira cómo está ${b} antes de bajar. Tu negocio, justo en ese momento.`,
    sponsorCta: "Quiero patrocinar esta playa", sponsorCard: "Tu negocio aquí",
    sponsorMsg: b => `Hola, quiero patrocinar la playa ${b} en Vermar`,
    affiliateMsg: b => `Quiero ser afiliado Vermar en la zona de ${b}`,
    sponsoredBy: "En esta playa", sponsorVisit: "Ver negocio",
    source: "Datos: Open-Meteo Marine y Weather, actualizados cada hora. El semáforo es orientativo, no sustituye la bandera del socorrista.",
    sunrise: "Amanecer", sunset: "Atardecer", share: "Compartir por WhatsApp",
    verdict: { green: "Mar tranquilo. Buen momento para bajar.", yellow: "Hay algo de mar o viento. Baño con cuidado.", red: "Mar movido. Hoy mejor paseo y chiringuito." },
    verdictRain: { yellow: "El mar está tranquilo, pero llueve o va a llover. Baño con cuidado.", red: "Lluvia fuerte o tormenta. Hoy mejor paseo y chiringuito." },
    sky: { clear: "Despejado", cloudy: "Nublado", fog: "Niebla", drizzle: "Llovizna", rain: "Lluvia", storm: "Tormenta", snow: "Nieve" },
    rainNext: p => `lluvia ${p}% próximas horas`,
    verdictCold: { yellow: "El mar está tranquilo, pero hace frío para bañarse.", red: "Hace demasiado frío para bañarse hoy." },
    shareText: (b, s) => `🌊 ${b}: ${s}. Mira cómo está la playa ahora en Vermar`,
    error: "No pudimos mirar el mar ahora. Prueba en unos minutos.",
    cached: "Última lectura guardada",
    sponsorLink: "Para negocios", advertiseHere: "Anúnciate aquí",
    affiliateLink: "¿Conoces tu zona? Sé afiliado Vermar: 30% de lo cobrado →",
    detailSponsor: b => `Tu negocio frente a ${b}: desde ${SPONSOR_TIERS.principal} €/mes →`,
    sponsorPrincipal: "En esta playa", sponsorSecondary: "También aquí", sponsorZone: z => `En ${z}`, sponsorReserve: "Reservar", sponsorSee: "Ver ›",
    whereAreYou: "¿Dónde estás?", changeZone: "cambiar", filters: "Filtros", back: "Volver", searchPh: "Buscar playa o pueblo…", bestToday: "Mejores hoy",
    bestNote: "Según el semáforo de ahora mismo, sin ranking inventado.", comingSoon: "Este tramo aún no tiene playas en Vermar. Estamos empezando por la Costa Tropical.",
    noResults: "Ninguna playa encaja con ese filtro.", moreAbout: "Más sobre esta playa", parking: "Aparcamiento",
    access: "Accesibilidad", services: "Servicios", bestMoment: "Mejor momento", toConfirm: "por confirmar",
    sourceInfo: "Fuente", tags: { nautica: "🌊 Para deportes náuticos", chiringuito: "Con chiringuito", accesible: "Accesible", aparcamiento: "Aparcamiento fácil", tranquila: "Tranquila", familiar: "Familiar", nudista: "Nudista" },
    gusts: "rachas", nautical: "Deportes náuticos", knots: "kn",
    forAthletes: "🌊 Para deportistas", windNow: "Viento ahora", trend: "Próximas horas", rising: "sube", falling: "baja", steady: "estable",
    bestWindow: "Mejor ventana de viento", today: "hoy", tomorrow: "mañana", avg: "media", swell: "Oleaje y periodo", period: "periodo",
    swellDir: "dirección", wetsuit: "Neopreno orientativo", spotOrientation: "Orientación del spot",
    nextDays: "Próximos días", forecastTap: "Toca un día para verlo en detalle", forecastCalm: "Tramo más calmado", forecastRough: "Día movido; tramo menos ventoso", forecastWindy: "Tramo con más viento", forecastWavy: "Tramo con más oleaje", forecastFor: sport => `Para ${sport}`, forecastWindMax: "Viento máx.", forecastNote: "Máximos del día según el modelo Open-Meteo. Orientativo: el semáforo de hoy manda.",
    modelNote: "Modelo Open-Meteo, no medición local en la playa. Comprueba el parte y las condiciones antes de entrar.",
    suit: { none:"sin neopreno o lycra", shorty:"shorty 2 mm", s32:"3/2 mm", s43:"4/3 mm y botas", s54:"5/4 mm, botas y capucha según frío", s65:"6/5 mm, botas, guantes y capucha" },
    alertTitle: "No te pierdas cuando el mar esté brutal",
    alertText: "Windsurf, surf o algo de eso: activa las alertas y te avisamos primero, máximo una al día y solo si está brutal.",
    alertZone: "Toda la Costa Tropical", alertWait: "Activar alertas",
    alertDismiss: "Ahora no", alertOff: "Desactivar alertas",
    alertOn: "Alertas activadas. Te avisamos cuando el mar esté brutal.",
    alertDenied: "Permiso denegado. Activa las notificaciones de Vermar en los ajustes del navegador.",
    alertError: "No pudimos activar las alertas. Prueba en unos minutos.",
    alertUnsupported: "Este navegador no admite notificaciones push.",
    alertIos: "En iPhone: añade Vermar a la pantalla de inicio y abre la app para activar alertas.",
    alertLink: "🔔 Alertas", bizLink: "Acceso negocios", alertClose: "Cerrar",
    alertSubscribedTitle: "Alertas activadas",
    alertSubscribedText: (sport, place) => `Te avisamos cuando el mar esté brutal para ${sport} en ${place}, máximo una al día. Puedes darlas de baja cuando quieras.`,
    alertOffDone: "Alertas desactivadas. Ya no te avisaremos.",
    alertOffError: "No pudimos desactivarlas. Prueba en unos minutos.",
    sports: { windsurf:"windsurf", kitesurf:"kitesurf", surf:"surf", sup:"SUP", buceo:"buceo" },
  },
  en: {
    tagline: "How is the beach right now?",
    pilot: "🔴 La Herradura live now · more cameras being installed",
    loading: "Checking the sea…", camSoon: "Camera coming", camPilot: "Camera pilot", camLive: "🔴 Live", camPrev: "Previous camera", camNext: "Next camera", camOf: (i,n)=>`Camera ${i} of ${n}`,
    green: "Good for a swim", yellow: "Take care", red: "Better not",
    wave: "Waves", wind: "Wind", water: "Water", air: "Air",
    updated: "Updated", stale: "not refreshed", demoTag: "For businesses", sponsorTitle: "Your beach bar here",
    sponsorText: "People check Vermar before heading to the beach. That is the moment to show up.",
    sponsorBeachTitle: b => `Your beach bar by ${b} here`,
    sponsorBeachText: b => `People check how ${b} looks before heading down. Your business, right at that moment.`,
    sponsorCta: "I want to sponsor this beach", sponsorCard: "Your business here",
    sponsorMsg: b => `Hello, I want to sponsor ${b} beach on Vermar`,
    affiliateMsg: b => `I want to be a Vermar affiliate in the ${b} area`,
    sponsoredBy: "At this beach", sponsorVisit: "Visit business",
    source: "Data: Open-Meteo Marine and Weather, updated hourly. The traffic light is guidance only, it does not replace the lifeguard flag.",
    sunrise: "Sunrise", sunset: "Sunset", share: "Share on WhatsApp",
    verdict: { green: "Calm sea. Good time to go down.", yellow: "Some waves or wind. Swim with care.", red: "Rough sea. Today: a walk and the beach bar." },
    verdictRain: { yellow: "The sea is calm, but it is raining or about to rain. Swim with care.", red: "Heavy rain or storm. Today: a walk and the beach bar." },
    sky: { clear: "Clear", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", storm: "Storm", snow: "Snow" },
    rainNext: p => `rain ${p}% in the next hours`,
    verdictCold: { yellow: "The sea is calm, but it is cold for a swim.", red: "It is too cold for a swim today." },
    shareText: (b, s) => `🌊 ${b}: ${s}. See how the beach looks right now on Vermar`,
    error: "We could not check the sea right now. Try again in a few minutes.",
    cached: "Last saved reading",
    sponsorLink: "For businesses", advertiseHere: "Advertise here",
    affiliateLink: "Know your area? Be a Vermar affiliate: 30% of what is collected →",
    detailSponsor: b => `Your business by ${b}: from €${SPONSOR_TIERS.principal}/month →`,
    sponsorPrincipal: "At this beach", sponsorSecondary: "Also here", sponsorZone: z => `In ${z}`, sponsorReserve: "Book", sponsorSee: "View ›",
    whereAreYou: "Where are you?", changeZone: "change", filters: "Filters", back: "Back", searchPh: "Search beach or town…", bestToday: "Best today",
    bestNote: "By the current traffic light, no invented ranking.", comingSoon: "This stretch has no beaches on Vermar yet. We are starting with the Costa Tropical.",
    noResults: "No beach matches that filter.", moreAbout: "More about this beach", parking: "Parking",
    access: "Accessibility", services: "Services", bestMoment: "Best moment", toConfirm: "to confirm",
    sourceInfo: "Source", tags: { nautica: "🌊 For water sports", chiringuito: "Beach bar", accesible: "Accessible", aparcamiento: "Easy parking", tranquila: "Quiet", familiar: "Family", nudista: "Naturist" },
    gusts: "gusts", nautical: "Water sports", knots: "kn",
    forAthletes: "🌊 For water sports", windNow: "Wind now", trend: "Next hours", rising: "rising", falling: "falling", steady: "steady",
    bestWindow: "Best wind window", today: "today", tomorrow: "tomorrow", avg: "average", swell: "Waves and period", period: "period",
    swellDir: "direction", wetsuit: "Indicative wetsuit", spotOrientation: "Spot orientation",
    nextDays: "Next days", forecastTap: "Tap a day to see it in detail", forecastCalm: "Calmest stretch", forecastRough: "Rough day; least windy stretch", forecastWindy: "Windiest stretch", forecastWavy: "Stretch with the biggest waves", forecastFor: sport => `For ${sport}`, forecastWindMax: "Wind max.", forecastNote: "Daily maximums from the Open-Meteo model. Guidance only: today’s traffic light comes first.",
    modelNote: "Open-Meteo model, not a local measurement at the beach. Check the forecast and conditions before going in.",
    suit: { none:"no wetsuit or a lycra top", shorty:"2 mm shorty", s32:"3/2 mm", s43:"4/3 mm and boots", s54:"5/4 mm, boots and hood if cold", s65:"6/5 mm, boots, gloves and hood" },
    alertTitle: "Don’t miss it when the sea is epic",
    alertText: "Windsurfing, surfing or something like that: turn on alerts and we tell you first, at most one a day and only when it is epic.",
    alertZone: "All of Costa Tropical", alertWait: "Turn on alerts",
    alertDismiss: "Not now", alertOff: "Turn off alerts",
    alertOn: "Alerts on. We will tell you when the sea is epic.",
    alertDenied: "Permission denied. Allow Vermar notifications in your browser settings.",
    alertError: "We could not turn on alerts. Try again in a few minutes.",
    alertUnsupported: "This browser does not support push notifications.",
    alertIos: "On iPhone: add Vermar to your home screen and open the app to turn on alerts.",
    alertLink: "🔔 Alerts", bizLink: "Business access", alertClose: "Close",
    alertSubscribedTitle: "Alerts on",
    alertSubscribedText: (sport, place) => `We tell you when the sea is epic for ${sport} at ${place}, at most once a day. You can turn them off whenever you want.`,
    alertOffDone: "Alerts off. We will not notify you anymore.",
    alertOffError: "We could not turn them off. Try again in a few minutes.",
    sports: { windsurf:"windsurfing", kitesurf:"kitesurfing", surf:"surfing", sup:"SUP", buceo:"diving" },
  },
  de: {
    tagline: "Wie ist der Strand gerade?",
    pilot: "🔴 La Herradura jetzt live · weitere Kameras in Installation",
    loading: "Wir schauen aufs Meer…", camSoon: "Kamera kommt", camPilot: "Kamera-Pilot", camLive: "🔴 Live", camPrev: "Vorherige Kamera", camNext: "Nächste Kamera", camOf: (i,n)=>`Kamera ${i} von ${n}`,
    green: "Gut zum Baden", yellow: "Vorsicht", red: "Lieber nicht",
    wave: "Wellen", wind: "Wind", water: "Wasser", air: "Luft",
    updated: "Aktualisiert", stale: "nicht aktualisiert", demoTag: "Für Betriebe", sponsorTitle: "Ihre Strandbar hier",
    sponsorText: "Die Leute schauen auf Vermar, bevor sie an den Strand gehen. Genau dann müssen Sie sichtbar sein.",
    sponsorBeachTitle: b => `Ihre Strandbar bei ${b} hier`,
    sponsorBeachText: b => `Die Leute schauen, wie es in ${b} aussieht, bevor sie runtergehen. Ihr Geschäft, genau in diesem Moment.`,
    sponsorCta: "Ich möchte diesen Strand sponsern", sponsorCard: "Ihr Betrieb hier",
    sponsorMsg: b => `Hallo, ich möchte den Strand ${b} auf Vermar sponsern`,
    affiliateMsg: b => `Ich möchte Vermar-Partner in der Zone ${b} werden`,
    sponsoredBy: "An diesem Strand", sponsorVisit: "Geschäft ansehen",
    source: "Daten: Open-Meteo Marine und Weather, stündlich aktualisiert. Die Ampel ist nur eine Orientierung und ersetzt nicht die Flagge der Rettungsschwimmer.",
    sunrise: "Sonnenaufgang", sunset: "Sonnenuntergang", share: "Per WhatsApp teilen",
    verdict: { green: "Ruhiges Meer. Gute Zeit, um runterzugehen.", yellow: "Etwas Wellengang oder Wind. Vorsichtig baden.", red: "Bewegtes Meer. Heute lieber Spaziergang und Strandbar." },
    verdictRain: { yellow: "Das Meer ist ruhig, aber es regnet oder wird regnen. Vorsichtig baden.", red: "Starker Regen oder Gewitter. Heute lieber Spaziergang und Strandbar." },
    sky: { clear: "Klar", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", storm: "Gewitter", snow: "Schnee" },
    rainNext: p => `Regen ${p}% in den nächsten Stunden`,
    verdictCold: { yellow: "Das Meer ist ruhig, aber es ist kalt zum Baden.", red: "Heute ist es zu kalt zum Baden." },
    shareText: (b, s) => `🌊 ${b}: ${s}. Schau dir an, wie der Strand gerade ist, auf Vermar`,
    error: "Wir konnten das Meer gerade nicht prüfen. Bitte in ein paar Minuten erneut versuchen.",
    cached: "Letzte gespeicherte Messung",
    sponsorLink: "Für Betriebe", advertiseHere: "Hier werben",
    affiliateLink: "Kennen Sie Ihre Zone? Vermar-Partner werden: 30 % vom Eingezogenen →",
    detailSponsor: b => `Ihr Betrieb bei ${b}: ab ${SPONSOR_TIERS.principal} €/Monat →`,
    sponsorPrincipal: "An diesem Strand", sponsorSecondary: "Auch hier", sponsorZone: z => `In ${z}`, sponsorReserve: "Reservieren", sponsorSee: "Ansehen ›",
    whereAreYou: "Wo sind Sie?", changeZone: "ändern", filters: "Filter", back: "Zurück", searchPh: "Strand oder Ort suchen…", bestToday: "Heute am besten",
    bestNote: "Nach der aktuellen Ampel, kein erfundenes Ranking.", comingSoon: "Dieser Abschnitt hat noch keine Strände auf Vermar. Wir starten mit der Costa Tropical.",
    noResults: "Kein Strand passt zu diesem Filter.", moreAbout: "Mehr über diesen Strand", parking: "Parken",
    access: "Barrierefreiheit", services: "Service", bestMoment: "Bester Moment", toConfirm: "zu bestätigen",
    sourceInfo: "Quelle", tags: { nautica: "🌊 Für Wassersport", chiringuito: "Strandbar", accesible: "Barrierefrei", aparcamiento: "Leichtes Parken", tranquila: "Ruhig", familiar: "Familie", nudista: "FKK" },
    gusts: "Böen", nautical: "Wassersport", knots: "kn",
    forAthletes: "🌊 Für Wassersportler", windNow: "Wind jetzt", trend: "Nächste Stunden", rising: "steigt", falling: "fällt", steady: "stabil",
    bestWindow: "Bestes Windfenster", today: "heute", tomorrow: "morgen", avg: "im Mittel", swell: "Wellen und Periode", period: "Periode",
    swellDir: "Richtung", wetsuit: "Neopren als Orientierung", spotOrientation: "Spot-Ausrichtung",
    nextDays: "Nächste Tage", forecastTap: "Tag antippen für Details", forecastCalm: "Ruhigster Abschnitt", forecastRough: "Bewegter Tag; am wenigsten Wind", forecastWindy: "Abschnitt mit dem meisten Wind", forecastWavy: "Abschnitt mit den größten Wellen", forecastFor: sport => `Für ${sport}`, forecastWindMax: "Wind max.", forecastNote: "Tagesmaxima aus dem Open-Meteo-Modell. Nur Orientierung: Die Ampel von heute zählt.",
    modelNote: "Open-Meteo-Modell, keine lokale Messung am Strand. Vor dem Reingehen Vorhersage und Bedingungen prüfen.",
    suit: { none:"kein Neopren oder Lycra", shorty:"2-mm-Shorty", s32:"3/2 mm", s43:"4/3 mm und Schuhe", s54:"5/4 mm, Schuhe und Haube bei Kälte", s65:"6/5 mm, Schuhe, Handschuhe und Haube" },
    alertTitle: "Nicht verpassen, wenn das Meer brutal ist",
    alertText: "Windsurfen, Surfen oder so etwas: Alerts aktivieren, wir melden uns zuerst, höchstens eine pro Tag und nur wenn es brutal ist.",
    alertZone: "Gesamte Costa Tropical", alertWait: "Alerts aktivieren",
    alertDismiss: "Nicht jetzt", alertOff: "Alerts deaktivieren",
    alertOn: "Alerts aktiviert. Wir melden uns, wenn das Meer brutal ist.",
    alertDenied: "Erlaubnis verweigert. Vermar-Benachrichtigungen in den Browser-Einstellungen erlauben.",
    alertError: "Alerts konnten nicht aktiviert werden. Bitte in ein paar Minuten erneut versuchen.",
    alertUnsupported: "Dieser Browser unterstützt keine Push-Benachrichtigungen.",
    alertIos: "Auf dem iPhone: Vermar zum Home-Bildschirm hinzufügen und die App öffnen, um Alerts zu aktivieren.",
    alertLink: "🔔 Alerts", bizLink: "Zugang für Betriebe", alertClose: "Schließen",
    alertSubscribedTitle: "Alerts aktiviert",
    alertSubscribedText: (sport, place) => `Wir melden uns, wenn das Meer für ${sport} in ${place} brutal ist, höchstens einmal pro Tag. Sie können die Alerts jederzeit deaktivieren.`,
    alertOffDone: "Alerts deaktiviert. Wir melden uns nicht mehr.",
    alertOffError: "Wir konnten die Alerts nicht deaktivieren. Bitte in ein paar Minuten erneut versuchen.",
    sports: { windsurf:"Windsurfen", kitesurf:"Kitesurfen", surf:"Surfen", sup:"SUP", buceo:"Tauchen" },
  },
};

let stretchChosen = typeof localStorage !== "undefined" && !!localStorage.getItem("vermar-stretch");
let stretch = (typeof localStorage !== "undefined" && localStorage.getItem("vermar-stretch")) || "costa-tropical";
let zonePickerOpen = !stretchChosen;
let filtersOpen = false;
let query = ""; const activeTags = new Set();
let lang = (typeof localStorage !== "undefined" && localStorage.getItem("vermar-lang")) || "es";
let openDetailId = null;
let data = {};
const staleIds = new Set(); // playas que se ven desde caché, aún sin refrescar
const CACHE_KEY = "vermar-cache-v1";

// Cielo Open-Meteo (weather_code WMO) en categorías de bañista.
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
const SKY_ICON = { clear: "☀️", cloudy: "☁️", fog: "🌫️", drizzle: "🌦️", rain: "🌧️", storm: "⛈️", snow: "🌨️" };
// ¿La lluvia es la que degrada? skyInfo: {kind, code, precip (mm), rainProb (%)}
// o el kind suelto. Sin datos de cielo, el semáforo de mar/viento manda solo.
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
// Aire frío también manda: <16 °C máximo amarillo, <12 °C rojo, aunque el
// mar esté perfecto. Sol despejado y cálido (>=22 °C) solo compensa una
// probabilidad de lluvia sin lluvia real; nunca tapa mar peligroso,
// tormenta, lluvia real ni frío.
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

// Viento para náutica: nudos y rumbo cardinal (dirección de donde viene).
const knots = kmh => Number.isFinite(kmh) ? kmh / 1.852 : null;
const COMPASS = { es:["N","NE","E","SE","S","SO","O","NO"], en:["N","NE","E","SE","S","SW","W","NW"], de:["N","NO","O","SO","S","SW","W","NW"] };
function compass(deg, langCode = "es") {
  if (!Number.isFinite(deg)) return null;
  const pts = COMPASS[langCode] || COMPASS.es;
  return pts[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
}

// Tendencia y mejor ventana desde la previsión horaria de viento (km/h).
function windTrend(hourly, nowIso) {
  if (!Array.isArray(hourly) || !hourly.length) return null;
  const now = hourly.find(h => h.time >= nowIso) || hourly[0];
  const next = hourly.filter(h => h.time > now.time).slice(0, 6);
  if (!next.length || !Number.isFinite(now.wind)) return null;
  const peak = next.reduce((a, h) => h.wind > a.wind ? h : a, next[0]);
  const delta = knots(peak.wind) - knots(now.wind);
  return { direction: delta >= 2 ? "rising" : (knots(next[next.length - 1].wind) - knots(now.wind) <= -2 ? "falling" : "steady"),
    peakTime: peak.time.slice(11, 16), peakKn: knots(peak.wind), points: [now, ...next.filter((_, i) => i === 2 || i === 5)] };
}
function bestWindWindow(hourly, nowIso, sunrise, sunset) {
  if (!Array.isArray(hourly) || !hourly.length) return null;
  const day = nowIso.slice(0, 10);
  const windows = [];
  for (let i = 0; i + 2 < hourly.length; i++) {
    const pts = hourly.slice(i, i + 3), first = pts[0];
    const hh = first.time.slice(11, 16), endH = String(Number(hh.slice(0, 2)) + 3).padStart(2, "0") + ":00";
    if (first.time < nowIso.slice(0, 13) + ":00") continue;
    if (sunrise && hh < sunrise) continue;
    if (sunset && endH > sunset) continue;
    if (!pts.every(h => Number.isFinite(h.wind))) continue;
    windows.push({ date: first.time.slice(0, 10), start: hh, end: endH,
      avgKn: knots(pts.reduce((a, h) => a + h.wind, 0) / 3),
      gustKn: knots(Math.max(...pts.map(h => h.gust || 0))), dir: pts[1].dir });
  }
  const today = windows.filter(w => w.date === day);
  const pool = today.length ? today : windows;
  if (!pool.length) return null;
  const best = pool.reduce((a, w) => w.avgKn > a.avgKn ? w : a, pool[0]);
  return { ...best, when: best.date === day ? "today" : "tomorrow" };
}
function wetsuitFor(waterC) {
  if (!Number.isFinite(waterC)) return null;
  if (waterC >= 24) return "none"; if (waterC >= 21) return "shorty";
  if (waterC >= 18) return "s32"; if (waterC >= 15) return "s43";
  if (waterC >= 12) return "s54"; return "s65";
}

// Tramos de un día futuro, siempre con luz: ventana completa de 3 h entre
// amanecer y atardecer. Sin amanecer/atardecer no se inventa una ventana:
// en diciembre, 17:00–20:00 ya es de noche. El tramo depende de la
// intención: baño = más calmado; windsurf/kite = más viento; surf = más
// oleaje; SUP/buceo = más calmado. Nada de «mejor» genérico.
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
const calmWindow = (hourly, date, sunrise, sunset) =>
  dayWindow(hourly, date, sunrise, sunset, "calm");
function sportWindowMode(sport) {
  const sp = String(sport || "").toLowerCase();
  if (sp === "surf") return "wavy";
  if (sp === "windsurf" || sp === "kitesurf") return "windy";
  return "calm"; // SUP y buceo buscan calma, como el baño
}

// Pronóstico próximos días: máximos diarios de Open-Meteo, sin hoy (hoy manda
// en el detalle) y con el mismo semáforo que el momento actual. Cada día
// guarda los tres tramos con luz para elegir según la intención al tocarlo.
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

// Normaliza los dos huecos de una playa. Acepta el formato viejo (un solo
// objeto = principal). Si el principal es exclusivo ocupa también el hueco
// secundario y bloquea a cualquier otro negocio en esa playa.
function sponsorsFor(id, sponsors = SPONSORS) {
  const raw = sponsors && sponsors[id];
  if (!raw) return { principal: null, secundario: null, exclusivo: false };
  const principal = raw.name ? raw : (raw.principal || null);
  let secundario = raw.name ? null : (raw.secundario || null);
  const exclusivo = !!(raw.exclusivo || (principal && (principal.exclusivo || principal.tier === "exclusivo")));
  if (exclusivo && principal)
    secundario = { ...principal, text: principal.secondaryText || principal.text, exclusivoSlot: true };
  return { principal, secundario, exclusivo };
}
const sponsorFor = (id, sponsors = SPONSORS) => sponsorsFor(id, sponsors).principal;

function sponsorWhatsAppUrl(beach, langCode = lang) {
  const t = T[langCode] || T.es;
  return `https://wa.me/${SPONSOR_WHATSAPP}?text=${encodeURIComponent(t.sponsorMsg(beach.name))}`;
}

function affiliateWhatsAppUrl(beach, langCode = lang) {
  const t = T[langCode] || T.es;
  return `https://wa.me/${SPONSOR_WHATSAPP}?text=${encodeURIComponent(t.affiliateMsg(beach.name))}`;
}

// Alertas náuticas con push web de verdad: permiso Notification +
// suscripción Push API con VAPID contra el backend vermar-push.
const ALERT_SPORTS = ["windsurf", "kitesurf", "surf", "sup", "buceo"];
const ALERT_KEY = "vermar-alert";
const PUSH_API = typeof location !== "undefined" && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
  ? "http://localhost:8787" : "https://vermar-push.onrender.com";
const urlBase64ToUint8Array = base64 => {
  const padding = "=".repeat((4 - base64.length % 4) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
};
const pushSupported = () => typeof window !== "undefined" &&
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIosNotInstalled = () => typeof navigator !== "undefined" &&
  /iPad|iPhone|iPod/.test(navigator.userAgent) &&
  !(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) &&
  !navigator.standalone;
async function subscribePush(sport, beachId) {
  const reg = await navigator.serviceWorker.register("sw.js");
  await navigator.serviceWorker.ready;
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("denied");
  const { publicKey } = await (await fetch(PUSH_API + "/api/vapid-public-key")).json();
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({
    userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
  const r = await fetch(PUSH_API + "/api/subscribe", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON(), sport, beachId, lang }) });
  if (!r.ok) throw new Error("backend " + r.status);
  return sub.endpoint;
}
async function unsubscribePush() {
  const reg = await navigator.serviceWorker.getRegistration("sw.js");
  const sub = reg && await reg.pushManager.getSubscription();
  if (sub) {
    await fetch(PUSH_API + "/api/unsubscribe", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
    await sub.unsubscribe();
  }
}
async function currentPushSubscription() {
  if (!pushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration("sw.js");
    return reg ? await reg.pushManager.getSubscription() : null;
  } catch { return null; }
}
function loadAlertPref(storage) {
  try {
    const raw = storage && storage.getItem(ALERT_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (!p || typeof p !== "object") return null;
    if (!p.dismissed && !p.saved && !ALERT_SPORTS.includes(p.sport)) return null;
    return { sport: ALERT_SPORTS.includes(p.sport) ? p.sport : null, beachId: p.beachId || null, dismissed: !!p.dismissed, saved: !!p.saved, subscribed: !!p.subscribed };
  } catch { return null; }
}
// ?alertas=1 fuerza el popup para probar/compartir, aunque esté descartado
// en este navegador, sin borrar ni tocar la preferencia guardada.
const alertPopupForced = search => {
  try { return new URLSearchParams(search || "").get("alertas") === "1"; } catch { return false; }
};
const shouldShowAlertPopup = (pref, forced = false) =>
  forced || !pref || (!pref.dismissed && !pref.saved);
function saveAlertPref(storage, pref) {
  try { if (storage) storage.setItem(ALERT_KEY, JSON.stringify(pref)); } catch { /* sin almacenamiento: la web sigue */ }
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
    fetchJson(`https://marine-api.open-meteo.com/v1/marine?latitude=${b.lat}&longitude=${b.lon}&current=wave_height,wave_direction,wave_period,sea_surface_temperature,swell_wave_height,swell_wave_direction,swell_wave_period&hourly=wave_height&daily=wave_height_max&forecast_days=6&timezone=Europe%2FMadrid`, opts),
    fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${b.lat}&longitude=${b.lon}&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,weather_code,precipitation,rain&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m,precipitation_probability,precipitation&forecast_days=6&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,weather_code,precipitation_probability_max&timezone=Europe%2FMadrid`, opts),
  ]);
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
      if (d && Number.isFinite(d.wave) && Number.isFinite(d.wind) && d.time && d.sky && typeof d.sky === "object") clean[b.id] = d;
    }
    return Object.keys(clean).length ? { savedAt: parsed.savedAt || null, data: clean } : null;
  } catch { return null; }
}

function saveCache(storage, beachData, savedAt = new Date().toISOString()) {
  try {
    if (storage) storage.setItem(CACHE_KEY, JSON.stringify({ savedAt, data: beachData }));
  } catch { /* almacenamiento lleno o bloqueado: la web sigue sin caché */ }
}

// Caché backend generalizada: una llamada a nuestra API (vermar-push)
// en vez de 46 a Open-Meteo por cliente. Timeout corto a propósito: si el
// backend está frío (Render Free duerme), no se bloquea la web; se cae al
// método directo por playa y la petición abortada igual recalienta la
// caché del servidor para el siguiente visitante.
const validBeachData = d => !!(d && Number.isFinite(d.wave) && Number.isFinite(d.wind)
  && d.time && d.sky && typeof d.sky === "object");
async function fetchCachedBeaches(opts = {}) {
  const payload = await fetchJson(`${PUSH_API}/api/beaches`, {
    fetchImpl: opts.fetchImpl, sleepImpl: opts.sleepImpl,
    retries: 0, timeout: opts.timeout ?? 3500,
  });
  if (!payload || typeof payload !== "object" || !payload.beaches) throw new Error("respuesta sin playas");
  const data = {};
  for (const b of BEACHES) if (validBeachData(payload.beaches[b.id])) data[b.id] = payload.beaches[b.id];
  if (!Object.keys(data).length) throw new Error("respuesta sin playas válidas");
  return { data, fetchedAt: payload.fetchedAt || null, stale: !!payload.stale };
}
// Siembra: la cuota de Open-Meteo es por IP y la de Render es compartida,
// así que el cliente que tuvo que ir directo deja el resultado completo en
// la caché backend para los siguientes. Fire-and-forget, nunca bloquea.
async function seedBackendCache(beachData, opts = {}) {
  if (!BEACHES.every(b => validBeachData(beachData[b.id]))) return false;
  try {
    const fetchImpl = opts.fetchImpl || fetch;
    const r = await fetchImpl(`${PUSH_API}/api/beaches/seed`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fetchedAt: new Date().toISOString(), beaches: beachData }),
      keepalive: true,
    });
    return !!r.ok;
  } catch { return false; }
}
// ¿La caché backend ya tiene dato fresco? Chequeo barato vía /health para
// no sembrar (payload grande) ni pedir las 22 playas restantes en un
// detalle cuando otro visitante ya la calentó. Si /health falla o tarda
// (cold start de Render), se asume que hace falta sembrar: el servidor
// igual rechaza la siembra si ya hay dato fresco.
async function backendCacheFresh(opts = {}) {
  try {
    const fetchImpl = opts.fetchImpl || fetch;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), opts.timeout ?? 3500) : null;
    try {
      const r = await fetchImpl(`${PUSH_API}/health`, ctrl ? { signal: ctrl.signal } : undefined);
      if (!r.ok) return false;
      const h = await r.json();
      return !!(h && h.beachesCache && h.beachesCache.fresh);
    } finally { if (timer) clearTimeout(timer); }
  } catch { return false; }
}
// El modelo se actualiza cada hora: una caché de menos de 30 min con todas
// las playas pedidas no se vuelve a pedir (46 llamadas menos por visita).
const CACHE_TTL_MS = 30 * 60 * 1000;
function cacheFresh(cached, ids, now = Date.now()) {
  if (!cached || !cached.savedAt || !ids.length) return false;
  const age = now - Date.parse(cached.savedAt);
  return age >= 0 && age < CACHE_TTL_MS && ids.every(id => cached.data[id]);
}

if (typeof module !== "undefined") module.exports = { light, skyFor, rainLevel, coldLevel, SKY_ICON, knots, compass, BEACHES, BEACH_INFO, infoFor, NAUTICAL, nauticalFor, bestToday, windTrend, bestWindWindow, wetsuitFor, buildForecast, calmWindow, dayWindow, sportWindowMode, filterBeaches, normTxt, SPONSORS, SPONSOR_TIERS, SPONSOR_TIERS_NORMAL, sponsorsFor, ZONES, ZONE_SPONSORS, ZONE_PACK_DISCOUNT, zonePackPrice, zoneForBeach, zoneSponsorForBeach, STREAMS, streamFor, STREAM_THUMB_IDS, thumbForBeach, CAMERAS, camerasFor, cameraAt, streamForCamera, principalForCamera, youtubeThumb, SPONSOR_WHATSAPP, COAST_STRETCHES, AFFILIATE_ZONES, affiliateZones, sponsorFor, sponsorWhatsAppUrl, affiliateWhatsAppUrl, recordSearchMiss, SEARCH_MISS_KEY, ALERT_SPORTS, ALERT_KEY, PUSH_API, urlBase64ToUint8Array, loadAlertPref, saveAlertPref, shouldShowAlertPopup, alertPopupForced, sponsorTextFor, T, fetchJson, fetchBeach, fetchCachedBeaches, seedBackendCache, backendCacheFresh, validBeachData, loadCache, saveCache, cacheFresh, CACHE_KEY, beachPath, beachRouteSlug, beachIdFromPath, beachIdFromHash };

const fmt = (n, d = 1) => n == null ? "—" : n.toFixed(d).replace(".", lang === "en" ? "." : ",");

function render() {
  const t = T[lang];
  document.documentElement.lang = lang;
  for (const [id, key] of [["tagline","tagline"],["pilot","pilot"],["source","source"],["sponsorLink","sponsorLink"],["advertiseLink","advertiseHere"],["alertsLink","alertLink"],["bizLink","bizLink"]])
    document.getElementById(id).textContent = t[key];
  document.querySelectorAll(".langs button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));
  const alertsLink = document.getElementById("alertsLink");
  if (alertsLink) alertsLink.onclick = () => maybeShowAlertPopup(null, true);
  const backLabel = document.getElementById("backLabel");
  if (backLabel) { backLabel.textContent = t.back; document.getElementById("close").setAttribute("aria-label", t.back); }

  // Selector de tramo explícito y humano, recuerda la elección. Sin geolocalización.
  const stretchName = st => (st.name && (st.name[lang] || st.name.es)) || st.id;
  const currentStretch = COAST_STRETCHES.find(st => st.id === stretch);
  document.getElementById("zoneBar").innerHTML = zonePickerOpen
    ? `<p class="where">${t.whereAreYou}</p><div class="chiprow">${COAST_STRETCHES
        .filter(st => st.id !== "siguientes-tramos")
        .map(st => `<button class="chip${st.id === stretch ? " on" : ""}" data-stretch="${st.id}">${esc(stretchName(st))}</button>`).join("")}</div>`
    : `<button class="zone-current" id="zoneCurrent">📍 ${esc(stretchName(currentStretch))} · <span>${t.changeZone}</span></button>`;
  document.querySelectorAll("[data-stretch]").forEach(c => c.onclick = () => {
    stretch = c.dataset.stretch; stretchChosen = true; zonePickerOpen = false;
    localStorage.setItem("vermar-stretch", stretch); render();
  });
  const zoneCurrent = document.getElementById("zoneCurrent");
  if (zoneCurrent) zoneCurrent.onclick = () => { zonePickerOpen = true; render(); };
  const search = document.getElementById("search");
  search.placeholder = t.searchPh; if (search.value !== query) search.value = query;
  const filtersBtn = document.getElementById("filtersBtn");
  filtersBtn.textContent = `${t.filters}${activeTags.size ? ` (${activeTags.size})` : ""} ${filtersOpen ? "▴" : "▾"}`;
  filtersBtn.setAttribute("aria-expanded", String(filtersOpen));
  filtersBtn.classList.toggle("on", activeTags.size > 0);
  filtersBtn.onclick = () => { filtersOpen = !filtersOpen; render(); };
  const tagRow = document.getElementById("tagRow");
  tagRow.hidden = !filtersOpen;
  tagRow.innerHTML = Object.keys(t.tags)
    .map(tag => `<button class="chip small${activeTags.has(tag) ? " on" : ""}" data-tag="${tag}">${t.tags[tag]}</button>`).join("");
  document.querySelectorAll("[data-tag]").forEach(c => c.onclick = () => {
    const activatingNautical = c.dataset.tag === "nautica" && !activeTags.has("nautica");
    activeTags.has(c.dataset.tag) ? activeTags.delete(c.dataset.tag) : activeTags.add(c.dataset.tag);
    render();
    if (activatingNautical) maybeShowAlertPopup(null);
  });

  const grid = document.getElementById("grid");
  if (stretch !== "costa-tropical") {
    document.getElementById("bestBox").innerHTML = ""; const zb=document.getElementById("zoneSponsorBox"); if(zb)zb.innerHTML="";
    grid.innerHTML = `<p class="loading">${t.comingSoon}</p>`; return;
  }
  if (!Object.keys(data).length) { grid.innerHTML = `<p class="loading">${t.loading}</p>`; return; }
  // Franjas de patrocinador de zona: solo zonas con patrocinador real.
  const zoneBox = document.getElementById("zoneSponsorBox");
  if (zoneBox) zoneBox.innerHTML = ZONES.filter(z => ZONE_SPONSORS[z.id]).map(z => {
    const sp = ZONE_SPONSORS[z.id];
    const inner = `${sp.photo || sp.logo ? `<img class="zone-strip-img" src="${esc(sp.photo || sp.logo)}" alt="" loading="lazy">` : ""}<span class="zone-strip-txt"><small>${esc(t.sponsorZone(z.name))}</small><strong>${esc(sp.name)}</strong>${sp.category ? `<span>${esc(sp.category)}</span>` : ""}</span>${sp.url ? `<span class="zone-strip-cta">${t.sponsorSee}</span>` : ""}`;
    return sp.url ? `<a class="zone-strip" href="${esc(sp.url)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="zone-strip">${inner}</div>`;
  }).join("");
  // Playas con cámara en vivo primero; el resto en su orden habitual.
  const visible = filterBeaches(BEACHES, { query, stretch, tags: [...activeTags] })
    .slice().sort((a, b) => (streamFor(b.id) ? 1 : 0) - (streamFor(a.id) ? 1 : 0));
  const best = bestToday(visible, data);
  document.getElementById("bestBox").innerHTML = best.length ? `
    <div class="best" title="${t.bestNote}"><strong>⭐ ${t.bestToday}</strong>
    <div class="bestrow">${best.map(id => { const b = BEACHES.find(x => x.id === id), d = data[id];
      return `<a class="bestchip" href="${beachPath(id)}"><span class="dot ${light(d.wave, d.wind, d.sky)}"></span>${esc(b.name)} · ${fmt(d.wave, 2)} m</a>`; }).join("")}</div></div>` : "";
  if (!visible.length) {
    grid.innerHTML = `<p class="loading">${t.noResults}</p>`;
    // Registrar búsqueda sin resultado (con pausa para no contar cada tecla).
    clearTimeout(window.__vermarMissTimer);
    const qMiss = query;
    window.__vermarMissTimer = setTimeout(() => {
      if (filterBeaches(BEACHES, { query: qMiss, stretch, tags: [] }).length === 0)
        recordSearchMiss(localStorage, qMiss);
    }, 900);
    return;
  }
  grid.innerHTML = visible.map(b => {
    const d = data[b.id]; if (!d) return "";
    const l = light(d.wave, d.wind, d.sky);
    return `<a class="card" href="${beachPath(b.id)}" aria-label="${b.name}">
      <div class="scene${streamFor(b.id) ? " has-thumb" : ""}">${thumbForBeach(b.id) ? `<img class="scene-thumb" src="${esc(thumbForBeach(b.id))}?t=${Math.floor(Date.now() / 300000)}" alt="" loading="lazy" onerror="this.remove()">` : ""}<span class="cam${streamFor(b.id) ? " live" : ""}">${streamFor(b.id) ? t.camLive : `📷 ${b.pilot ? t.camPilot : t.camSoon}`}</span></div>
      <div class="body">
        <div class="row"><div><h2>${b.name}</h2><p class="town">${b.town}</p></div>
        <span class="light ${l}"><span class="dot"></span>${t[l]}</span></div>
        <div class="metrics">
          <div><b>${fmt(d.wave, 2)} m</b><span>${t.wave}</span></div>
          <div${activeTags.has("nautica") ? ' class="windhero"' : ""}><b>${activeTags.has("nautica") ? `${fmt(knots(d.wind), 0)} ${t.knots}` : `${fmt(d.wind, 0)} km/h`}</b><span>${t.wind}${activeTags.has("nautica") && compass(d.windDir, lang) ? ` ${compass(d.windDir, lang)}` : ""}${activeTags.has("nautica") ? ` · ${fmt(d.wind, 0)} km/h` : ""}</span></div>
          <div><b>${fmt(d.water)}°</b><span>${t.water}</span></div>
          <div><b>${fmt(d.air)}°</b><span>${t.air}</span></div>
        </div>
        ${activeTags.has("nautica") ? athleteCardLine(d, t) : ""}
        <p class="updated">${t.updated} ${d.time.slice(11, 16)}${staleIds.has(b.id) ? ` · ${t.stale}` : ""}${rainLevel(d.sky) ? ` · <span class="rainicon" title="${esc(t.sky[d.sky.kind] || "")}">${d.sky.kind === "storm" ? "⛈️" : "🌧️"}</span>` : ""}</p>
        ${sponsorFor(b.id) ? `<p class="sponsor-slot real">${t.sponsoredBy} · ${esc(sponsorFor(b.id).name)}</p>` : ""}
      </div></a>`;
  }).join("");
}

// Popup único de alertas push: solo con intención náutica y nunca repetido.
// «Activar alertas» pide permiso Notification y suscribe Push API con VAPID.
// Cerrar, «Ahora no», fondo o Escape lo descartan en este navegador.
let alertPopupTimer = null, alertPopupDismiss = null;
function closeAlertPopup(pref) {
  alertPopupDismiss = null;
  if (pref) saveAlertPref(localStorage, pref);
  const root = document.getElementById("alertPopup");
  if (root) { root.hidden = true; root.innerHTML = ""; }
  document.body.classList.remove("alert-open");
}
function maybeShowAlertPopup(beach, forced = false) {
  const root = document.getElementById("alertPopup");
  const dayRoot = document.getElementById("dayPopup");
  if (dayRoot && !dayRoot.hidden) return; // un solo popup cada vez
  if (!root || !root.hidden || !shouldShowAlertPopup(loadAlertPref(localStorage), forced)) return;
  clearTimeout(alertPopupTimer);
  alertPopupTimer = setTimeout(async () => {
    const dayRootNow = document.getElementById("dayPopup");
    if (dayRootNow && !dayRootNow.hidden) return;
    if (!root.hidden || !shouldShowAlertPopup(loadAlertPref(localStorage), forced)) return;
    const t = T[lang];
    const pref = loadAlertPref(localStorage);
    let sport = (pref && pref.sport) || (beach && (nauticalFor(beach.id)?.activities || [])[0]) || "windsurf";
    let beachId = beach ? beach.id : (pref && pref.beachId) || "";
    // Estado real del navegador, no solo la preferencia guardada: si la
    // suscripción murió (p. ej. claves efímeras), se ofrece activar de nuevo;
    // si existe aunque se perdiera la preferencia, se ofrece la baja.
    const subscribed = !!(await currentPushSubscription());
    if (pref && !!pref.subscribed !== subscribed)
      saveAlertPref(localStorage, { ...pref, sport, beachId: beachId || null, saved: subscribed, subscribed });
    const note = subscribed ? "" : (isIosNotInstalled() ? t.alertIos : (!pushSupported() ? t.alertUnsupported : ""));
    const place = beachId ? (BEACHES.find(b => b.id === beachId)?.name || t.alertZone) : t.alertZone;
    root.innerHTML = `<div class="alert-card" role="dialog" aria-modal="true" aria-labelledby="alertPopupTitle" tabindex="-1">
      <button class="alertx" data-alert-close aria-label="${esc(t.alertDismiss)}">✕</button>
      <div class="alert-icon" aria-hidden="true">${subscribed ? "🔔" : "🌊"}</div>
      <h2 id="alertPopupTitle">${esc(subscribed ? t.alertSubscribedTitle : t.alertTitle)}</h2>
      <p>${esc(subscribed ? t.alertSubscribedText(t.sports[sport], place) : t.alertText)}</p>
      ${subscribed ? "" : `<div class="chiprow alertchips">${ALERT_SPORTS.map(sp =>
        `<button class="chip${sp === sport ? " on" : ""}" data-alert-sport="${sp}" aria-pressed="${sp === sport}">${esc(t.sports[sp])}</button>`).join("")}</div>
      <select class="alertbeach" data-alert-beach aria-label="${esc(t.alertZone)}">
        <option value="">${esc(t.alertZone)}</option>
        ${BEACHES.map(b => `<option value="${b.id}"${b.id === beachId ? " selected" : ""}>${esc(b.name)}</option>`).join("")}
      </select>`}
      ${note ? `<p class="alertnote">${esc(note)}</p>` : ""}
      <p class="alertnote" data-alert-status hidden></p>
      <button class="alertcta" data-alert-activate${note ? " disabled" : ""}>${esc(subscribed ? t.alertOff : t.alertWait)}</button>
      <button class="alertghost" data-alert-close>${esc(subscribed ? t.alertClose : t.alertDismiss)}</button>
    </div>`;
    root.hidden = false;
    document.body.classList.add("alert-open");
    const status = root.querySelector("[data-alert-status]");
    const showStatus = msg => { status.textContent = msg; status.hidden = false; };
    // Forzado con ?alertas=1: cerrar no toca la preferencia guardada,
    // pero activar/desactivar sí es una acción real del visitante.
    const dismiss = () => closeAlertPopup(forced ? null : { sport, beachId: beachId || null, dismissed: true, saved: subscribed, subscribed });
    alertPopupDismiss = dismiss;
    root.querySelectorAll("[data-alert-close]").forEach(c => c.onclick = dismiss);
    root.onclick = e => { if (e.target === root) dismiss(); };
    root.querySelectorAll("[data-alert-sport]").forEach(c => c.onclick = () => {
      sport = c.dataset.alertSport;
      root.querySelectorAll("[data-alert-sport]").forEach(x => {
        x.classList.toggle("on", x === c);
        x.setAttribute("aria-pressed", String(x === c));
      });
    });
    const beachSelect = root.querySelector("[data-alert-beach]");
    if (beachSelect) beachSelect.onchange = e => { beachId = e.target.value; };
    const cta = root.querySelector("[data-alert-activate]");
    cta.onclick = async () => {
      cta.disabled = true;
      try {
        if (subscribed) {
          await unsubscribePush();
          saveAlertPref(localStorage, { sport, beachId: beachId || null, dismissed: false, saved: false, subscribed: false });
          showStatus(t.alertOffDone);
          setTimeout(() => closeAlertPopup(null), 1600);
        } else {
          await subscribePush(sport, beachId || null);
          saveAlertPref(localStorage, { sport, beachId: beachId || null, dismissed: false, saved: true, subscribed: true });
          showStatus(t.alertOn);
          setTimeout(() => closeAlertPopup(null), 1400);
        }
      } catch (e) {
        showStatus(e.message === "denied" ? t.alertDenied : (subscribed ? t.alertOffError : t.alertError));
        cta.disabled = false;
      }
    };
    root.querySelector(".alert-card").focus({ preventScroll: true });
  }, 350);
}

function athleteCardLine(d, t) {
  const trend = windTrend(d.hourlyWind, d.time), win = bestWindWindow(d.hourlyWind, d.time, d.sunrise, d.sunset);
  const bits = [];
  if (Number.isFinite(d.gust)) bits.push(`${t.gusts} ${fmt(knots(d.gust), 0)} ${t.knots}`);
  if (trend) bits.push(`${t.trend}: ${t[trend.direction]} · ${trend.peakTime} ${fmt(trend.peakKn, 0)} ${t.knots}`);
  if (win) bits.push(`${t.bestWindow} ${t[win.when]} ${win.start}–${win.end} · ${fmt(win.avgKn, 0)} ${t.knots}`);
  return bits.length ? `<p class="athleteline">🌊 ${bits.join(" · ")}</p>` : "";
}

// Pronóstico sutil: una fila discreta con los puntitos de la semana; tocar
// un día abre un popup simple, como el de notificaciones, con ese día en
// detalle y el tramo según la intención del visitante.
const forecastDayName = date => {
  const locale = { es: "es-ES", en: "en-GB", de: "de-DE" }[lang] || "es-ES";
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    .format(new Date(date + "T12:00:00Z")).replace(".", "");
};
const forecastDayShort = date => {
  const locale = { es: "es-ES", en: "en-GB", de: "de-DE" }[lang] || "es-ES";
  return new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(date + "T12:00:00Z")).replace(".", "");
};
function forecastBlock(d, t) {
  const days = Array.isArray(d.forecast) ? d.forecast : [];
  if (!days.length) return "";
  const dots = days.map(f => `<span class="fdot ${f.light}" title="${forecastDayShort(f.date)}"></span>`).join("");
  const rows = days.map(f => `<button type="button" class="frow" data-fdate="${f.date}" aria-haspopup="dialog">
      <span class="fday"><span class="fdot ${f.light}"></span>${forecastDayShort(f.date)}</span>
      <span>🌊 ${fmt(f.wave, 2)} m</span>
      <span>💨 ${fmt(f.wind, 0)} km/h${compass(f.dir, lang) ? ` ${compass(f.dir, lang)}` : ""}</span>
      <span>🌡️ ${fmt(f.tMax, 0)}°${Number.isFinite(f.tMin) ? `/${fmt(f.tMin, 0)}°` : ""}${rainLevel({ kind: f.sky, code: f.skyCode, rainProb: f.rainProb }) ? ` ${f.sky === "storm" ? "⛈️" : "🌧️"}` : ""}</span>
    </button>`).join("");
  return `<details class="more forecast"><summary><span>${t.nextDays}</span><span class="fdots" aria-hidden="true">${dots}</span></summary>
    <p class="fhint">${t.forecastTap}</p>
    <div class="frows">${rows}</div><p class="infosrc">${t.forecastNote}</p></details>`;
}

let dayPopupDismiss = null;
function closeDayPopup() {
  dayPopupDismiss = null;
  const root = document.getElementById("dayPopup");
  if (root) { root.hidden = true; root.innerHTML = ""; }
  document.body.classList.remove("alert-open");
  document.querySelectorAll("#detailBody [data-fdate].on").forEach(r => r.classList.remove("on"));
}
function showDayPopup(beach, f) {
  const root = document.getElementById("dayPopup");
  if (!root || !f) return;
  // Un solo popup cada vez: el día manda sobre el de alertas.
  clearTimeout(alertPopupTimer);
  const alertRoot = document.getElementById("alertPopup");
  if (alertRoot && !alertRoot.hidden) closeAlertPopup(null);
  const t = T[lang];
  // Intención: con el filtro de deportes náuticos, el tramo es para el
  // deporte guardado en alertas o el primero del spot; sin filtro, baño.
  const nautical = activeTags.has("nautica");
  const pref = loadAlertPref(localStorage);
  const sport = nautical
    ? (pref?.sport || (nauticalFor(beach.id)?.activities || [])[0] || "windsurf")
    : null;
  const mode = nautical ? sportWindowMode(sport) : "calm";
  const win = f.windows?.[mode] || null;
  const winLabel = !nautical && f.light === "red" ? t.forecastRough
    : mode === "windy" ? t.forecastWindy
    : mode === "wavy" ? t.forecastWavy : t.forecastCalm;
  const sportName = sport ? (t.sports[String(sport).toLowerCase()] || sport) : null;
  const winLine = win
    ? `<p class="daywin"><strong>${esc(winLabel)} ${win.start}–${win.end}</strong><span>${nautical ? `${esc(t.forecastFor(sportName))} · ` : ""}${t.wind.toLowerCase()} ${fmt(win.wind, 0)} km/h${compass(win.dir, lang) ? ` ${compass(win.dir, lang)}` : ""}${Number.isFinite(win.wave) ? ` · ${t.wave.toLowerCase()} ${fmt(win.wave, 2)} m` : ""}</span></p>`
    : "";
  root.innerHTML = `<div class="alert-card day-card" role="dialog" aria-modal="true" aria-labelledby="dayPopupTitle" tabindex="-1">
    <button class="alertx" data-day-close aria-label="${esc(t.alertClose)}">✕</button>
    <p class="daybeach">${esc(beach.name)}</p>
    <h2 id="dayPopupTitle">${esc(forecastDayName(f.date))}</h2>
    <p class="daylight"><span class="light ${f.light}"><span class="dot"></span>${t[f.light]}</span></p>
    <div class="daymetrics">
      <div><b>${fmt(f.wave, 2)} m</b><span>🌊 ${t.wave}</span></div>
      <div><b>${fmt(f.wind, 0)} km/h${compass(f.dir, lang) ? ` ${compass(f.dir, lang)}` : ""}</b><span>💨 ${t.wind}${Number.isFinite(f.gust) ? ` · ${t.gusts} ${fmt(f.gust, 0)} km/h` : ""}</span></div>
      <div><b>${fmt(f.tMax, 0)}°${Number.isFinite(f.tMin) ? ` / ${fmt(f.tMin, 0)}°` : ""}</b><span>🌡️ ${t.air}</span></div>
      ${f.sunrise && f.sunset ? `<div><b>${f.sunrise} – ${f.sunset}</b><span>🌅 ${t.sunrise} · 🌇 ${t.sunset}</span></div>` : ""}
    </div>
    ${winLine}
    <p class="alertnote">${esc(t.forecastNote)}</p>
    <button class="alertcta" data-day-close>${esc(t.alertClose)}</button>
  </div>`;
  root.hidden = false;
  document.body.classList.add("alert-open");
  dayPopupDismiss = closeDayPopup;
  root.querySelectorAll("[data-day-close]").forEach(c => c.onclick = closeDayPopup);
  root.onclick = e => { if (e.target === root) closeDayPopup(); };
  root.querySelector(".day-card").focus({ preventScroll: true });
}

function athleteBlock(b, d, t) {
  const trend = windTrend(d.hourlyWind, d.time), win = bestWindWindow(d.hourlyWind, d.time, d.sunrise, d.sunset);
  const naut = nauticalFor(b.id), suit = wetsuitFor(d.water);
  const trendPts = trend ? trend.points.map(h => `${h.time.slice(11, 16)} ${fmt(knots(h.wind), 0)}`).join(" → ") + ` ${t.knots}` : "";
  const rows = [
    `<div><dt>${t.windNow}</dt><dd>${fmt(knots(d.wind), 0)} ${t.knots}${compass(d.windDir, lang) ? ` ${compass(d.windDir, lang)}` : ""}${Number.isFinite(d.gust) ? ` · ${t.gusts} ${fmt(knots(d.gust), 0)} ${t.knots}` : ""} · ${d.time.slice(11, 16)}</dd></div>`,
    trend ? `<div><dt>${t.trend}</dt><dd>${t[trend.direction]} · ${trendPts}</dd></div>` : "",
    win ? `<div><dt>${t.bestWindow}</dt><dd>${t[win.when]} ${win.start}–${win.end} · ${fmt(win.avgKn, 0)} ${t.knots} ${t.avg}${compass(win.dir, lang) ? ` ${compass(win.dir, lang)}` : ""}${win.gustKn ? ` · ${t.gusts} ${fmt(win.gustKn, 0)} ${t.knots}` : ""}</dd></div>` : "",
    `<div><dt>${t.swell}</dt><dd>${fmt(d.wave, 2)} m${Number.isFinite(d.period) ? ` · ${t.period} ${fmt(d.period)} s` : ""}${compass(d.waveDir, lang) ? ` · ${t.swellDir} ${compass(d.waveDir, lang)}` : ""}${Number.isFinite(d.swell) ? `<br>Swell ${fmt(d.swell, 2)} m${Number.isFinite(d.swellPeriod) ? ` · ${fmt(d.swellPeriod)} s` : ""}${compass(d.swellDir, lang) ? ` ${compass(d.swellDir, lang)}` : ""}` : ""}</dd></div>`,
    suit ? `<div><dt>${t.wetsuit}</dt><dd>${fmt(d.water)}°C · ${t.suit[suit]}</dd></div>` : "",
    naut?.orientation ? `<div><dt>${t.spotOrientation}</dt><dd>${esc(naut.orientation[lang] || naut.orientation.es)} · <a href="${esc(naut.orientationSource)}" target="_blank" rel="noopener">${t.sourceInfo}</a></dd></div>` : "",
  ].join("");
  return `<details class="more athletes"><summary>${t.forAthletes}</summary><dl>${rows}</dl><p class="infosrc">${t.modelNote}</p></details>`;
}

function moreBlock(b, t) {
  const info = infoFor(b.id);
  if (!info.desc) return "";
  const row = (label, field) => info[field] ? `<div><dt>${label}${info.confirm.includes(field) ? ` <em>(${t.toConfirm})</em>` : ""}</dt><dd>${esc(info[field][lang] || info[field].es)}</dd></div>` : "";
  const chips = info.tags.map(tag => `<span class="minichip">${t.tags[tag] || tag}</span>`).join("");
  const naut = nauticalFor(b.id);
  const nautRow = naut ? `<div><dt>🌊 ${t.nautical}</dt><dd>${esc(naut.activities.join(" · "))} · <a href="${esc(naut.source)}" target="_blank" rel="noopener">${t.sourceInfo}</a></dd></div>` : "";
  return `<details class="more"><summary>${t.moreAbout}</summary>
    <p>${esc(info.desc[lang] || info.desc.es)}${info.confirm.includes("desc") ? ` <em>(${t.toConfirm})</em>` : ""}</p>
    ${chips ? `<p class="minichips">${chips}</p>` : ""}
    <dl>${nautRow}${row(t.parking, "parking")}${row(t.access, "access")}${row(t.services, "services")}${row(t.bestMoment, "best")}</dl>
    ${info.source ? `<p class="infosrc">${t.sourceInfo}: <a href="${esc(info.source)}" target="_blank" rel="noopener">${esc(new URL(info.source).hostname)}</a></p>` : ""}
  </details>`;
}

const selectedCam = {};
function openDetail(id, keepScroll = false, camIdx = null) {
  const t = T[lang], b = BEACHES.find(x => x.id === id), d = data[id];
  if (!b || !d) return;
  // Página propia por playa: /playa/<slug>. Sin modal sobre la home.
  document.title = `${b.name} · ${b.town} — Vermar`;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = location.origin + beachPath(id);
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = location.origin + beachPath(id);
  const l = light(d.wave, d.wind, d.sky);
  const share = encodeURIComponent(t.shareText(b.name, t[l]) + " " + location.href);
  // Dos huecos: principal bajo la cámara y secundario discreto (abajo en
  // móvil, lateral en escritorio ≥1280px). Sin patrocinador real no se
  // inventa ninguno: un único CTA discreto en la franja del principal.
  const beachSponsors = sponsorsFor(b.id);
  const { exclusivo } = beachSponsors;
  let { secundario } = beachSponsors;
  // Cámara elegida: su Principal es el de la franja bajo el vídeo.
  // Secundario y patrocinador de zona quedan fijos al cambiar de cámara.
  if (camIdx != null) selectedCam[b.id] = camIdx;
  const { camera, index: camIndex, total: camTotal } = cameraAt(b.id, selectedCam[b.id] || 0);
  selectedCam[b.id] = camIndex;
  const principal = principalForCamera(camera) || (camTotal === 1 ? beachSponsors.principal : null);
  // Patrocinador de zona: solo si la playa no tiene Principal propio y no
  // hay secundario; nunca compite con el dueño de la primera pantalla.
  const zoneSponsor = !beachSponsors.principal && !secundario ? zoneSponsorForBeach(b.id) : null;
  if (zoneSponsor) secundario = { ...zoneSponsor, zoneSlot: true };
  const sponsorImg = s => s.photo || s.logo
    ? `<img class="${s.photo ? "banner-photo-img" : "banner-logo-img"}" src="${esc(s.photo || s.logo)}" alt="" loading="lazy">` : "";
  const sponsorSub = s => [s.category, sponsorTextFor(s)].filter(Boolean).join(" · ");
  const secondaryBlock = secundario ? `
    <aside class="sponsor-secondary${exclusivo ? " exclusivo" : ""}" aria-label="${t.sponsorSecondary}">
      ${sponsorImg(secundario)}
      <span class="sponsor-secondary-txt"><small>${exclusivo ? t.sponsorPrincipal : (secundario.zoneSlot ? esc(t.sponsorZone(zoneForBeach(b.id).name)) : t.sponsorSecondary)}</small>
      <strong>${esc(secundario.name)}</strong>
      ${sponsorSub(secundario) ? `<span>${esc(sponsorSub(secundario))}</span>` : ""}</span>
      ${secundario.url ? `<a href="${esc(secundario.url)}" target="_blank" rel="noopener">${t.sponsorSee}</a>` : ""}
    </aside>` : "";
  const stream = streamForCamera(camera) || (camTotal === 1 ? streamFor(b.id) : null);
  const camNav = camTotal > 1 ? `
      <button class="cam-arrow prev" data-cam-step="-1" aria-label="${t.camPrev}">‹</button>
      <button class="cam-arrow next" data-cam-step="1" aria-label="${t.camNext}">›</button>
      <span class="cam-count">${camIndex + 1}/${camTotal}${camera.point ? ` · ${esc(camera.point)}` : ""}</span>` : "";
  const camThumbs = camTotal > 1 ? `<div class="cam-thumbs" role="tablist" aria-label="${t.camOf(camIndex + 1, camTotal)}">${camerasFor(b.id).map((c, i) => {
      const th = youtubeThumb(streamForCamera(c));
      return `<button class="cam-thumb${i === camIndex ? " on" : ""}" data-cam-idx="${i}" role="tab" aria-selected="${i === camIndex}" aria-label="${t.camOf(i + 1, camTotal)}${c.point ? ` · ${esc(c.point)}` : ""}">${th ? `<img src="${esc(th)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="cam-thumb-scene">📷</span>`}<small>${i + 1}</small></button>`;
    }).join("")}</div>` : "";
  const player = stream ? `
    <div class="player"><span class="cam live">${t.camLive}</span>${camNav}
      <iframe src="${esc(stream)}" title="${esc(b.name)}${camera.point ? ` · ${esc(camera.point)}` : ""} — Vermar" loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe>
    </div>${camThumbs}` : `
    <div class="scene scene-empty"><span class="cam">📷 ${b.pilot ? t.camPilot : t.camSoon}</span>${camNav}</div>${camThumbs}`;
  openDetailId = id;
  document.body.classList.toggle("detail-has-secondary", !!secundario);
  // Franja apaisada del principal justo bajo la cámara, sin taparla y sin
  // competir con ella: foto/logo pequeño, nombre y botón de reservas.
  const bannerInner = principal ? `
      ${sponsorImg(principal)}
      <span class="detail-banner-txt"><small>${t.sponsorPrincipal}</small>
      <strong>${esc(principal.name)}</strong>
      ${sponsorSub(principal) ? `<span>${esc(sponsorSub(principal))}</span>` : ""}</span>
      ${principal.url ? `<span class="detail-banner-cta">${t.sponsorReserve}</span>` : ""}` : "";
  const banner = principal
    ? (principal.url
      ? `<a class="detail-banner real principal" href="${esc(principal.url)}" target="_blank" rel="noopener">${bannerInner}</a>`
      : `<div class="detail-banner real principal">${bannerInner}</div>`)
    : "";
  document.getElementById("detailBody").innerHTML = `
    ${player}
    <div class="detail-content">
    <div class="row"><div><h2>${b.name}</h2><p class="town">${b.town} · ${t.updated} ${d.time.slice(11, 16)}${staleIds.has(b.id) ? ` · ${t.stale}` : ""}</p></div>
    <span class="light ${l}"><span class="dot"></span>${t[l]}</span></div>
    <p class="verdict">${l !== light(d.wave, d.wind) ? (rainLevel(d.sky) ? t.verdictRain[l] : t.verdictCold[l]) : t.verdict[l]}</p>
    ${d.sky && d.sky.kind ? `<p class="skyline">${SKY_ICON[d.sky.kind] || ""} ${t.sky[d.sky.kind]} · ${fmt(d.air, 0)}°${Number.isFinite(d.sky.rainProb) ? ` · ${t.rainNext(Math.round(d.sky.rainProb))}` : ""}</p>` : ""}
    <div class="bigmetrics">
      <div><b>${fmt(d.wave, 2)} m</b><span>${t.wave}</span></div>
      <div><b>${fmt(d.wind, 0)} km/h · ${fmt(knots(d.wind), 0)} ${t.knots}</b><span>${t.wind}${compass(d.windDir, lang) ? ` ${compass(d.windDir, lang)}` : ""}${Number.isFinite(d.gust) ? ` · ${t.gusts} ${fmt(knots(d.gust), 0)} ${t.knots}` : ""}</span></div>
      <div><b>${fmt(d.water)}°C</b><span>${t.water}</span></div>
      <div><b>${fmt(d.air)}°C</b><span>${t.air}</span></div>
      <div><b>${d.sunrise}</b><span>🌅 ${t.sunrise}</span></div>
      <div><b>${d.sunset}</b><span>🌇 ${t.sunset}</span></div>
    </div>
    </div>
    ${banner}
    ${secondaryBlock}
    <p class="advertise-detail"><a class="advertise-here" href="/patrocinio.html?playa=${encodeURIComponent(b.id)}">${t.advertiseHere}</a></p>
    <div class="detail-content detail-rest">
    ${forecastBlock(d, t)}
    ${athleteBlock(b, d, t)}
    ${moreBlock(b, t)}
    <a class="share" href="https://wa.me/?text=${share}" target="_blank" rel="noopener">${t.share}</a>
    </div>`;
  // Tocar un día del pronóstico abre su popup simple, como el de
  // notificaciones, con el tramo según la intención (baño o deporte).
  document.querySelectorAll("#detailBody [data-fdate]").forEach(row => row.onclick = () => {
    document.querySelectorAll("#detailBody [data-fdate]").forEach(r => r.classList.toggle("on", r === row));
    showDayPopup(b, (d.forecast || []).find(f => f.date === row.dataset.fdate));
  });
  document.querySelectorAll("#detailBody [data-cam-step]").forEach(btn => btn.onclick = () =>
    openDetail(b.id, true, camIndex + Number(btn.dataset.camStep)));
  document.querySelectorAll("#detailBody [data-cam-idx]").forEach(btn => btn.onclick = () =>
    openDetail(b.id, true, Number(btn.dataset.camIdx)));
  const athletes = document.querySelector("#detailBody .athletes");
  if (athletes) athletes.addEventListener("toggle", () => { if (athletes.open) maybeShowAlertPopup(b); });
  document.getElementById("detail").hidden = false;
  document.body.classList.add("detail-open", "detail-page");
  if (!keepScroll) document.querySelector(".detail-scroll").scrollTop = 0;
}

function closeDetail() {
  // Volver a la home: el detalle es una ruta, no un modal que se cierra.
  location.assign("/");
}

if (typeof document !== "undefined") {
  document.querySelectorAll(".langs button").forEach(b => b.onclick = () => {
    lang = b.dataset.lang; localStorage.setItem("vermar-lang", lang); render();
    if (openDetailId) openDetail(openDetailId, true);
  });
  document.getElementById("search").addEventListener("input", e => { query = e.target.value; render(); });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (dayPopupDismiss) dayPopupDismiss();
    else if (alertPopupDismiss) alertPopupDismiss();
    else if (openDetailId) closeDetail();
  });
  // Compatibilidad: /#playa-<slug> redirige a la ruta real /playa/<slug>.
  const hashId = beachIdFromHash(location.hash);
  if (hashId) location.replace(beachPath(hashId) + location.search);
  const routeSlug = beachRouteSlug(location.pathname);
  const routeId = beachIdFromPath(location.pathname);
  if (routeSlug && !routeId) location.replace("/");
  if (routeId) {
    document.body.classList.add("detail-open", "detail-page");
    document.getElementById("detail").hidden = false;
    openDetailId = routeId;
  }
  const showRouteDetail = keepScroll => {
    if (routeId && data[routeId]) openDetail(routeId, keepScroll);
  };
  // 1) Pintar ya con la última lectura buena si existe: semáforo visible sin esperar a la red.
  const cached = loadCache(localStorage);
  if (cached) { data = cached.data; for (const id of Object.keys(data)) staleIds.add(id); }
  render();
  showRouteDetail(false);
  // ?alertas=1: volver a ver el popup aunque esté descartado, sin tocar la preferencia.
  if (alertPopupForced(location.search)) maybeShowAlertPopup(null, true);
  // 2) Refrescar: primero la caché backend generalizada (1 llamada a
  // nuestra API); si falla o tarda (cold start), directo a Open-Meteo
  // playa a playa como antes. Un fallo no borra la caché local pintada.
  let fresh = 0;
  const toFetch = routeId ? BEACHES.filter(b => b.id === routeId) : BEACHES;
  const fetchDirect = beaches => Promise.all(beaches.map(async b => {
    try {
      data[b.id] = await fetchBeach(b);
      staleIds.delete(b.id);
      fresh++;
      saveCache(localStorage, data);
      render();
      if (routeId && b.id === routeId) showRouteDetail(true);
    } catch { /* se queda la lectura en caché de esta playa, si la había */ }
  }));
  const refresh = async () => {
    try {
      const cachedApi = await fetchCachedBeaches();
      const missing = toFetch.filter(b => !cachedApi.data[b.id]);
      for (const b of toFetch) {
        if (!cachedApi.data[b.id]) continue;
        data[b.id] = cachedApi.data[b.id];
        if (cachedApi.stale) staleIds.add(b.id); else { staleIds.delete(b.id); fresh++; }
      }
      // Guardar con la hora real del dato: un stale del backend no debe
      // parecer caché local fresca y frenar el próximo refresco.
      saveCache(localStorage, data, cachedApi.fetchedAt || new Date().toISOString());
      render(); showRouteDetail(true);
      if (missing.length) await fetchDirect(missing);
      // Stale viejo del backend: ya se pintó al instante; refrescar
      // directo en fondo y sembrar para el siguiente visitante.
      const ageMs = cachedApi.fetchedAt ? Date.now() - Date.parse(cachedApi.fetchedAt) : Infinity;
      if (cachedApi.stale && ageMs > 45 * 60 * 1000) {
        // En un detalle solo se pidió 1 playa: el resto va en fondo,
        // sin bloquear lo que el visitante vino a ver, para poder sembrar.
        await fetchDirect(BEACHES.filter(b => !validBeachData(data[b.id])));
        seedBackendCache(data);
      }
    } catch {
      await fetchDirect(toFetch);
      if (!routeId) seedBackendCache(data);
      else if (!(await backendCacheFresh())) {
        await fetchDirect(BEACHES.filter(b => b.id !== routeId));
        seedBackendCache(data);
      }
    }
  };
  if (cacheFresh(cached, toFetch.map(b => b.id))) {
    staleIds.clear(); render(); showRouteDetail(true);
    // Caché local fresca no refresca, pero si la backend está vacía o
    // vencida (Render duerme a los 15 min y pierde la memoria), este
    // visitante puede sembrarla con lo que ya tiene, sin pedir nada más.
    if (BEACHES.every(b => validBeachData(data[b.id])))
      backendCacheFresh().then(freshBackend => { if (!freshBackend) seedBackendCache(data); });
  } else refresh().then(() => {
    if (fresh > 0) { render(); showRouteDetail(true); }
    else if (!Object.keys(data).length && !routeId)
      document.getElementById("grid").innerHTML = `<p class="loading">${T[lang].error}</p>`;
    else if (routeId && !data[routeId])
      document.getElementById("detailBody").innerHTML = `<p class="loading detail-loading">${T[lang].error}</p>`;
    // Si todo falló pero hay caché, el semáforo en caché se queda con su hora y etiqueta.
  });
}
