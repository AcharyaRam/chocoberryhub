// The Strawberry Cone, built from what the printed menu shows: a rolled waffle cone, cut strawberries
// heaped to a point, a loose web of chocolate, and the brown sleeve with the shop's name.
import { TAU, World, clamp, mix, smooth, random, noise, fbm, hex, mixc, norm, cross, add, liquid, caster } from "./geo.js";
import { berry, piece } from "./fruit.js";
export const M = { FRUIT: 0, SEED: 1, WAFFLE: 2, SLEEVE: 3, MILK: 4, DARK: 5, WHITE: 6, PLAIN: 7, LEAF: 8 };
export const materials = [
  { rough: 0.21, spec: 0.045, radius: [0.075, 0.045, 0.04], wet: 0.06 },
  { rough: 0.34, spec: 0.045 },
  { rough: 0.55, spec: 0.035 },
  { rough: 0.42, spec: 0.04, kind: 1 },
  { rough: 0.13, spec: 0.055, radius: [0.025, 0.014, 0.009] },
  { rough: 0.11, spec: 0.055 },
  { rough: 0.2, spec: 0.05, radius: [0.05, 0.04, 0.028] },
  { rough: 0.5, spec: 0.04 },
  { rough: 0.4, spec: 0.04, radius: [0.05, 0.08, 0.03] },
];
const half = Math.atan(0.2), Yapex = -3.2 / 0.2;
const coneR = (y) => (y - Yapex) * 0.2;

/** Rolled waffle: one sheet, wrapped past itself, with the grid straight on the flat sheet as it is in life. */
function waffle(world, seed, { top = 0, bottom = -5.6, seam = 0.55, cols = 1700, rows = 460 } = {}) {
  const T = 0.15, wrap = 1.15, sh = Math.sin(half), r = random(seed), w1 = r() * 6, w2 = r() * 6;
  const rimAt = (a) => top + 0.07 * Math.sin(a * 5 + w1) + 0.05 * Math.sin(a * 11 + w2) + 0.1 * (fbm(a * 7, seed, 0) - 0.47) + 0.05 * (noise(a * 30, seed, 2) - 0.5);
  // Outer end of the sheet runs down in a slant.
  const endAt = (y) => seam + 0.085 * (y - top) + 0.02 * (noise(y * 4, seed, 9) - 0.5);
  const span = TAU + wrap;
  const point = (u, y, rim, outer) => {
    const a = endAt(y) - (1 - u) * span; // u = 1 at the outer end
    const tuck = smooth(-4.5, -4.0, y); const lift = T * 1.06 * smooth(0, 1, (u * span - (span - wrap - 0.5)) / 0.5) * mix(0.2, 1, tuck);
    const base = coneR(y) + lift; const e1 = (1 - u) * span * base, e2 = (rim - y) / Math.cos(half); const e = Math.min(e1, e2) / 0.075;
    const thick = T * (e < 1 ? Math.sqrt(Math.max(0, 1 - (1 - e) ** 2)) : 1);
    const s = (y - Yapex) / Math.cos(half), f = a * sh; const X = s * Math.cos(f), Y = s * Math.sin(f), G = 0.78;
    const line = (q) => { const t = Math.abs(q / G - Math.round(q / G)) * G; return 1 - smooth(0.035, 0.13, t); };
    const wob = 0.05 * (fbm(X * 1.5, Y * 1.5, seed) - 0.47); const g1 = line((X + Y) * 0.7071 + wob), g2 = line((X - Y) * 0.7071 - wob); const ridge = Math.max(g1, g2) + 0.12 * Math.min(g1, g2);
    const fine = fbm(X * 7, Y * 7, seed + 3) - 0.47, grain = noise(X * 26, Y * 26, seed) - 0.5; const fade = clamp(e * 1.2 - 0.2);
    const off = outer ? thick + fade * mix(0.1, 1, tuck) * (0.075 * ridge + 0.03 * fine + 0.008 * grain) : 0.05 * (1 - ridge) * fade * 0;
    return { a, r: base + off, ridge, fine, grain, e, X, Y };
  };
  const gold = hex("#dd9f50"), honey = hex("#c67e33"), toast = hex("#9a5420"), light = hex("#edbd74");
  for (const outer of [true, false]) {
    const C = outer ? cols : cols >> 1, R = outer ? rows : rows >> 1; const n = (C + 1) * (R + 1), p = new Float32Array(n * 3), c = new Float32Array(n * 3), t = [];
    for (let j = 0; j <= C; j++) { const u = 1 - (1 - j / C) ** 1.0; const aTop = endAt(top) - (1 - u) * span; const rim = rimAt(aTop) + (u > 0.8 ? 0.05 : 0);
      for (let i = 0; i <= R; i++) { const v = 1 - (1 - i / R) ** 1.25, y = mix(bottom, rim, v), q = point(u, y, rim, outer), k = (j * (R + 1) + i) * 3;
        p[k] = Math.sin(q.a) * q.r; p[k + 1] = y; p[k + 2] = Math.cos(q.a) * q.r;
        const big = fbm(q.X * 0.9 + 4, q.Y * 0.9, seed + 8) - 0.47; let col = mixc(honey, gold, clamp(0.45 + q.fine * 1.6 + big * 1.4)); col = mixc(col, light, q.ridge * 0.55); col = mixc(col, toast, clamp(smooth(0.05, 0.4, big + q.fine * 0.4) * 0.65 + (1 - smooth(0, 3.2, q.e)) * 0.5)); col = mixc(col, toast, clamp(q.grain * 0.5)); c.set(col, k); } }
    for (let j = 0; j < C; j++) for (let i = 0; i < R; i++) { const a = j * (R + 1) + i, b = a + R + 1; t.push(a, b, a + 1, b, b + 1, a + 1); }
    world.add({ p, n: gridNormals(p, C, R), c, t: Uint32Array.from(t) }, M.WAFFLE);
  }
}
function gridNormals(p, C, R) {
  const n = new Float32Array(p.length), at = (j, i) => (j * (R + 1) + i) * 3;
  for (let j = 0; j <= C; j++) for (let i = 0; i <= R; i++) { const a = at(Math.min(C, j + 1), i), b = at(Math.max(0, j - 1), i), c = at(j, Math.min(R, i + 1)), d = at(j, Math.max(0, i - 1)); const m = norm(cross([p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]], [p[c] - p[d], p[c + 1] - p[d + 1], p[c + 2] - p[d + 2]])); n.set(m, at(j, i)); }
  return n;
}
/** Paper sleeve with a soft dip in its top edge and a flat foot. */
function sleeve(world, { top = -4.5, bottom = -9.7 } = {}) {
  const C = 900, R = 260, brown = hex("#4b2716"), edge = hex("#7d5138"); const n = (C + 1) * (R + 1), p = new Float32Array(n * 3), c = new Float32Array(n * 3), t = [];
  for (let j = 0; j <= C; j++) { const a = (j / C) * TAU + Math.PI, lip = top + 0.1 * Math.cos(a - 0.4) + 0.015 * Math.sin(a * 3);
    for (let i = 0; i <= R; i++) { const v = i / R, y = mix(bottom, lip, Math.min(1, v * 1.02)); const over = Math.max(0, v * 1.02 - 1) / 0.02; let r = coneR(y) + 0.31 + 0.012 * (fbm(Math.sin(a) * 2.2, y * 0.7, Math.cos(a) * 2.2) - 0.47) * 4; r -= 0.045 * over; const seamed = smooth(0.0, 0.012, Math.abs(((a - 2.35 + 9 * Math.PI) % TAU) - Math.PI)); r += ((a - 2.35 + 9 * Math.PI) % TAU) > Math.PI ? 0.02 : 0; const k = (j * (R + 1) + i) * 3; p[k] = Math.sin(a) * r; p[k + 1] = y + 0.02 * Math.sin(over * Math.PI); p[k + 2] = Math.cos(a) * r; c.set(mixc(brown, edge, smooth(0.985, 1, v * 1.02) * 0.6 + (1 - seamed) * 0), k); } }
  for (let j = 0; j < C; j++) for (let i = 0; i < R; i++) { const a = j * (R + 1) + i, b = a + R + 1; t.push(a, b, a + 1, b, b + 1, a + 1); }
  world.add({ p, n: gridNormals(p, C, R), c, t: Uint32Array.from(t) }, M.SLEEVE);
  const m = 96, rp = coneR(bottom) + 0.24, dp = [0, bottom + 0.05, 0], dn = [0, -1, 0], dc = [...brown], dt = []; for (let j = 0; j < m; j++) { const a = (j / m) * TAU; dp.push(Math.sin(a) * rp, bottom + 0.02, Math.cos(a) * rp); dn.push(0, -1, 0); dc.push(...brown); dt.push(0, j + 1, ((j + 1) % m) + 1); }
  world.add({ p: Float32Array.from(dp), n: Float32Array.from(dn), c: Float32Array.from(dc), t: Uint32Array.from(dt) }, M.PLAIN);
}
const HEAP = 4.15; // how far the fruit rises above the rim
const heapR = (y) => 3.05 * Math.pow(clamp(1 - y / HEAP), 0.78) + 0.12;

/** Cut strawberries, heaped. Each kind of piece is made once and used many times. */
function fruit(world, seed, h) {
  const r = random(seed), kinds = [];
  const cutSets = [
    { cuts: [[0, 1, 0, 0.56], [0, 0, 1, 0.02]], show: [0, 0, 1], n: 3 }, // half, heart showing
    { cuts: [[0, 1, 0, 0.5], [0.12, 0, 1, 0.1]], show: [0, 0, 1], n: 1 },
    { cuts: [[0, 1, 0, 0.5], [1, 0, 0.15, 0.03], [-0.1, 0, 1, 0.03]], show: [0.7, 0, 0.7], n: 2 }, // quarter
    { cuts: [[0.1, 1, 0.12, -0.12]], show: [0.05, 0.75, 0.66], n: 1 }, // tip, cut across
    { cuts: [[0, 1, 0, 0.52], [0, 0, -1, 0.1]], show: [0, 0, 1], n: 3 }, // half, skin showing
  ];
  let s = 1; for (const set of cutSets) for (let i = 0; i < set.n; i++) { const b = berry(seed * 31 + s++, { tall: 0.92 + r() * 0.3, wide: 0.94 + r() * 0.12, seedCount: 120 + ((r() * 30) | 0) }); kinds.push({ ...piece(b, set.cuts, h), show: norm(set.show), type: set }); }
  const spots = [];
  const tryPut = (y, a, inset, gap) => { const R = Math.max(0, Math.min(heapR(y) - inset, y < 0.35 ? coneR(Math.min(0, y)) - 0.62 : 9)), o = [Math.sin(a) * R, y, Math.cos(a) * R]; if (spots.some((q) => Math.hypot(q.o[0] - o[0], q.o[1] - o[1], q.o[2] - o[2]) < (gap + q.gap) / 2)) return false; spots.push({ o, a, y, inset, gap }); return true; };
  tryPut(HEAP - 0.85, 0.4, 0.3, 0.8);
  for (let i = 0; i < 9000; i++) { const y = -0.35 + (HEAP - 0.5) * (1 - Math.sqrt(r())) ** 0.85; tryPut(y, r() * TAU, 0.42, 0.86); }
  for (let i = 0; i < 4000; i++) tryPut(-0.6 + r() * (HEAP - 1.2), r() * TAU, 1.02, 0.72);
  const dy = 0.05;
  for (const q of spots) {
    const slope = (heapR(q.y + dy) - heapR(q.y - dy)) / (2 * dy); let out = norm([Math.sin(q.a), -slope * 0.8, Math.cos(q.a)]);
    out = norm([out[0] + (r() - 0.5) * 0.85, out[1] + (r() - 0.5) * 0.7, out[2] + (r() - 0.5) * 0.85]);
    const pick = r(); const kind = kinds[pick < 0.36 ? (r() * 3) | 0 : pick < 0.44 ? 3 : pick < 0.62 ? 4 + ((r() * 2) | 0) : pick < 0.7 ? 6 : 7 + ((r() * 3) | 0)];
    // Tips lean downhill, with plenty of disorder.
    const spin = (r() - 0.5) * 3.4; let up = norm([-Math.sin(q.a) * 0.4, 1, -Math.cos(q.a) * 0.4]); const side0 = norm(cross(up, out)), up0 = cross(out, side0); const S = add([side0[0] * Math.cos(spin), side0[1] * Math.cos(spin), side0[2] * Math.cos(spin)], up0, Math.sin(spin)), U = cross(out, S);
    // Bring the piece's "show" direction to face outward.
    const f = kind.show, fy = norm(add([0, 1, 0], f, -f[1])), fx = cross(fy, f); const m = [0, 1, 2].map((k) => [0, 1, 2].map((w) => fx[k] * S[w] + fy[k] * U[w] + f[k] * out[w]));
    const size = (0.58 + r() * 0.14) * (q.y > HEAP - 1.5 ? 0.8 : 1); const c = [m[0], m[1], m[2]]; const shift = -0.3; // the piece's middle sits below its own zero
    const o = add(q.o, [m[1][0], m[1][1], m[1][2]], -shift * size * 0.6); world.add(kind.mesh, M.FRUIT, { m: c, o, s: size }); if (kind.seeds.t.length) world.add(kind.seeds, M.SEED, { m: c, o, s: size });
  }
  // A dark heart, so no light leaks through the gaps.
  const balls = []; for (let y = -3.4; y < HEAP - 1.4; y += 0.35) { const R = Math.max(0.2, Math.min(heapR(Math.max(0, y)) - 1.45, coneR(Math.min(y, 0)) - 0.75)); balls.push([0, y, 0, R]); }
  const core = liquid([balls], 0.12, 6); core.c = new Float32Array(core.p.length).map((_, i) => [0.78, 0.09, 0.06][i % 3]); world.add(core, M.FRUIT);
  return spots.length;
}

/** Chocolate poured from above. It rests on the high points, sags between them and ends in drops. */
function pour(world, seed, material, colour, { runs = 14, loops = 3, weight = 1, turn = 0, h = 0.045 } = {}) {
  const r = random(seed), cast = caster(world.p.done.slice(), world.t.done.slice()), strands = [];
  /** Distance from the middle line at which chocolate touches down. */
  const land = (a, y) => { const o = [Math.sin(a) * 7, y, Math.cos(a) * 7], d = [-Math.sin(a), 0, -Math.cos(a)]; const t = cast(o, d); if (t === null) return null; const p = add(o, d, t); return Math.hypot(p[0], p[2]); };
  const strand = (pts, sizeAt, sag, bead = 0) => {
    let R = pts.map(({ a, y }) => land(a, y) ?? heapR(Math.max(0, y))); const hit = R.slice();
    for (let k = 0; k < 30; k++) { const N = R.slice(); for (let i = 1; i < R.length - 1; i++) N[i] = Math.max(hit[i], (R[i - 1] + R[i + 1]) / 2 - sag); R = N; }
    const balls = []; let last = null;
    pts.forEach(({ a, y }, i) => { const s = sizeAt(i / (pts.length - 1)); const q = R[i] + s * 0.35, p = [Math.sin(a) * q, y, Math.cos(a) * q, s]; if (last) { const d = Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]), n = Math.max(1, Math.ceil(d / (s * 0.3))); for (let k = 1; k <= n; k++) balls.push([0, 1, 2, 3].map((q) => mix(last[q], p[q], k / n))); } last = p; });
    if (bead) for (let k = 0; k <= 10; k++) { const t = k / 10; balls.push([last[0] * (1 + 0.02 * t), last[1] - bead * 1.1 * t, last[2] * (1 + 0.02 * t), mix(last[3], bead, smooth(0, 1, t))]); }
    strands.push(balls);
  };
  for (let i = 0; i < runs; i++) {
    const a0 = (i / runs) * TAU + turn + (r() - 0.5) * 0.25, over = i % 5 === 2 && weight === 1, end = over ? -0.35 - r() * 0.75 : 0.15 + r() ** 1.2 * 1.6, w = (0.35 + r() * 0.75) * (r() < 0.5 ? -1 : 1), f = 1 + r() * 1.8, ph = r() * 6; const n = 100, pts = [];
    for (let k = 0; k <= n; k++) { const t = k / n; pts.push({ a: a0 + w * Math.sin(t * f * 2.4 + ph) * smooth(0, 0.5, t) * 0.55, y: mix(HEAP - 0.3 - 0.4 * noise(i * 3.7, 1, seed), end, t) }); }
    const thick = (0.075 + r() * 0.045) * weight; strand(pts, (t) => thick * (1.2 - 0.35 * smooth(0, 0.5, t) + 0.12 * noise(t * 9, i, seed)), 0.002, thick * (1.5 + r() * 0.6));
  }
  for (let q = 0; q < 2; q++) { const n = 460, pts = [], ph = r() * 6 + turn, dir = q ? -1 : 1; for (let k = 0; k <= n; k++) { const t = k / n; pts.push({ a: ph + dir * t * loops * TAU, y: mix(HEAP - 0.55, 0.7, t ** 0.9) + 0.4 * Math.sin(t * loops * 17 + ph) * smooth(0, 0.3, t) }); } strand(pts, (t) => (0.05 + 0.03 * noise(t * 30, q, seed)) * weight, 0.0009); }
  // A smooth cap where the pour began, and the point where it ended.
  const cap = []; for (let k = 0; k <= 40; k++) { const t = k / 40, a = k * 2.399 + turn, q = 0.36 * Math.sqrt(t); cap.push([Math.sin(a) * q * 1.35, HEAP - 0.16 - 0.95 * t * (0.8 + 0.4 * noise(k, 3, seed)), Math.cos(a) * q * 1.35, 0.23 - 0.06 * t]); } strands.push(cap);
  const tip = []; for (let k = 0; k <= 60; k++) { const t = k / 60, a = t * 9 + turn, q = 0.3 * (1 - t) ** 1.15; tip.push([Math.sin(a) * q + 0.07 * t * t, HEAP - 0.62 + t * 0.86, Math.cos(a) * q, 0.05 + 0.24 * (1 - t) ** 0.9]); } strands.push(tip);
  const mesh = liquid(strands, h, 17); mesh.c = new Float32Array(mesh.p.length); const c = hex(colour); for (let i = 0; i < mesh.p.length; i += 3) { const v = 1 + 0.08 * (fbm(mesh.p[i], mesh.p[i + 1], mesh.p[i + 2]) - 0.47); mesh.c[i] = c[0] * v; mesh.c[i + 1] = c[1] * v; mesh.c[i + 2] = c[2] * v; } world.add(mesh, material); return mesh.t.length / 3;
}
const POUR = { milk: [M.MILK, "#7a3d1c"], dark: [M.DARK, "#38160d"], white: [M.WHITE, "#f1dcb4"] };
export const recipes = { milk: ["milk"], dark: ["dark"], white: ["white"], double: ["milk", "dark"], triple: ["milk", "dark", "white"] };
export function buildCone({ chocolate = "milk", seed = 7, fine = false } = {}) {
  const w = new World(), log = []; const time = (n, f) => { const t = performance.now(); const v = f(); log.push(`${n} ${v ?? ""} ${Math.round(performance.now() - t)}ms`); };
  time("waffle", () => waffle(w, 3, fine ? { cols: 2600, rows: 760 } : {})); time("sleeve", () => sleeve(w)); time("fruit", () => fruit(w, seed, fine ? 0.026 : 0.045));
  const list = recipes[chocolate]; list.forEach((c, i) => time(c, () => pour(w, seed * 3 + i * 17, POUR[c][0], POUR[c][1], { turn: i * 0.21, h: fine ? 0.026 : 0.045, ...(list.length === 1 ? {} : list.length === 2 ? { runs: 11, loops: 1.7, weight: 0.95 } : { runs: 9, loops: 1.3, weight: 0.88 }) })));
  return { world: w, log };
}
