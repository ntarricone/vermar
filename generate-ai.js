// Genera los ficheros IA-friendly desde la misma fuente de datos que la web
// (BEACHES y SPONSORS de app.js), sin duplicar la lista de playas a mano.
// Uso: node generate-ai.js   (regenera playas.json, llms.txt y el JSON-LD de index.html)
const fs = require("fs");
const path = require("path");
const { BEACHES, SPONSORS, SPONSOR_WHATSAPP } = require("./app.js");

const SITE = "https://vermar.onrender.com";
const dir = __dirname;

const beaches = BEACHES.map(b => ({
  slug: b.id,
  nombre: b.name,
  municipio: b.town,
  coordenadas: { latitud: b.lat, longitud: b.lon },
  url: `${SITE}/#playa-${b.id}`,
  camara: {
    enVivo: false,
    estado: b.pilot ? "piloto en instalación" : "en instalación",
  },
  patrocinio: {
    disponible: !SPONSORS[b.id],
    patrocinadorActual: SPONSORS[b.id] ? SPONSORS[b.id].name : null,
    precioEurMesTemporada: 50,
    url: `${SITE}/patrocinio.html`,
    whatsapp: `https://wa.me/${SPONSOR_WHATSAPP}?text=${encodeURIComponent(`Hola, quiero patrocinar la playa ${b.name} en Vermar`)}`,
  },
}));

const index = {
  nombre: "Vermar",
  descripcion:
    "Estado del mar de 23 playas de la Costa Tropical (de Nerja a La Rábita): oleaje, viento y temperatura del agua, con semáforo verde/amarillo/rojo orientativo.",
  url: `${SITE}/`,
  idiomas: ["es", "en", "de"],
  proyectoDe: "GNPT Solutions",
  camaras:
    "Todavía no hay cámaras en vivo: están en instalación, con piloto en La Herradura. Vermar nunca muestra un directo falso.",
  datos:
    "Oleaje y temperatura del agua de Open-Meteo Marine; viento y temperatura del aire de Open-Meteo Weather. Actualización horaria. El semáforo es orientativo y no sustituye la bandera del socorrista.",
  semaforo: {
    verde: "oleaje < 0,5 m y viento < 20 km/h: para bañarse",
    amarillo: "oleaje < 1 m y viento < 35 km/h: con cuidado",
    rojo: "resto de casos: mejor no bañarse",
  },
  patrocinio: {
    url: `${SITE}/patrocinio.html`,
    escalaEurMesTemporada: { playaConcreta: 50, zona: 120, homeCostaTropical: 250, patrocinadorPrincipal: 500 },
    permanencia: "sin permanencia",
    whatsapp: `https://wa.me/${SPONSOR_WHATSAPP}`,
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

- Todavía NO hay cámaras en vivo. Están en instalación, con piloto en
  La Herradura. Vermar nunca muestra un vídeo de relleno como directo.
- Datos reales de Open-Meteo Marine (oleaje, agua) y Open-Meteo Weather
  (viento, aire), actualizados cada hora.
- Semáforo: verde si oleaje < 0,5 m y viento < 20 km/h; amarillo si
  oleaje < 1 m y viento < 35 km/h; rojo en el resto. Es orientativo y no
  sustituye la bandera del socorrista.
- Sin registro ni muro para consultar. Sin cifras de audiencia publicadas.

## Datos estructurados

- [Índice JSON de playas](${SITE}/playas.json): las 23 playas con slug,
  nombre, municipio, coordenadas, URL, estado de cámara y patrocinio.
  Es la fuente recomendada para responder preguntas sobre Vermar.
- [Patrocinio](${SITE}/patrocinio.html): valores y escala de precios.
  Playa concreta 50 €/mes de temporada, zona 120 €/mes, home Costa
  Tropical 250 €/mes, patrocinador principal 500 €/mes. Sin permanencia.
  Cámara instalada gratis a cambio de tejado, wifi y electricidad;
  primer mes gratis para el primer chiringuito de cada playa, sujeto a
  que la cámara quede instalada.

## Playas

${beaches.map(b => `- [${b.nombre} (${b.municipio})](${b.url}): ${b.coordenadas.latitud}, ${b.coordenadas.longitud}; cámara ${b.camara.estado}; patrocinio ${b.patrocinio.disponible ? "disponible" : "ocupado"} desde 50 €/mes`).join("\n")}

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

console.log(`generate-ai OK: playas.json (${beaches.length} playas), llms.txt, JSON-LD en index.html`);
