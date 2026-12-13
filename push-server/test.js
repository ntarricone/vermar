// Tests del backend push: umbrales, ventana, endpoints y métricas.
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
process.env.DATA_FILE = path.join(os.tmpdir(), `vermar-push-test-${process.pid}.json`);
process.env.METRICS_TOKEN = "test-token";
const { bestWindow, hourOk, alertText } = require("./evaluator");
const { server } = require("./server");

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
  await new Promise(r => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (p, body, headers = {}) => fetch(base + p, {
    method: "POST", headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body) });

  const key = await (await fetch(base + "/api/vapid-public-key")).json();
  assert.ok(key.publicKey.length > 50, "clave pública VAPID");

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
