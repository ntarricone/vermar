const assert = require("assert");
const fs = require("fs");
const { light, BEACHES, SPONSORS, SPONSOR_WHATSAPP, sponsorFor, sponsorWhatsAppUrl, sponsorTextFor, T, fetchJson, fetchBeach, loadCache, saveCache } = require("./app.js");
assert.strictEqual(light(0.2, 8), "green");
assert.strictEqual(light(0.7, 10), "yellow");
assert.strictEqual(light(0.2, 28), "yellow");
assert.strictEqual(light(1.4, 10), "red");
assert.strictEqual(light(0.2, 50), "red");
assert.strictEqual(BEACHES.length, 23);
assert.strictEqual(new Set(BEACHES.map(b=>b.id)).size, BEACHES.length, "ids únicos");
for (const b of BEACHES) assert.ok(b.lat>36.6 && b.lat<36.8 && b.lon>-4 && b.lon<-3.1, "coords Costa Tropical "+b.id);
const html = fs.readFileSync("index.html", "utf8") + fs.readFileSync("app.js", "utf8");
assert.ok(!html.includes("jfKfPfyJRdk"), "no lo-fi fake live");
assert.ok(html.includes("sin directo falso"));
assert.ok(html.includes("gnpt-solutions.onrender.com"));
assert.ok(html.includes("wa.me"));
const pat = fs.readFileSync("patrocinio.html", "utf8");
for (const price of ['"50"', '"120"', '"250"', '"500"']) assert.ok(pat.includes(price), "escala " + price);
assert.ok(pat.includes("cuanto más genérico, más caro"));
assert.ok(pat.includes("34652238918"), "CTA WhatsApp");
assert.ok(pat.includes("sin permanencia") && pat.includes("primer mes"));
assert.ok(pat.includes("Directo real, nunca falso"));
assert.ok(html.includes("patrocinio.html"), "enlazada desde home y detalle");


// Patrocinio por playa: un hueco por slug, sin negocios inventados (todos null).
assert.deepStrictEqual(Object.keys(SPONSORS).sort(), BEACHES.map(b => b.id).sort());
assert.ok(Object.values(SPONSORS).every(s => s === null), "sin patrocinadores inventados");
assert.strictEqual(SPONSOR_WHATSAPP, "34652238918");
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
assert.strictEqual(T.es.demoTag, "Patrocinador demo");
assert.strictEqual(T.es.sponsorCard, "Patrocina esta playa");
assert.ok(html.includes("beach-sponsor") && html.includes("sponsor-slot"));
// Carga de patrocinador real: nombre/texto/enlace/logo, texto por idioma con fallback.
const real = { name: "Ejemplo", text: { es: "Hola", de: "Hallo" }, url: "https://example.com", logo: "https://example.com/logo.png" };
assert.strictEqual(sponsorFor("la-herradura", { "la-herradura": real }), real);
assert.strictEqual(sponsorTextFor(real, "de"), "Hallo");
assert.strictEqual(sponsorTextFor(real, "en"), "Hola");
assert.strictEqual(sponsorTextFor({ text: "Plano" }, "de"), "Plano");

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
  const good = { wave: 0.2, wind: 8, water: 16.6, air: 19, time: "2026-12-13T13:00", sunrise: "08:10", sunset: "17:55" };
  saveCache(store, { "la-herradura": good, rota: { wave: "x" } });
  const loaded = loadCache(store);
  assert.ok(loaded.savedAt, "caché con hora de guardado");
  assert.deepStrictEqual(loaded.data["la-herradura"], good);
  assert.strictEqual(loaded.data.rota, undefined, "entradas inválidas fuera");
  store.v = "{no-json";
  assert.strictEqual(loadCache(store), null);

  console.log("vermar tests OK");
})().catch(e => { console.error(e); process.exit(1); });
