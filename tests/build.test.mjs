// Tests for the data builder (zsBouw) with a small synthetic neighbourhood and a fake fetch.
// No network: every PDOK / 3DBAG request is answered here. Run: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SRC = new URL("../src/sun-shadow-card.js", import.meta.url);

// Load the card in a minimal browser-like context and expose a few internal functions (the file is one closure).
function laad(fetch) {
  const code = readFileSync(SRC, "utf8").replace(/\n\}\)\(\);\s*$/, "\nglobalThis.__ssc = { zsBouw, zsEigenPerceel, zsBinnenG };\n})();\n");
  assert.ok(code.includes("globalThis.__ssc"), "closure end not found");
  const window = {};
  const ctx = {
    window, fetch, console: { info() {}, log() {}, warn() {} }, navigator: { language: "en" },
    document: { querySelector: () => null }, HTMLElement: class {},
    customElements: { get: () => undefined, define() {} },
    setTimeout: (f) => setImmediate(f),   // no real waiting between 3DBAG retries
    btoa, atob, Date, Math, JSON, Promise, Map, Set, Error,
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(code, ctx);
  return ctx.__ssc;
}

// --- synthetic neighbourhood, metres relative to the requested point (x east, y north) ---
const sq = (x1, y1, x2, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]];
const HUIS = sq(-4, -2, 4, 8);            // own house, contains the location
const BUREN = sq(6, -2, 14, 8);           // neighbour's house, on the neighbour's plot
const KAVEL = sq(-5, -12, 5, 20);         // own plot (320 m²)
const KAVEL_BUREN = sq(5, -12, 15, 20);
// large municipal parcel around the plots, with both plots as ONE hole (issue #1)
const GEMEENTE = [sq(-200, -200, 200, 200), sq(-5, -12, 15, 20)];
const GRAS = [sq(-50, -50, 50, 50), sq(-5, -12, 15, 20)];   // BGT grass area with the plots as a hole

const verschuif = (ring, X0, Y0) => ring.map(([x, y]) => [x + X0, y + Y0]);
const pol = (rings, X0, Y0, props = {}) => ({ type: "Feature", properties: props, geometry: { type: "Polygon", coordinates: rings.map((r) => verschuif(r, X0, Y0)) } });
const midden = (u) => { const b = new URL(u).searchParams.get("bbox").split(",").map(Number); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
const json = (o) => ({ ok: true, status: 200, json: async () => o });

// minimal uncompressed float32 GeoTIFF (one strip, little-endian), height h(x, y) in metres on a 0.5 m grid
function tiff(x0, x1, y0, y1, h) {
  const px = 0.5, W = Math.ceil((x1 - x0) / px), H = Math.ceil((y1 - y0) / px), tags = 9;
  const ifd = 8, extra = ifd + 2 + tags * 12 + 4, data = extra + 24 + 48;
  const b = Buffer.alloc(data + W * H * 4);
  b.write("II", 0); b.writeUInt16LE(42, 2); b.writeUInt32LE(ifd, 4); b.writeUInt16LE(tags, ifd);
  const tag = (i, t, ty, c, v) => { const o = ifd + 2 + i * 12; b.writeUInt16LE(t, o); b.writeUInt16LE(ty, o + 2); b.writeUInt32LE(c, o + 4); b.writeUInt32LE(v, o + 8); };
  tag(0, 256, 4, 1, W); tag(1, 257, 4, 1, H); tag(2, 259, 3, 1, 1); tag(3, 273, 4, 1, data); tag(4, 278, 4, 1, H);
  tag(5, 279, 4, 1, W * H * 4); tag(6, 339, 3, 1, 3); tag(7, 33550, 12, 3, extra); tag(8, 33922, 12, 6, extra + 24);
  [px, px, 0].forEach((v, i) => b.writeDoubleLE(v, extra + i * 8));
  [0, 0, 0, x0, y1, 0].forEach((v, i) => b.writeDoubleLE(v, extra + 24 + i * 8));
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) b.writeFloatLE(h(x0 + (i + 0.5) * px, y1 - (j + 0.5) * px), data + (j * W + i) * 4);
  return { ok: true, status: 200, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) };
}

// fake services; `bag3d(n)` answers the n-th 3DBAG request (n = 1, 2, …)
function diensten(bag3d) {
  let X0 = null, Y0 = null; const tel = { bag3d: 0 };
  const fetch = async (u) => {
    u = String(u);
    if (u.includes("/kadaster/bag/")) {
      [X0, Y0] = midden(u);
      return json({ features: [pol([HUIS], X0, Y0, { identificatie: "0001100000000001" }), pol([BUREN], X0, Y0, { identificatie: "0001100000000002" })], links: [] });
    }
    if (u.includes("brk-kadastrale-kaart")) {
      const [x, y] = midden(u);   // own plot first, the large parcel last: the old code kept the last hit
      return json({ features: [pol([KAVEL], x, y), pol([KAVEL_BUREN], x, y), pol(GEMEENTE, x, y)], links: [] });
    }
    if (u.includes("begroeidterreindeel") && !u.includes("onbegroeid")) { const [x, y] = midden(u); return json({ features: [pol(GRAS, x, y)], links: [] }); }
    if (u.includes("/lv/bgt/")) return json({ features: [], links: [] });
    if (u.includes("/ahn/wcs")) {
      const q = new URL(u).searchParams.getAll("SUBSET").map((s) => s.slice(2, -1).split(",").map(Number));
      const [[x0, x1], [y0, y1]] = q, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, dsm = u.includes("dsm");
      const inHuis = (x, y) => [HUIS, BUREN].some((r) => x - cx > r[0][0] && x - cx < r[1][0] && y - cy > r[0][1] && y - cy < r[2][1]);
      return tiff(x0, x1, y0, y1, (x, y) => (dsm && inHuis(x, y) ? 7.5 : 0));
    }
    if (u.includes("api.3dbag.nl")) { tel.bag3d++; return bag3d(tel.bag3d); }
    throw new Error("unexpected request " + u);
  };
  return { fetch, tel };
}
const fout502 = () => ({ ok: false, status: 502 });
const leeg3d = () => json({ features: [], metadata: { transform: { scale: [0.001, 0.001, 0.001], translate: [0, 0, 0] } }, links: [] });
const CFG = { latitude: 52.0115, longitude: 4.7106, radius: 60 };   // public example location (Gouda, Markt)
const oppPlat = (p) => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(a / 2); };

test("own parcel: the smallest parcel that contains the location, a parcel with the location in a hole is skipped", async () => {
  const { fetch } = diensten(leeg3d);
  const d = await laad(fetch).zsBouw(CFG, null);
  assert.equal(d.v, 2);
  assert.ok(Math.abs(oppPlat(d.perceel) - 320) < 2, `own plot expected, got ${oppPlat(d.perceel).toFixed(0)} m²`);
  const soort = Object.fromEntries(d.panden.map((b) => [b.slice(2).length > 0 && b[2] < 5 ? "eigen" : "buren", b[1]]));
  assert.equal(soort.eigen, 1, "own building");
  assert.equal(soort.buren, 0, "the neighbour's house is not an outbuilding of the own plot");
});

test("zsEigenPerceel: hole in a MultiPolygon, and no parcel at all", () => {
  const { fetch } = diensten(leeg3d);
  const { zsEigenPerceel, zsBinnenG } = laad(fetch);
  const lok = (r) => r.slice(0, -1);
  const groot = { geometry: { type: "MultiPolygon", coordinates: [GEMEENTE, [sq(300, 300, 310, 310)]] } };
  assert.equal(zsEigenPerceel([groot], lok), null);
  const kavel = { geometry: { type: "Polygon", coordinates: [KAVEL] } };
  assert.deepEqual(zsEigenPerceel([groot, kavel], lok), lok(KAVEL));
  assert.deepEqual(zsEigenPerceel([kavel, groot], lok), lok(KAVEL));
  assert.equal(zsBinnenG(0, 0, lok(GEMEENTE[0]), [lok(GEMEENTE[1])]), false);
  assert.equal(zsBinnenG(100, 0, lok(GEMEENTE[0]), [lok(GEMEENTE[1])]), true);
});

test("BGT areas keep their holes", async () => {
  const { fetch } = diensten(leeg3d);
  const d = await laad(fetch).zsBouw(CFG, null);
  assert.equal(d.groen.length, 1);
  assert.equal(d.groen[0].length, 2, "outer ring + hole");
});

test("3DBAG page that fails twice is retried, no fallback", async () => {
  const { fetch, tel } = diensten((n) => (n <= 2 ? fout502() : leeg3d()));
  const d = await laad(fetch).zsBouw(CFG, null);
  assert.equal(tel.bag3d, 3);
  assert.equal(d.bag3d_fout, undefined);
});

test("3DBAG down: the build still works, with flat blocks from BAG + AHN4", async () => {
  const { fetch, tel } = diensten(fout502);
  const d = await laad(fetch).zsBouw(CFG, null);
  assert.equal(tel.bag3d, 3, "3 attempts");
  assert.equal(d.bag3d_fout, true);
  assert.equal(d.g3d.length, 2);
  const eigen = d.g3d.find((g) => g[0] === 1);
  assert.ok(eigen, "own building as a block");
  const z = eigen[1].filter((_, i) => i % 3 === 2);
  assert.ok(Math.max(...z) >= 70 && Math.max(...z) <= 80, "roof at the AHN4 height (7.5 m)");
  assert.equal(eigen[2].filter((f) => f[0] === 1).length, 1, "one flat roof");
  assert.equal(eigen[2].filter((f) => f[0] === 0).length, 4, "four walls");
});
