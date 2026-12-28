// Strawberry, whole or cut, inside and out.
import { TAU, clamp, mix, smooth, random, noise, fbm, hex, mixc, norm, dot, sampleField } from "./geo.js";
const lin = hex;
/** Radius of the fruit in each direction from its middle, same outline as the website's own strawberry. */
const table = (() => {
  const pts = [];
  for (let i = 0; i <= 600; i++) { const a = (i / 600) * Math.PI, c = Math.cos(a), s = Math.sin(a); const w = 0.58 + 0.46 * smooth(-1.08, 0.46, c); const r = s * w, y = c * (1.12 - 0.22 * c); pts.push([Math.atan2(r, y), Math.hypot(r, y)]); }
  const n = 256, out = new Float32Array(n + 1); let k = 0;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; while (k < pts.length - 2 && pts[k + 1][0] < a) k++; const [a0, r0] = pts[k], [a1, r1] = pts[k + 1]; out[i] = mix(r0, r1, clamp((a - a0) / (a1 - a0 || 1))); }
  return (a) => { const x = clamp(a / Math.PI) * n, i = Math.min(n - 1, x | 0); return mix(out[i], out[i + 1], x - i); };
})();
export function berry(seed, { tall = 1, wide = 1, seedCount = 150 } = {}) {
  const r = random(seed), w1 = r() * 6, w2 = r() * 6, w3 = r() * 6, bump = 0.6 + r() * 0.9;
  const radius = (x, y, z) => { const phi = Math.atan2(z, x), a = Math.atan2(Math.hypot(x, z), y); const s = Math.sin(a); return table(a) * (1 + s * bump * (0.035 * Math.cos(2 * phi + w1) + 0.024 * Math.cos(3 * phi + w2 + a) + 0.012 * Math.cos(5 * phi + w3 - a))); };
  // Golden spiral, the way real seeds grow.
  const seeds = []; const steps = 300, from = 0.42, to = Math.PI - 0.1; const cum = [0];
  for (let i = 1; i <= steps; i++) { const a = mix(from, to, i / steps); cum.push(cum[i - 1] + Math.sin(a) * table(a) ** 2 * (1 + 0.5 * smooth(1, 2.9, a))); }
  for (let i = 0; i < seedCount; i++) { const t = ((i + 0.5) / seedCount) * cum[steps]; let k = 1; while (cum[k] < t) k++; const a = mix(from, to, k / steps) + (r() - 0.5) * 0.05, phi = (i * Math.PI * (3 - Math.sqrt(5)) + (r() - 0.5) * 0.09) % TAU; const d = [Math.sin(a) * Math.cos(phi), Math.cos(a), Math.sin(a) * Math.sin(phi)]; const R = radius(...d); seeds.push([d[0] * R, d[1] * R, d[2] * R, 0.85 + r() * 0.3]); }
  const cells = new Map(), C = 0.3, key = (x, y, z) => ((x + 20) * 64 + y + 20) * 64 + z + 20;
  seeds.forEach((s, i) => { const x = Math.floor(s[0] / C), y = Math.floor(s[1] / C), z = Math.floor(s[2] / C); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const k = key(x + a, y + b, z + c); (cells.get(k) ?? cells.set(k, []).get(k)).push(i); } });
  const dimple = (x, y, z) => { let d = 0; for (const i of cells.get(key(Math.floor(x / C), Math.floor(y / C), Math.floor(z / C))) ?? []) { const s = seeds[i]; d += Math.exp(-((x - s[0]) ** 2 + (y - s[1]) ** 2 + (z - s[2]) ** 2) / 0.0074); } return Math.min(1, d); };
  /** Distance to the skin, dimples included. */
  const skin = (X, Y, Z) => { const x = X / wide, y = Y / tall, z = Z / wide; const l = Math.hypot(x, y, z); if (l < 1e-6) return -0.6; const d = (l - radius(x, y, z)) * 0.93; return Math.abs(d) < 0.16 ? d + 0.055 * dimple(x, y, z) + 0.006 * (noise(x * 14, y * 14, z * 14) - 0.5) : d; };
  const red = lin("#c20c0a"), bright = lin("#dc2512"), deep = lin("#8c0406"), pale = lin("#ee9070");
  const skinColour = (X, Y, Z) => { const x = X / wide, y = Y / tall, z = Z / wide; const m = fbm(x * 1.8 + seed, y * 1.8, z * 1.8) - 0.47; let c = mixc(red, m > 0 ? bright : deep, clamp(Math.abs(m) * 2.4)); c = mixc(c, deep, dimple(x, y, z) * 0.5); return mixc(c, pale, smooth(0.62, 0.98, y + m * 0.4) * 0.85); };
  const rim = lin("#c40f0c"), flesh = lin("#e23a26"), pink = lin("#ef7a5e"), white = lin("#fccfba"), vein = lin("#f9c4ac");
  /** Colour on a cut face: red edge, pink flesh, white heart, and a pale thread to every seed. */
  const fleshColour = (X, Y, Z) => {
    const x = X / wide, y = Y / tall, z = Z / wide; const l = Math.hypot(x, y, z); const R = radius(x, y, z);
    const core = Math.hypot(x / 0.27, (y - 0.05) / 0.7, z / 0.27) + (fbm(x * 5 + seed, y * 5, z * 5) - 0.47) * 0.35;
    const t = clamp(l / R); const n = fbm(x * 9, y * 9 + seed, z * 9) - 0.47;
    let c = mixc(flesh, rim, smooth(0.8, 0.97, t + n * 0.06));
    c = mixc(pink, c, smooth(0.95, 1.75, core + n * 0.3));
    c = mixc(white, c, smooth(0.55, 1.05, core + n * 0.25));
    // Threads run from the heart out to the seeds.
    const a = Math.atan2(y - 0.1 + 0.55 * smooth(0, 1, t) * 0, Math.hypot(x, z) * Math.sign(x + z || 1)); const fibre = Math.pow(0.5 + 0.5 * Math.sin(a * 21 + n * 7 + fbm(x * 2.2 + 3, y * 2.2, z * 2.2) * 16), 4) * (0.5 + fbm(x * 4, y * 4 + 9, z * 4));
    c = mixc(c, vein, fibre * 0.62 * smooth(0.75, 1.15, core) * (1 - smooth(0.82, 0.97, t)));
    const ring = Math.exp(-(((core - 1.02) / 0.09) ** 2)); c = mixc(c, white, ring * 0.35);
    return c;
  };
  return { skin, skinColour, fleshColour, seeds, tall, wide };
}
const soft = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + (h * h * k) / 4; };

/** A piece of fruit. Cuts are [nx, ny, nz, d]: what lies beyond each plane is gone. */
export function piece(b, cuts, h) {
  cuts = cuts.map(([x, y, z, d]) => [...norm([x, y, z]), d]);
  const field = (x, y, z) => { let d = b.skin(x, y, z); for (const c of cuts) { const q = c[0] * x + c[1] * y + c[2] * z - c[3] + 0.012 * (noise(x * 5, y * 5, z * 5) - 0.5); d = soft(d, q, 0.05); } return d; };
  const X = 1.12 * b.wide, Yt = 1.0 * b.tall, Yb = -1.42 * b.tall; const min = [-X, Yb, -X], max = [X, Yt, X];
  for (const c of cuts) for (let k = 0; k < 3; k++) { const o = [0, 1, 2].filter((q) => q !== k); if (Math.abs(c[o[0]]) + Math.abs(c[o[1]]) < 0.02) { if (c[k] > 0) max[k] = Math.min(max[k], c[3] + 0.08); else min[k] = Math.max(min[k], -c[3] - 0.08); } }
  const mesh = sampleField(field, min, max, h); const nv = mesh.p.length / 3; mesh.c = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) { const q = mesh.p.subarray(i * 3, i * 3 + 3); let cut = -1e9; for (const c of cuts) cut = Math.max(cut, c[0] * q[0] + c[1] * q[1] + c[2] * q[2] - c[3]); const s = b.skin(q[0], q[1], q[2]); mesh.c.set(mixc(b.skinColour(...q), b.fleshColour(...q), smooth(-0.045, 0.0, cut - s - 0.03)), i * 3); }
  return { mesh, seeds: seedMesh(b, cuts) };
}
/** All the seeds still on a piece, as one mesh. */
function seedMesh(b, cuts, around = 10, down = 7) {
  const p = [], n = [], c = [], t = []; const r = random(77); const gold = hex("#d9a03c"), straw = hex("#efcf85"), rust = hex("#a9562a");
  for (const s of b.seeds) {
    const at = [s[0] * b.wide, s[1] * b.tall, s[2] * b.wide]; if (cuts.some((k) => dot(k, at) > k[3] - 0.045)) { r(); continue; }
    const flat = norm([at[0], at[1] * 0.55 + 0.12, at[2]]); const out = norm([flat[0], flat[1], flat[2]]);
    let up = [0, 1, 0]; const k = dot(up, out); up = norm([up[0] - out[0] * k, up[1] - out[1] * k, up[2] - out[2] * k]);
    const side = [up[1] * out[2] - up[2] * out[1], up[2] * out[0] - up[0] * out[2], up[0] * out[1] - up[1] * out[0]];
    const size = s[3], tint = r(), col = mixc(gold, tint > 0.45 ? straw : rust, Math.abs(tint - 0.45) * 0.9); const base = p.length / 3;
    const d0 = b.skin(at[0], at[1], at[2]); const o = [at[0] - out[0] * (d0 - 0.012), at[1] - out[1] * (d0 - 0.012), at[2] - out[2] * (d0 - 0.012)];
    for (let i = 0; i <= down; i++) { const a = (i / down) * Math.PI, y = Math.cos(a), q = Math.sin(a) * (1 - 0.42 * smooth(-0.4, 1, y)); for (let j = 0; j < around; j++) { const f = (j / around) * TAU, x = Math.cos(f) * q, z = Math.sin(f) * q; const v = [x * 0.032 * size, y * 0.054 * size, z * 0.02 * size], m = norm([x / 0.032, y / 0.054, z / 0.02]); for (let w = 0; w < 3; w++) { p.push(o[w] + side[w] * v[0] + up[w] * v[1] + out[w] * v[2]); n.push(side[w] * m[0] + up[w] * m[1] + out[w] * m[2]); } c.push(...col); } }
    for (let i = 0; i < down; i++) for (let j = 0; j < around; j++) { const A = base + i * around + j, B = base + i * around + ((j + 1) % around); t.push(A, B, A + around, B, B + around, A + around); }
  }
  return { p: Float32Array.from(p), n: Float32Array.from(n), c: Float32Array.from(c), t: Uint32Array.from(t) };
}
