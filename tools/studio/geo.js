// Shapes for the studio: solid fields turned into meshes, and a tree for fast ray lookups.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function random(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let fx = x - ix, fy = y - iy, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const c = (a, b, d) => hash3(ix + a, iy + b, iz + d);
  return mix(mix(mix(c(0,0,0), c(1,0,0), fx), mix(c(0,1,0), c(1,1,0), fx), fy), mix(mix(c(0,0,1), c(1,0,1), fx), mix(c(0,1,1), c(1,1,1), fx), fy), fz);
}
export const fbm = (x, y, z, n = 4) => { let a = 0.5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; a *= 0.5; } return s; };
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

/** Growing typed array. */
class Buf {
  constructor(T, n = 1 << 16) { this.a = new T(n); this.n = 0; }
  need(k) { if (this.n + k > this.a.length) { const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } }
  get done() { return this.a.subarray(0, this.n); }
}

/** Everything in front of the camera. Vertices carry colour and which material they are. */
export class World {
  constructor() { this.p = new Buf(Float32Array); this.nrm = new Buf(Float32Array); this.c = new Buf(Uint32Array); this.t = new Buf(Uint32Array); this.objects = 0; }
  add({ p, n, c, t }, material, { m, o, s = 1 } = {}) {
    const base = this.p.n / 3, id = ++this.objects, nv = p.length / 3;
    this.p.need(p.length); this.nrm.need(p.length); this.c.need(nv); this.t.need((t.length / 3) * 4);
    const P = this.p.a, N = this.nrm.a;
    for (let i = 0; i < nv; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], a = n[i * 3], b = n[i * 3 + 1], d = n[i * 3 + 2];
      const q = this.p.n + i * 3;
      if (m) {
        P[q] = (m[0][0] * x + m[1][0] * y + m[2][0] * z) * s + o[0]; P[q + 1] = (m[0][1] * x + m[1][1] * y + m[2][1] * z) * s + o[1]; P[q + 2] = (m[0][2] * x + m[1][2] * y + m[2][2] * z) * s + o[2];
        N[q] = m[0][0] * a + m[1][0] * b + m[2][0] * d; N[q + 1] = m[0][1] * a + m[1][1] * b + m[2][1] * d; N[q + 2] = m[0][2] * a + m[1][2] * b + m[2][2] * d;
      } else { P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = a; N[q + 1] = b; N[q + 2] = d; }
      const col = (Math.round(clamp(c[i * 3]) * 255) | (Math.round(clamp(c[i * 3 + 1]) * 255) << 8) | (Math.round(clamp(c[i * 3 + 2]) * 255) << 16) | (material << 24)) >>> 0;
      this.c.a[this.c.n + i] = col;
    }
    this.p.n += p.length; this.nrm.n += p.length; this.c.n += nv;
    const T = this.t.a; let q = this.t.n;
    for (let i = 0; i < t.length; i += 3) { T[q++] = t[i] + base; T[q++] = t[i + 1] + base; T[q++] = t[i + 2] + base; T[q++] = id; }
    this.t.n = q;
    return id;
  }
}

/** Surface nets: a smooth mesh around everything where the field is below zero. */
export function skinField(f, [nx, ny, nz], [ox, oy, oz], h) {
  const at = (x, y, z) => x + nx * (y + ny * z);
  const id = new Int32Array(nx * ny * nz).fill(-1);
  const p = new Buf(Float32Array), n = new Buf(Float32Array), t = new Buf(Uint32Array);
  const e = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const v = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const b = at(x, y, z);
    let mask = 0;
    v[0] = f[b]; v[1] = f[b + 1]; v[2] = f[b + nx]; v[3] = f[b + nx + 1];
    const u = b + nx * ny; v[4] = f[u]; v[5] = f[u + 1]; v[6] = f[u + nx]; v[7] = f[u + nx + 1];
    for (let i = 0; i < 8; i++) if (v[i] < 0) mask |= 1 << i;
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, k = 0;
    for (const [i, j] of e) {
      if ((v[i] < 0) === (v[j] < 0)) continue;
      const w = v[i] / (v[i] - v[j]);
      sx += mix(i & 1, j & 1, w); sy += mix((i >> 1) & 1, (j >> 1) & 1, w); sz += mix(i >> 2, j >> 2, w); k++;
    }
    sx /= k; sy /= k; sz /= k;
    p.need(3); n.need(3);
    id[b] = p.n / 3;
    p.a[p.n++] = ox + (x + sx) * h; p.a[p.n++] = oy + (y + sy) * h; p.a[p.n++] = oz + (z + sz) * h;
    const l = (a, b, t) => a + (b - a) * t;
    const gx = l(l(v[1] - v[0], v[3] - v[2], sy), l(v[5] - v[4], v[7] - v[6], sy), sz);
    const gy = l(l(v[2] - v[0], v[3] - v[1], sx), l(v[6] - v[4], v[7] - v[5], sx), sz);
    const gz = l(l(v[4] - v[0], v[5] - v[1], sx), l(v[6] - v[2], v[7] - v[3], sx), sy);
    const g = Math.hypot(gx, gy, gz) || 1;
    n.a[n.n++] = gx / g; n.a[n.n++] = gy / g; n.a[n.n++] = gz / g;
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; t.need(6); const T = t.a; if (flip) { T[t.n++] = a; T[t.n++] = c; T[t.n++] = b; T[t.n++] = a; T[t.n++] = d; T[t.n++] = c; } else { T[t.n++] = a; T[t.n++] = b; T[t.n++] = c; T[t.n++] = a; T[t.n++] = c; T[t.n++] = d; } };
  const X = 1, Y = nx, Z = nx * ny;
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const b = at(x, y, z), inside = f[b] < 0;
    if (inside !== f[b + X] < 0) quad(id[b - Y - Z], id[b - Z], id[b], id[b - Y], !inside);
    if (inside !== f[b + Y] < 0) quad(id[b - X - Z], id[b - X], id[b], id[b - Z], !inside);
    if (inside !== f[b + Z] < 0) quad(id[b - X - Y], id[b - Y], id[b], id[b - X], !inside);
  }
  return { p: p.done, n: n.done, t: t.done };
}

/** Sampled field over a box. */
export function sampleField(fn, min, max, h) {
  const d = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / h) + 1);
  const f = new Float32Array(d[0] * d[1] * d[2]);
  let i = 0;
  for (let z = 0; z < d[2]; z++) for (let y = 0; y < d[1]; y++) for (let x = 0; x < d[0]; x++) f[i++] = fn(min[0] + x * h, min[1] + y * h, min[2] + z * h);
  return skinField(f, d, min, h);
}

/** Liquid: strands that melt into one another where they meet. A strand is a list of balls [x, y, z, radius]. */
export function liquid(strands, h, k = 14) {
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const s of strands) for (const b of s) for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], b[i] - b[3] - 0.25); max[i] = Math.max(max[i], b[i] + b[3] + 0.25); }
  const d = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / h) + 1);
  const sum = new Float32Array(d[0] * d[1] * d[2]), near = new Float32Array(sum.length).fill(9); const reach = 0.16; const touched = new Uint32Array(sum.length);
  for (const strand of strands) {
    let n = 0;
    for (const [bx, by, bz, r] of strand) {
      const R = r + reach; const lo = [bx, by, bz].map((v, i) => Math.max(0, Math.floor((v - R - min[i]) / h))), hi = [bx, by, bz].map((v, i) => Math.min(d[i] - 1, Math.ceil((v + R - min[i]) / h)));
      for (let z = lo[2]; z <= hi[2]; z++) { const dz = min[2] + z * h - bz; for (let y = lo[1]; y <= hi[1]; y++) { const dy = min[1] + y * h - by, yz = dy * dy + dz * dz; let at = lo[0] + d[0] * (y + d[1] * z); for (let x = lo[0]; x <= hi[0]; x++, at++) { const dx = min[0] + x * h - bx; const dist = Math.sqrt(dx * dx + yz) - r; if (dist < near[at]) { if (near[at] === 9) touched[n++] = at; near[at] = dist; } } } }
    }
    for (let i = 0; i < n; i++) { const at = touched[i]; if (near[at] < reach) sum[at] += Math.exp(-k * near[at]); near[at] = 9; }
  }
  for (let i = 0; i < sum.length; i++) sum[i] = sum[i] > 0 ? -Math.log(sum[i]) / k : reach;
  return skinField(sum, d, min, h);
}

/** Tree over triangles, split where rays are cheapest to answer. */
export function buildTree(P, T) {
  const n = T.length / 4;
  const lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), mid = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const a = P[T[i * 4] * 3 + k], b = P[T[i * 4 + 1] * 3 + k], c = P[T[i * 4 + 2] * 3 + k];
    lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2;
  }
  const order = new Uint32Array(n); for (let i = 0; i < n; i++) order[i] = i;
  const nodes = new ArrayBuffer(Math.ceil(n * 1.4 + 64) * 32), F = new Float32Array(nodes), U = new Uint32Array(nodes);
  let used = 1; const stack = [[0, 0, n]]; const B = 12;
  const cnt = new Uint32Array(B), bb = new Float32Array(B * 6), la = new Float32Array(B), lc = new Uint32Array(B);
  const area = (a) => { const x = a[3] - a[0], y = a[4] - a[1], z = a[5] - a[2]; return x < 0 ? 0 : x * y + y * z + z * x; };
  const box = new Float32Array(6);
  const grow = (a, o, i) => { for (let k = 0; k < 3; k++) { if (lo[i * 3 + k] < a[o + k]) a[o + k] = lo[i * 3 + k]; if (hi[i * 3 + k] > a[o + 3 + k]) a[o + 3 + k] = hi[i * 3 + k]; } };
  const clear = (a, o) => { a[o] = a[o + 1] = a[o + 2] = 1e30; a[o + 3] = a[o + 4] = a[o + 5] = -1e30; };
  while (stack.length) {
    const [node, from, to] = stack.pop(), count = to - from;
    clear(box, 0);
    let m0 = 1e30, m1 = 1e30, m2 = 1e30, M0 = -1e30, M1 = -1e30, M2 = -1e30;
    for (let j = from; j < to; j++) { const i = order[j]; grow(box, 0, i); const x = mid[i * 3], y = mid[i * 3 + 1], z = mid[i * 3 + 2]; if (x < m0) m0 = x; if (x > M0) M0 = x; if (y < m1) m1 = y; if (y > M1) M1 = y; if (z < m2) m2 = z; if (z > M2) M2 = z; }
    F.set(box.subarray(0, 3), node * 8); F.set(box.subarray(3, 6), node * 8 + 4);
    const cm = [m0, m1, m2], cM = [M0, M1, M2];
    let best = count * area(box), axis = -1, cut = 0;
    if (count > 4) for (let k = 0; k < 3; k++) {
      const w = cM[k] - cm[k]; if (w < 1e-7) continue;
      cnt.fill(0); for (let b = 0; b < B; b++) clear(bb, b * 6);
      const s = B / w * 0.9999, step = count > 60000 ? 3 : 1;
      for (let j = from; j < to; j += step) { const i = order[j], b = ((mid[i * 3 + k] - cm[k]) * s) | 0; cnt[b]++; grow(bb, b * 6, i); }
      const a = new Float32Array(6); clear(a, 0); let c = 0;
      for (let b = 0; b < B - 1; b++) { c += cnt[b]; for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], bb[b * 6 + q]); a[q + 3] = Math.max(a[q + 3], bb[b * 6 + 3 + q]); } la[b] = area(a); lc[b] = c; }
      clear(a, 0); c = 0;
      for (let b = B - 1; b > 0; b--) { c += cnt[b]; for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], bb[b * 6 + q]); a[q + 3] = Math.max(a[q + 3], bb[b * 6 + 3 + q]); } if (!c || !lc[b - 1]) continue; const cost = (area(a) * c + la[b - 1] * lc[b - 1]) * step + area(box); if (cost < best || (axis < 0 && count > 8)) { best = cost; axis = k; cut = cm[k] + (w * b) / B / 0.9999; } }
    }
    let m = from;
    if (axis >= 0) { let j = to - 1; m = from; while (m <= j) { if (mid[order[m] * 3 + axis] < cut) m++; else { const x = order[m]; order[m] = order[j]; order[j--] = x; } } }
    if (axis < 0 || m === from || m === to) {
      if (count <= 8) { U[node * 8 + 3] = from; U[node * 8 + 7] = count; continue; }
      m = (from + to) >> 1;
    }
    U[node * 8 + 3] = used; U[node * 8 + 7] = 0;
    stack.push([used, from, m], [used + 1, m, to]); used += 2;
  }
  const sorted = new Uint32Array(n * 4);
  for (let i = 0; i < n; i++) sorted.set(T.subarray(order[i] * 4, order[i] * 4 + 4), i * 4);
  return { nodes: nodes.slice(0, used * 32), tris: sorted };
}

/** Where a ray first lands. Used while arranging things, not for the picture. */
export function caster(P, T) {
  const { nodes, tris } = buildTree(P, T); const F = new Float32Array(nodes), U = new Uint32Array(nodes); const st = new Uint32Array(64);
  return (o, d) => {
    let best = 1e9, hit = -1, sp = 0; const inv = d.map((x) => 1 / (Math.abs(x) < 1e-9 ? 1e-9 : x)); st[sp++] = 0;
    while (sp) {
      const q = st[--sp] * 8; let a = 0, b = best;
      for (let k = 0; k < 3; k++) { const t0 = (F[q + k] - o[k]) * inv[k], t1 = (F[q + 4 + k] - o[k]) * inv[k]; a = Math.max(a, Math.min(t0, t1)); b = Math.min(b, Math.max(t0, t1)); }
      if (a > b) continue;
      const c = U[q + 7]; if (!c) { st[sp++] = U[q + 3]; st[sp++] = U[q + 3] + 1; continue; }
      for (let i = U[q + 3]; i < U[q + 3] + c; i++) {
        const A = tris[i * 4] * 3, B = tris[i * 4 + 1] * 3, C = tris[i * 4 + 2] * 3;
        const e1 = [P[B] - P[A], P[B + 1] - P[A + 1], P[B + 2] - P[A + 2]], e2 = [P[C] - P[A], P[C + 1] - P[A + 1], P[C + 2] - P[A + 2]];
        const h = cross(d, e2), det = dot(e1, h); if (Math.abs(det) < 1e-12) continue;
        const s = [o[0] - P[A], o[1] - P[A + 1], o[2] - P[A + 2]], u = dot(s, h) / det; if (u < 0 || u > 1) continue;
        const r = cross(s, e1), v = dot(d, r) / det; if (v < 0 || u + v > 1) continue;
        const t = dot(e2, r) / det; if (t > 1e-5 && t < best) { best = t; hit = i; }
      }
    }
    return hit < 0 ? null : best;
  };
}
