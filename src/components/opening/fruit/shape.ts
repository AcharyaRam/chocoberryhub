/**
 * The strawberry, as plain numbers. The same shape is drawn
 * live on the page and photographed in the studio (tools/studio), so the still
 * picture and the moving one line up exactly.
 *
 * `a` runs from 0 at the leaves to PI at the tip, `phi` runs around the fruit.
 */
export type Shape = {
  p: Float32Array;
  n: Float32Array;
  t: Uint32Array;
  uv?: Float32Array;
  c?: Float32Array;
  /** Normals of the fruit without its dimples. */
  smooth?: Float32Array;
};

type V = [number, number, number];

const TAU = Math.PI * 2;
const SEEDS = 208;

const step = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: V, b: V, t: number): V => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const minus = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v: V): V => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const rgb = (hex: string): V => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as V;

/** The same numbers every time, so the fruit never changes between visits. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The fruit without dimples: full shoulders, a soft taper and a slight lean. */
export function base(a: number, phi: number): V {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const width = 0.56 + 0.47 * step(-1.1, 0.5, c);
  const uneven =
    1 +
    0.034 * Math.cos(2 * phi + 0.7) +
    0.026 * Math.cos(3 * phi + 1.9 + c * 0.8) +
    0.014 * Math.cos(5 * phi + 0.4 - c * 1.6) +
    // Soft shoulders between the leaves.
    0.02 * Math.cos(6 * phi + 1) * step(0.2, 0.85, c);
  const r = s * width * uneven;
  const hollow = c > 0 ? 0.2 * Math.exp(-(s * s) / 0.12) : 0;
  const bend = 0.07 * step(0.2, -1, c);
  return [Math.cos(phi) * r + bend, c * (1.13 - 0.2 * c) - hollow, Math.sin(phi) * r];
}

function outward(a: number, phi: number): V {
  const e = 0.004;
  const x = minus(base(a, phi + e), base(a, phi - e));
  const y = minus(base(a + e, phi), base(a - e, phi));
  return unit(cross(x, y));
}

type Seed = { a: number; phi: number; at: V; size: number };

/** Real seeds follow a golden-angle spiral, a little closer toward the tip. */
const seeds: Seed[] = (() => {
  const from = 0.4;
  const to = Math.PI - 0.08;
  const steps = 400;
  const total = [0];
  for (let i = 1; i <= steps; i++) {
    const a = mix(from, to, i / steps);
    const p = base(a, 0.8);
    const q = base(mix(from, to, (i - 1) / steps), 0.8);
    const length = Math.hypot(...minus(p, q));
    total.push(total[i - 1] + Math.hypot(p[0], p[2]) * length * (1 + 0.6 * step(0.9, 2.9, a)));
  }
  const roll = dice(11);
  return Array.from({ length: SEEDS }, (_, i) => {
    const goal = ((i + 0.5) / SEEDS) * total[steps];
    let k = 1;
    while (total[k] < goal) k++;
    const a = mix(from, to, (k - 1 + (goal - total[k - 1]) / (total[k] - total[k - 1])) / steps) + (roll() - 0.5) * 0.045;
    const phi = (i * Math.PI * (3 - Math.sqrt(5)) + (roll() - 0.5) * 0.08) % TAU;
    return { a, phi, at: base(a, phi), size: (0.84 + roll() * 0.3) * (1 - 0.3 * step(2.2, 3, a)) };
  });
})();

/** Height of the skin at a point: a dimple at each seed, puffed flesh between. */
function relief(p: V, near: Seed[]) {
  let hole = 0;
  let puff = 0;
  for (const { at } of near) {
    const d2 = (p[0] - at[0]) ** 2 + (p[1] - at[1]) ** 2 + (p[2] - at[2]) ** 2;
    if (d2 > 0.06) continue;
    hole += Math.exp(-d2 / 0.0046);
    puff += Math.exp(-((Math.sqrt(d2) - 0.125) ** 2) / 0.0032);
  }
  return 0.01 + 0.006 * Math.min(1.5, puff) - 0.047 * Math.min(1, hole);
}

/** Red skin, laid out so one flat picture can be wrapped around it. */
export function buildSkin(around: number, down: number): Shape {
  const count = (around + 1) * (down + 1);
  const p = new Float32Array(count * 3);
  const n = new Float32Array(count * 3);
  const smooth = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const at = (row: number, col: number) => row * (around + 1) + col;
  for (let row = 0; row <= down; row++) {
    const a = 0.0001 + (Math.PI - 0.0002) * (row / down);
    const near = seeds.filter((seed) => Math.abs(seed.a - a) < 0.4);
    for (let col = 0; col <= around; col++) {
      const phi = ((col % around) / around) * TAU;
      const here = base(a, phi);
      const out = outward(a, phi);
      const h = relief(here, near);
      const i = at(row, col);
      p.set([here[0] + out[0] * h, here[1] + out[1] * h, here[2] + out[2] * h], i * 3);
      smooth.set(row === 0 ? [0, 1, 0] : row === down ? [0, -1, 0] : out, i * 3);
      uv.set([col / around, row / down], i * 2);
    }
  }
  const get = (row: number, col: number): V => {
    const i = at(Math.min(down, Math.max(0, row)), ((col % around) + around) % around) * 3;
    return [p[i], p[i + 1], p[i + 2]];
  };
  const t = new Uint32Array(around * down * 6);
  let k = 0;
  for (let row = 0; row <= down; row++) {
    for (let col = 0; col <= around; col++) {
      const face = unit(cross(minus(get(row, col + 1), get(row, col - 1)), minus(get(row + 1, col), get(row - 1, col))));
      n.set(row === 0 ? [0, 1, 0] : row === down ? [0, -1, 0] : face, at(row, col) * 3);
      if (row === down || col === around) continue;
      const i = at(row, col);
      const j = i + around + 1;
      t.set([i, i + 1, j, i + 1, j + 1, j], k);
      k += 6;
    }
  }
  return { p, n, smooth, uv, t };
}

/**
 * What the chocolate lies on: just clear of the skin, with the dimples nearly
 * filled in, as a thick coat would. The shader gives it thickness and an edge.
 */
export function buildCoat(around: number, down: number): Shape {
  const count = (around + 1) * (down + 1);
  const p = new Float32Array(count * 3);
  const n = new Float32Array(count * 3);
  const t = new Uint32Array(around * down * 6);
  let k = 0;
  for (let row = 0; row <= down; row++) {
    const a = 0.0001 + (Math.PI - 0.0002) * (row / down);
    const near = seeds.filter((seed) => Math.abs(seed.a - a) < 0.4);
    for (let col = 0; col <= around; col++) {
      const phi = ((col % around) / around) * TAU;
      const here = base(a, phi);
      const out: V = row === 0 ? [0, 1, 0] : row === down ? [0, -1, 0] : outward(a, phi);
      const h = 0.014 + 0.22 * relief(here, near);
      const i = row * (around + 1) + col;
      p.set([here[0] + out[0] * h, here[1] + out[1] * h, here[2] + out[2] * h], i * 3);
      n.set(out, i * 3);
      if (row === down || col === around) continue;
      const j = i + around + 1;
      t.set([i, i + 1, j, i + 1, j + 1, j], k);
      k += 6;
    }
  }
  return { p, n, t };
}

/** Every seed as one mesh, each resting in its dimple. */
export function buildSeeds(around = 12, down = 8): Shape {
  const each = (down + 1) * around;
  const p = new Float32Array(seeds.length * each * 3);
  const n = new Float32Array(p.length);
  const c = new Float32Array(p.length);
  const t = new Uint32Array(seeds.length * around * down * 6);
  const roll = dice(29);
  const [gold, straw, rust, green] = ["#cf9a3a", "#ecca7e", "#a8582a", "#b9a648"].map(rgb);
  let k = 0;
  seeds.forEach(({ a, phi, at, size }, s) => {
    const out = outward(a, phi);
    const up = unit(minus(base(a - 0.02, phi), base(a + 0.02, phi)));
    const side = unit(cross(up, out));
    const lift = 0.01 - 0.047 + 0.0125;
    const tint = roll();
    const colour = blend(blend(gold, tint > 0.45 ? straw : rust, Math.abs(tint - 0.45)), green, step(1.6, 0.5, a) * 0.5);
    for (let i = 0; i <= down; i++) {
      const u = (i / down) * Math.PI;
      const y = Math.cos(u);
      const ring = Math.sin(u) * (1 - 0.45 * step(-0.4, 1, y));
      for (let j = 0; j < around; j++) {
        const f = (j / around) * TAU;
        const [x, z] = [Math.cos(f) * ring, Math.sin(f) * ring];
        const m = (s * each + i * around + j) * 3;
        const [w, h, d] = [0.0245 * size, 0.044 * size, 0.0165 * size];
        const flat = unit([x / w, y / h, z / d]);
        for (let q = 0; q < 3; q++) {
          p[m + q] = at[q] + out[q] * (lift + z * d) + side[q] * x * w + up[q] * y * h;
          n[m + q] = side[q] * flat[0] + up[q] * flat[1] + out[q] * flat[2];
          c[m + q] = colour[q] * (1 - 0.22 * step(0.4, 1, y));
        }
        if (i === down) continue;
        const b = s * each + i * around;
        const next = (j + 1) % around;
        t.set([b + j, b + next, b + j + around, b + next, b + next + around, b + j + around], k);
        k += 6;
      }
    }
  });
  return { p, n, c, t };
}

/** Height of the fruit's upper side at a distance from its centre. */
const shoulder = (() => {
  const samples: { r: number; y: number }[] = [];
  for (let a = 0.02; a < Math.PI / 2; a += 0.02) {
    const q = base(a, 0.8);
    samples.push({ r: Math.hypot(q[0], q[2]), y: q[1] });
  }
  return (r: number) => samples.find((sample) => sample.r >= r)?.y ?? -1;
})();

/** Pointed leaves that lie on the shoulders and flick up at the tips. */
export function buildLeaves(): Shape {
  const along = 40;
  const across = 12;
  const roll = dice(5);
  const p: number[] = [];
  const c: number[] = [];
  const t: number[] = [];
  const [dark, light, vein, dry] = ["#356b22", "#86b447", "#c9dc94", "#8d7836"].map(rgb);
  const leaf = (angle: number, length: number, width: number, lift: number, curl: number) => {
    const start = p.length / 3;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const wave = roll() * 6;
    const lean = (roll() - 0.5) * 0.7;
    const twist = (roll() - 0.5) * 0.9;
    let r = 0.02;
    let y = shoulder(0.05) + 0.11 + lift;
    for (let i = 0; i <= along; i++) {
      const u = i / along;
      const slope = 0.3 - 1.2 * step(0, 0.42, u) + curl * step(0.38, 1, u);
      r += (Math.cos(slope) * length) / along;
      y += (Math.sin(slope) * length) / along;
      y = Math.max(y, shoulder(r) + 0.045 + lift * 0.6);
      // Widest a third of the way along, then a long point.
      const half = width * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05) ** 0.62) ** 0.95 * (1 - 0.25 * u) + 0.006 * (1 - u);
      const drift = lean * u * u * length * 0.55;
      for (let j = 0; j <= across; j++) {
        const v = (j / across) * 2 - 1;
        const edge = Math.abs(v);
        const tooth = 1 + 0.05 * edge ** 6 * Math.sin(u * 46 + wave);
        const s = v * half * tooth + drift;
        const cup = edge * edge * half * 0.5 + v * half * twist * step(0.3, 1, u);
        const ripple = Math.sin(u * 12 + wave + v * 1.6) * 0.016 * edge * step(0.1, 0.5, u);
        const groove = -0.012 * Math.exp(-(v * v) / 0.012) * (1 - u);
        p.push(cos * r - sin * s, y + cup + ripple + groove, sin * r + cos * s);
        // Fine veins run off the middle one at a slant.
        const rib = Math.max(0, Math.sin(u * 60 - edge * 13)) ** 3;
        let col = blend(dark, light, 0.16 + 0.5 * u + 0.14 * rib + 0.1 * Math.sin(wave + u * 5));
        col = blend(col, vein, Math.exp(-(v * v) / 0.005) * 0.8);
        col = blend(col, dry, step(0.9, 1, u) * 0.7);
        c.push(...col);
      }
    }
    for (let i = 0; i < along; i++) {
      for (let j = 0; j < across; j++) {
        const q = start + i * (across + 1) + j;
        const w = q + across + 1;
        t.push(q, q + 1, w, q + 1, w + 1, w);
      }
    }
  };
  for (let i = 0; i < 6; i++) leaf((i / 6) * TAU + (roll() - 0.5) * 0.35, 0.92 + roll() * 0.3, 0.165 + roll() * 0.035, 0.04, 1.7 + roll() * 1.1);
  for (let i = 0; i < 6; i++) leaf(((i + 0.5) / 6) * TAU + (roll() - 0.5) * 0.35, 0.66 + roll() * 0.3, 0.105 + roll() * 0.03, 0, 1 + roll() * 1.1);
  return { p: Float32Array.from(p), n: smoothNormals(p, t), c: Float32Array.from(c), t: Uint32Array.from(t) };
}

/** A thin stalk, wider at the leaves and where it was picked. */
export function buildStem(): Shape {
  const top = shoulder(0.05);
  const spine = (at: number): V => {
    const u = Math.max(0, at);
    return [0.2 * u ** 2.2 - 0.02 * u, top - 0.02 + 0.74 * at, 0.05 * u ** 1.5];
  };
  const rings = 40;
  const around = 18;
  const p: number[] = [];
  const c: number[] = [];
  const t: number[] = [];
  const [green, pale, cut] = ["#6d9a35", "#a9c56a", "#c9b77d"].map(rgb);
  for (let i = 0; i <= rings + 1; i++) {
    const u = Math.min(1, i / rings);
    const o = spine(u);
    const dir = unit(minus(spine(u + 0.01), spine(u - 0.01)));
    const x = unit(cross(dir, [0, 0, 1]));
    const z = cross(x, dir);
    const r = i > rings ? 0 : 0.036 + 0.055 * Math.exp(-u * 9) + 0.012 * step(0.86, 1, u);
    for (let j = 0; j < around; j++) {
      const f = (j / around) * TAU;
      const q = r * (1 + 0.06 * Math.sin(f * 4 + u * 3));
      p.push(...([0, 1, 2].map((k) => o[k] + (x[k] * Math.cos(f) + z[k] * Math.sin(f)) * q) as V));
      c.push(...(i > rings ? cut : blend(green, pale, 0.3 + 0.3 * Math.sin(f * 4) + 0.3 * u)));
      if (i > rings) continue;
      const b = i * around;
      const next = (j + 1) % around;
      t.push(b + j, b + j + around, b + next, b + next, b + j + around, b + next + around);
    }
  }
  return { p: Float32Array.from(p), n: smoothNormals(p, t), c: Float32Array.from(c), t: Uint32Array.from(t) };
}

function smoothNormals(p: number[], t: number[]) {
  const n = new Float32Array(p.length);
  const point = (i: number): V => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
  for (let i = 0; i < t.length; i += 3) {
    const a = point(t[i]);
    const face = cross(minus(point(t[i + 1]), a), minus(point(t[i + 2]), a));
    for (let k = 0; k < 3; k++) for (let q = 0; q < 3; q++) n[t[i + k] * 3 + q] += face[q];
  }
  for (let i = 0; i < n.length; i += 3) n.set(unit([n[i], n[i + 1], n[i + 2]]), i);
  return n;
}
