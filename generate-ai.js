// Genera los ficheros IA-friendly desde la misma fuente de datos que la web
// (BEACHES y SPONSORS de app.js), sin duplicar la lista de playas a mano.
// Uso: node generate-ai.js   (regenera playas.json, llms.txt y el JSON-LD de index.html)
const fs = require("fs");
const path = require("path");
const { BEACHES, BEACH_INFO, infoFor, nauticalFor, SPONSORS, SPONSOR_TIERS, sponsorsFor, STREAMS, streamFor, SPONSOR_WHATSAPP, COAST_STRETCHES, AFFILIATE_ZONES, affiliateZones, affiliateWhatsAppUrl, ZONES, ZONE_SPONSORS, zonePackPrice } = require("./app.js");

const SITE = "https://vermar.live";
const dir = __dirname;

const beaches = BEACHES.map(b => ({
  slug: b.id,
  nombre: b.name,
  municipio: b.town,
  coordenadas: { latitud: b.lat, longitud: b.lon },
  url: `${SITE}/playa/${b.id}`,
  camara: {
    enVivo: !!streamFor(b.id, STREAMS),
    estado: streamFor(b.id, STREAMS) ? "en vivo" : (b.pilot ? "piloto en instalación" : "en instalación"),
    ...(streamFor(b.id, STREAMS) ? { embedUrl: streamFor(b.id, STREAMS) } : {}),
  },
  patrocinio: {
    disponible: !sponsorsFor(b.id).principal,
    patrocinadorActual: sponsorsFor(b.id).principal ? sponsorsFor(b.id).principal.name : null,
    huecos: {
      principal: { precioEurMesTemporada: SPONSOR_TIERS.principal, disponible: !sponsorsFor(b.id).principal },
      secundario: { precioEurMesTemporada: SPONSOR_TIERS.secundario, disponible: !sponsorsFor(b.id).secundario, condicion: "otra categoría que no compita con el principal" },
      exclusivo: { precioEurMesTemporada: SPONSOR_TIERS.exclusivo, disponible: !sponsorsFor(b.id).principal && !sponsorsFor(b.id).secundario },
    },
    precioDesdeEurMesTemporada: SPONSOR_TIERS.secundario,
    precioEurMesTemporada: SPONSOR_TIERS.secundario,
    nivelesEurMesTemporada: { principal: SPONSOR_TIERS.principal, secundario: SPONSOR_TIERS.secundario, exclusivo: SPONSOR_TIERS.exclusivo },
    url: `${SITE}/patrocinio.html`,
    whatsapp: `https://wa.me/${SPONSOR_WHATSAPP}?text=${encodeURIComponent(`Hola, quiero patrocinar la playa ${b.name} en Vermar`)}`,
  },
  visitante: {
    tramo: "costa-tropical",
    etiquetas: infoFor(b.id).tags,
    descripcion: infoFor(b.id).desc ? infoFor(b.id).desc.es : null,
    aparcamiento: infoFor(b.id).parking ? infoFor(b.id).parking.es : null,
    accesibilidad: infoFor(b.id).access ? infoFor(b.id).access.es : null,
    servicios: infoFor(b.id).services ? infoFor(b.id).services.es : null,
    mejorMomento: infoFor(b.id).best ? infoFor(b.id).best.es : null,
    porConfirmar: infoFor(b.id).confirm,
    fuente: infoFor(b.id).source || null,
    nautica: nauticalFor(b.id)
      ? { actividades: nauticalFor(b.id).activities, fuente: nauticalFor(b.id).source,
          orientacionSpot: nauticalFor(b.id).orientation ? nauticalFor(b.id).orientation.es : null,
          orientacionFuente: nauticalFor(b.id).orientationSource || null }
      : null,
  },
  afiliado: {
    zona: AFFILIATE_ZONES[b.id] || "libre",
    tramo: "costa-tropical",
    tramoNombre: "Costa Tropical",
    url: `${SITE}/afiliados.html#zonas`,
    whatsapp: affiliateWhatsAppUrl(b, "es"),
  },
}));

const index = {
  nombre: "Vermar",
  descripcion:
    "Estado del mar de 23 playas de la Costa Tropical (de Nerja a La Rábita): oleaje, viento y temperatura del agua, con semáforo verde/amarillo/rojo orientativo.",
  url: `${SITE}/`,
  idiomas: ["es", "en", "de"],
  proyectoDe: "GNPT Solutions",
  camaras: beaches.some(b => b.camara.enVivo)
    ? `Cámaras en vivo en: ${beaches.filter(b => b.camara.enVivo).map(b => b.nombre).join(", ")}. El resto está en instalación. Vermar nunca muestra un directo falso.`
    : "Todavía no hay cámaras en vivo: están en instalación, con piloto en La Herradura. Vermar nunca muestra un directo falso.",
  datos:
    "Oleaje y temperatura del agua de Open-Meteo Marine; viento y temperatura del aire de Open-Meteo Weather. Actualización horaria. El semáforo es orientativo y no sustituye la bandera del socorrista.",
  semaforo: {
    verde: "oleaje < 0,5 m y viento < 20 km/h: para bañarse",
    amarillo: "oleaje < 1 m y viento < 35 km/h: con cuidado",
    rojo: "resto de casos: mejor no bañarse",
  },
  patrocinio: {
    url: `${SITE}/patrocinio.html`,
    nivelesEnSuPlayaEurMesTemporada: {
      principal: { precio: SPONSOR_TIERS.principal, incluye: "franja apaisada con su logo justo bajo la cámara en móvil y escritorio, botón de reservas por WhatsApp e informe de clics; sin logo sobre la cámara" },
      secundario: { precio: SPONSOR_TIERS.secundario, incluye: "negocio de otra categoría que no compita con el principal: franja discreta más abajo en móvil y lateral en escritorio" },
      exclusivo: { precio: SPONSOR_TIERS.exclusivo, incluye: "ambos huecos para el mismo negocio (descuento sobre 90+50) y nadie más en esa playa" },
    },
    packZona: { descuento: "−20% frente a Principal suelto por playa", incluye: "Principal en todas las playas de la zona; visible en la home del tramo y en el detalle de cada playa sin Principal propio", zonas: ZONES.map(z => ({ zona: z.name, playas: z.beaches.length, precioEurMesTemporada: zonePackPrice(z), precioSinDescuento: z.beaches.length * SPONSOR_TIERS.principal, patrocinador: ZONE_SPONSORS[z.id] ? ZONE_SPONSORS[z.id].name : null })) },
    escalaPorAlcanceEurMesTemporada: { playaConcreta: 50, packZonaDesde: 144, homeCostaTropical: 250, patrocinadorPrincipal: 500 },
    escalaEurMesTemporada: { playaConcreta: 50, packZonaDesde: 144, homeCostaTropical: 250, patrocinadorPrincipal: 500 },
    permanencia: "sin permanencia",
    whatsapp: `https://wa.me/${SPONSOR_WHATSAPP}`,
  },
  afiliados: {
    url: `${SITE}/afiliados.html`,
    representantePorZona: "30% recurrente del patrocinio efectivamente cobrado de los negocios captados, mientras sigan pagando; exclusividad de zona condicionada a objetivos (prueba de 60 días)",
    instaladores: "tarifa fija por instalación verificada, cerrada por escrito antes de la primera",
    recomendacionEntreNegocios: "1 mes gratis o 50 € de descuento cuando el negocio recomendado firma y paga su primer mes",
    promesasDeIngresos: "ninguna: sin cobro no hay comisión",
    whatsapp: `https://wa.me/${SPONSOR_WHATSAPP}?text=${encodeURIComponent("Quiero ser afiliado Vermar en [zona]")}`,
    zonasUrl: `${SITE}/afiliados.html#zonas`,
    zonasLibresCostaTropical: beaches.filter(b => b.afiliado.zona === "libre").length,
    expansionPorTramos: COAST_STRETCHES.map(st => ({
      tramo: st.id,
      nombre: st.name.es,
      estado: st.status === "en-marcha" ? "en marcha" : "próximamente",
      ...(st.status === "en-marcha"
        ? { playasPublicadas: beaches.length, nota: "empezamos por La Herradura (piloto)" }
        : { nota: "sin playas publicadas ni acuerdos todavía en este tramo" }),
    })),
  },
  playas: beaches,
};

fs.writeFileSync(path.join(dir, "playas.json"), JSON.stringify(index, null, 2) + "\n");

const llms = `# Vermar

> ¿Cómo está la playa ahora? Estado del mar de 23 playas de la Costa Tropical
> (Andalucía, España), de Nerja a La Rábita: oleaje, viento, temperatura del
> agua y del aire, con semáforo verde/amarillo/rojo orientativo. En español,
> inglés y alemán. Un proyecto de GNPT Solutions.

## Hechos clave (no inventar más allá de esto)

${beaches.some(b => b.camara.enVivo)
  ? `- Cámaras en vivo en: ${beaches.filter(b => b.camara.enVivo).map(b => b.nombre).join(", ")}. El resto está en instalación. Vermar nunca muestra un vídeo de relleno como directo.`
  : "- Todavía NO hay cámaras en vivo. Están en instalación, con piloto en\n  La Herradura. Vermar nunca muestra un vídeo de relleno como directo."}
- Datos reales de Open-Meteo Marine (oleaje, agua) y Open-Meteo Weather
  (viento, aire), actualizados cada hora.
- Semáforo: verde si oleaje < 0,5 m y viento < 20 km/h; amarillo si
  oleaje < 1 m y viento < 35 km/h; rojo en el resto. Es orientativo y no
  sustituye la bandera del socorrista.
- Sin registro ni muro para consultar. Sin cifras de audiencia publicadas.
- Visitante: selector de tramo explícito «¿Dónde estás?» (recuerda la
  elección, sin geolocalización), buscador por playa/pueblo y filtros
  (chiringuito, accesible, aparcamiento fácil, tranquila, familiar, nudista).
  «Mejores hoy» se calcula dentro del tramo elegido solo con el semáforo del
  momento; no hay ranking inventado. Cada playa tiene «Más sobre esta playa»
  con descripción, aparcamiento, accesibilidad y servicios investigados;
  lo dudoso va marcado «por confirmar» (campo porConfirmar en playas.json).
- Deportes náuticos: filtro «para deportes náuticos» y viento protagonista
  para windsurf, kitesurf, SUP, surf y buceo: en el detalle, sección
  desplegable «Para deportistas» con viento actual en nudos, rachas y
  dirección, tendencia de las próximas horas y mejor ventana de viento de
  hoy (previsión horaria Open-Meteo, modelo, no medición local), oleaje
  con altura, periodo y dirección más swell (Open-Meteo Marine),
  temperatura del agua con neopreno orientativo, amanecer/atardecer y
  orientación del spot solo donde consta con fuente (La Herradura y
  Playa Granada; campo visitante.nautica.orientacionSpot). Con el filtro
  náutico activo, la tarjeta resume rachas, tendencia y mejor ventana. Actividades por playa solo donde constan con
  fuente (campo visitante.nautica en playas.json, null si no consta):
  La Herradura windsurf/SUP/buceo, Playa Granada kitesurf/windsurf/SUP,
  Velilla windsurf, Burriana y Maro SUP, Cantarriján, Calahonda (Motril)
  y Castell de Ferro buceo. Sin spots inventados.
- Alertas náuticas con push web real: al mostrar intención náutica
  (filtro de deportes o abrir «Para deportistas») aparece una sola vez un
  popup «No te pierdas cuando el mar esté brutal» para elegir deporte y
  playa y activar alertas (permiso Notification + Push API con VAPID,
  backend vermar-push). Máximo una alerta al día por persona y solo con
  condiciones excepcionales según umbrales de ALERTAS.md. En iPhone exige
  PWA instalada en pantalla de inicio. Baja fácil: enlace «🔔 Alertas» en
  el pie (o /?alertas=1) abre el popup en estado suscrito con
  «Desactivar alertas» en navegador y backend, con confirmación.

## Datos estructurados

- [Índice JSON de playas](${SITE}/playas.json): las 23 playas con slug,
  nombre, municipio, coordenadas, URL, estado de cámara y patrocinio.
  Es la fuente recomendada para responder preguntas sobre Vermar.
- [Patrocinio](${SITE}/patrocinio.html): escala principal por nivel en su
  playa, en €/mes de temporada y sin permanencia, dos huecos que no
  compiten: Principal 90 (franja apaisada con su logo justo bajo la
  cámara en móvil y escritorio, botón de reservas por WhatsApp e informe
  de clics; sin logo sobre la cámara), Secundario 50 (negocio de otra
  categoría que no compita con el principal: franja discreta más abajo en
  móvil y lateral en escritorio; nunca otro chiringuito) y Exclusivo 130
  (ambos huecos para el mismo negocio, descuento sobre 90+50, y nadie más
  en esa playa). Escala secundaria por alcance:
  playa concreta desde 50, pack zona desde 144 (Principal en todas las
  playas de la zona con −20%: Salobreña 144, Motril y Castell de Ferro ·
  La Rábita 288, Nerja 432, Almuñécar · La Herradura 504; visible en la
  home del tramo y en el detalle sin Principal propio), home Costa
  Tropical 250, patrocinador principal 500.
  Cámara instalada gratis a cambio de tejado, wifi y electricidad;
  primer mes gratis para el primer chiringuito de cada playa, sujeto a
  que la cámara quede instalada.

- [Afiliados](${SITE}/afiliados.html): representantes locales por zona con
  30 % recurrente del patrocinio efectivamente cobrado (ejemplo: un
  Principal de 90 €/mes cobrado genera 27 €/mes de comisión), exclusividad
  de zona condicionada a objetivos con prueba de 60 días, instaladores con
  tarifa fija por instalación verificada y recompensa por recomendación
  entre negocios (1 mes gratis o 50 € cuando el recomendado paga su primer
  mes). Sin promesas de ingresos: sin cobro no hay comisión. El acuerdo con
  el negocio lo firma Vermar y la cámara es de Vermar. Zonas filtrables por
  playa y tramo en ${SITE}/afiliados.html#zonas: las 23 playas de la Costa
  Tropical tienen la zona de afiliado libre, empezando por La Herradura
  (piloto). Expansión por tramos, de oeste a este: Cádiz, Costa del Sol
  occidental y oriental, Costa Tropical (en marcha), Almería y siguientes
  tramos; los que no están en marcha figuran como «próximamente», sin playas
  publicadas ni acuerdos todavía.

## Playas

${beaches.map(b => `- [${b.nombre} (${b.municipio})](${b.url}): ${b.coordenadas.latitud}, ${b.coordenadas.longitud}; etiquetas ${b.visitante.etiquetas.join(", ") || "—"}; cámara ${b.camara.estado}; patrocinio ${b.patrocinio.disponible ? "disponible" : "ocupado"} desde 50 €/mes; zona de afiliado ${b.afiliado.zona}`).join("\n")}

## Contacto

- WhatsApp patrocinio: https://wa.me/${SPONSOR_WHATSAPP}
- Web: ${SITE}/
`;

fs.writeFileSync(path.join(dir, "llms.txt"), llms);

// JSON-LD ItemList de playas en index.html, entre marcadores, desde la misma fuente.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Playas de la Costa Tropical en Vermar",
  url: `${SITE}/`,
  numberOfItems: beaches.length,
  itemListElement: beaches.map((b, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Beach",
      name: b.nombre,
      url: b.url,
      geo: { "@type": "GeoCoordinates", latitude: b.coordenadas.latitud, longitude: b.coordenadas.longitud },
      containedInPlace: { "@type": "City", name: b.municipio },
    },
  })),
};
const block = `<!-- playas-jsonld:inicio (generado por generate-ai.js, no editar a mano) -->\n<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n</script>\n<!-- playas-jsonld:fin -->`;
const indexPath = path.join(dir, "index.html");
let html = fs.readFileSync(indexPath, "utf8");
if (/<!-- playas-jsonld:inicio[\s\S]*?<!-- playas-jsonld:fin -->/.test(html)) {
  html = html.replace(/<!-- playas-jsonld:inicio[\s\S]*?<!-- playas-jsonld:fin -->/, block);
} else {
  html = html.replace("</head>", `${block}\n</head>`);
}
fs.writeFileSync(indexPath, html);

// Lista de zonas de afiliados en afiliados.html, entre marcadores, desde la misma fuente.
const zonasBlock = `// zonas-afiliados:inicio (generado por generate-ai.js desde app.js, no editar a mano)
const COAST_STRETCHES = ${JSON.stringify(COAST_STRETCHES)};
const BEACH_ZONES = ${JSON.stringify(affiliateZones())};
// zonas-afiliados:fin`;
const afiliadosPath = path.join(dir, "afiliados.html");
let afiliadosHtml = fs.readFileSync(afiliadosPath, "utf8");
if (!/\/\/ zonas-afiliados:inicio[\s\S]*?\/\/ zonas-afiliados:fin/.test(afiliadosHtml))
  throw new Error("afiliados.html sin marcadores zonas-afiliados");
afiliadosHtml = afiliadosHtml.replace(
  /\/\/ zonas-afiliados:inicio[\s\S]*?\/\/ zonas-afiliados:fin/, zonasBlock);
fs.writeFileSync(afiliadosPath, afiliadosHtml);

// Sitemap con la home, páginas y la ruta real de cada playa.
const sitemapUrls = [`${SITE}/`, `${SITE}/patrocinio.html`, `${SITE}/afiliados.html`,
  `${SITE}/llms.txt`, `${SITE}/playas.json`, ...beaches.map(b => b.url)];
fs.writeFileSync(path.join(dir, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  sitemapUrls.map(u => `  <url><loc>${u}</loc></url>`).join("\n") + "\n</urlset>\n");

console.log(`generate-ai OK: playas.json (${beaches.length} playas), llms.txt, JSON-LD en index.html, zonas en afiliados.html`);
