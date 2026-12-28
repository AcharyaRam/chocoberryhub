// The hero strawberry in the studio: a photograph for the first moment, and a wrapping for the live one.
import { World, clamp, smooth, noise, fbm, hex, mixc } from "./geo.js"; import { buildSkin, buildSeeds, buildLeaves, buildStem } from "/shape.js"; import { M } from "./cone.js";
const red = hex("#c10a08"), bright = hex("#db2210"), deep = hex("#8e0306"), pale = hex("#eda17c"), blush = hex("#e2502f");
export const skinPaint = (x, y, z) => { const m = fbm(x * 1.7 + 3, y * 1.7, z * 1.7) - 0.47, f = fbm(x * 9, y * 9, z * 9, 3) - 0.44; let c = mixc(red, m > 0 ? bright : deep, clamp(Math.abs(m) * 2.6)); c = mixc(c, f > 0 ? bright : deep, clamp(Math.abs(f) * 0.6)); const top = smooth(0.6, 0.94, y + m * 0.5 + f * 0.1); return mixc(mixc(c, blush, smooth(0.3, 0.85, y + m * 0.6) * 0.4), pale, top * 0.9); };
export function buildBerry({ around = 1500, down = 1100 } = {}) {
  const w = new World(), log = []; const skin = buildSkin(around, down); const nv = skin.p.length / 3; skin.c = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) { const x = skin.p[i * 3], y = skin.p[i * 3 + 1], z = skin.p[i * 3 + 2]; skin.c.set(skinPaint(x, y, z), i * 3); const b = 0.0024 * (noise(x * 24, y * 24, z * 24) - 0.5) + 0.0011 * (noise(x * 60, y * 60, z * 60) - 0.5); skin.p[i * 3] += skin.n[i * 3] * b; skin.p[i * 3 + 1] += skin.n[i * 3 + 1] * b; skin.p[i * 3 + 2] += skin.n[i * 3 + 2] * b; }
  // Fine relief changes the slopes too.
  const at = (r, c) => (r * (around + 1) + ((c + around) % around)) * 3; const p = skin.p;
  for (let r = 1; r < down; r++) for (let c = 0; c <= around; c++) { const e = at(r, c + 1), q = at(r, c - 1), s = at(r + 1, c), n = at(r - 1, c); const ax = p[e] - p[q], ay = p[e + 1] - p[q + 1], az = p[e + 2] - p[q + 2], bx = p[s] - p[n], by = p[s + 1] - p[n + 1], bz = p[s + 2] - p[n + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; const k = (r * (around + 1) + c) * 3; skin.n[k] = x / l; skin.n[k + 1] = y / l; skin.n[k + 2] = z / l; }
  w.add(skin, M.FRUIT); w.add(buildSeeds(16, 12), M.SEED); w.add(buildLeaves(), M.LEAF); w.add(buildStem(), M.PLAIN); return { world: w, log, skin };
}
