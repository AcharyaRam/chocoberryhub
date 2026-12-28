// Glossy chocolate running down, as in the corners of the printed menus.
import { World, smooth, clamp, random, hex, noise, skinField } from "./geo.js"; import { M } from "./cone.js";
const fuse = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
/** A run in outline: narrows as it stretches, then gathers into a bead. */
const run = (x, y, { at, top, end, r, lean }) => { const t = clamp((top - y) / (top - end)); const cx = at + lean * t * t, w = r * (1.05 - 0.36 * smooth(0, 0.6, t) + 0.36 * smooth(0.68, 0.97, t)); const dy = y < end ? end - y : y > top ? y - top : 0; return Math.hypot(x - cx, dy) - w; };
/** Rounds an outline into something thick, like a sheet of liquid. */
function solid(outline, bulge, [x0, x1, y0, y1], h, colour) {
  const R = 0.5, d = [Math.ceil((x1 - x0) / h) + 1, Math.ceil((y1 - y0) / h) + 1, Math.ceil(1.7 / h) + 1], f = new Float32Array(d[0] * d[1] * d[2]); const z0 = -0.72;
  for (let y = 0; y < d[1]; y++) for (let x = 0; x < d[0]; x++) { const X = x0 + x * h, Y = y0 + y * h, e = outline(X, Y), b = bulge(X, Y); for (let z = 0; z < d[2]; z++) { const Z = z0 + z * h, H = R + (Z > 0 ? b : 0); const qx = e + R, qz = Math.abs(Z) - (H - R); f[x + d[0] * (y + d[1] * z)] = Math.min(Math.max(qx, qz), 0) + Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) - R; } }
  const m = skinField(f, d, [x0, y0, z0], h); const c = hex(colour); m.c = new Float32Array(m.p.length); for (let i = 0; i < m.c.length; i++) m.c[i] = c[i % 3]; const w = new World(); w.add(m, M.MILK); return { world: w, log: [] };
}
/** The chocolate is a little thicker above each run, where it is gathering. */
const gather = (runs, edge) => (x, y) => { let b = 0; for (const q of runs) b = Math.max(b, 0.2 * Math.exp(-(((x - q.at) / (q.r * 1.5)) ** 2)) * smooth(2.4, 0.2, y - edge(q.at)) * smooth(-0.6, 0.1, y - edge(q.at))); return b + 0.09 * noise(x * 0.55, y * 0.8, 4) + 0.05 * Math.sin(x * 0.9 + y * 0.6); };
export function buildCorner({ seed = 3, colour = "#5f2b12", h = 0.035 }) {
  const r = random(seed), W = 9.6; const edge = (x) => -(2.35 * (1 - smooth(-1.5, W, x)) ** 1.2 + 0.3 * Math.sin(x * 1.25 + seed) * (1 - x / W)) + 0.3 * smooth(W - 2.4, W, x);
  const at = [0.42, 1.95, 3.15, 4.75, 6.0, 7.5], len = [2.9, 0.95, 2.15, 0.7, 1.35, 0.42]; const runs = at.map((x, i) => { const top = edge(x) + 0.35; return { at: x + (r() - 0.5) * 0.3, top, end: top - 0.55 - len[i] * (0.9 + r() * 0.25), r: 0.33 + r() * 0.1 - i * 0.018, lean: (r() - 0.5) * 0.16 }; });
  const outline = (x, y) => { let e = (edge(x) - y) * 0.86; for (const q of runs) e = fuse(e, run(x, y, q), 0.75); return e; };
  return solid(outline, gather(runs, edge), [-1.4, W, -6.6, 1.2], h, colour);
}
export function buildBand({ seed = 9, colour = "#5f2b12", period = 26, h = 0.04 }) {
  const r = random(seed); const wave = (x, f, p) => Math.sin((x / period) * Math.PI * 2 * f + p); const low = (x) => -0.35 + 0.22 * wave(x, 4, 0.5) + 0.13 * wave(x, 9, 4), high = (x) => 0.72 + 0.16 * wave(x, 3, 1) + 0.09 * wave(x, 7, 2);
  const runs = [], n = 14; for (let i = 0; i < n; i++) { const x = ((i + 0.5 + (r() - 0.5) * 0.55) / n - 0.5) * period, len = 0.3 + r() ** 1.7 * 2.6, w = 0.24 + r() * 0.15, lean = (r() - 0.5) * 0.2; for (const o of [-period, 0, period]) if (Math.abs(x + o) < period * 0.62) runs.push({ at: x + o, top: low(x) + 0.3, end: low(x) - 0.35 - len, r: w, lean }); }
  const outline = (x, y) => { let e = Math.max((low(x) - y) * 0.92, (y - high(x)) * 0.95); for (const q of runs) if (Math.abs(x - q.at) < 1.6) e = fuse(e, run(x, y, q), 0.62); return e; };
  const g = gather(runs, low); return solid(outline, (x, y) => g(x, y) - 0.09 * noise(x * 0.55, y * 0.8, 4) - 0.05 * Math.sin(x * 0.9 + y * 0.6) + 0.05 * wave(x, 5, y), [-period * 0.56, period * 0.56, -4.6, 1.6], h, colour);
}
