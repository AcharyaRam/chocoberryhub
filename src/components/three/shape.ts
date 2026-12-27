import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Matrix4,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";

/**
 * The strawberry, built from maths instead of a downloaded model, so there is
 * nothing to license and almost nothing to load.
 *
 * Every point on the fruit has two coordinates: `a` runs from 0 at the leaves
 * to PI at the tip, `phi` runs around it. One unit is about half its width.
 */

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SEED_COUNT = 176;
const DIMPLE_DEPTH = 0.052;
const DIMPLE_WIDTH = 0.088;

export type Detail = { around: number; down: number };

export const smoothstep = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Small seeded generator, so the fruit is the same on every visit. */
export function random(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The fruit without dimples: wide shoulders, a soft taper, slightly uneven. */
export function basePoint(a: number, phi: number, out: Vector3): Vector3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const width = 0.58 + 0.46 * smoothstep(-1.08, 0.46, c);
  const uneven =
    1 +
    0.03 * Math.cos(2 * phi + 0.7) +
    0.022 * Math.cos(3 * phi + 1.9 + c * 0.8) +
    0.012 * Math.cos(5 * phi + 0.4 - c * 1.6);
  const radius = s * width * uneven;
  // The hollow the leaves grow from.
  const hollow = c > 0 ? 0.2 * Math.exp(-(s * s) / 0.11) : 0;
  const y = c * (1.12 - 0.22 * c) - hollow;
  return out.set(
    Math.cos(phi) * radius + 0.035 * smoothstep(0.2, -1, c),
    y,
    Math.sin(phi) * radius,
  );
}

function baseNormal(a: number, phi: number, out: Vector3): Vector3 {
  const e = 0.004;
  const p1 = basePoint(a, phi + e, new Vector3());
  const p2 = basePoint(a, phi - e, new Vector3());
  const q1 = basePoint(a + e, phi, new Vector3());
  const q2 = basePoint(a - e, phi, new Vector3());
  return out.crossVectors(p1.sub(p2), q1.sub(q2)).normalize();
}

type SeedPoint = { a: number; phi: number; position: Vector3 };

/** Seeds follow the same golden-angle spiral that real strawberries grow in. */
const seeds: SeedPoint[] = (() => {
  const steps = 400;
  const from = 0.36;
  const to = Math.PI - 0.07;
  const total = [0];
  const p = new Vector3();
  const q = new Vector3();
  for (let i = 1; i <= steps; i++) {
    const a0 = from + ((to - from) * (i - 1)) / steps;
    const a1 = from + ((to - from) * i) / steps;
    const ring = Math.hypot(basePoint(a1, 0, p).x, p.z);
    const length = basePoint(a0, 0, q).distanceTo(p);
    // A little denser toward the tip, as on the real fruit.
    total.push(total[i - 1] + ring * length * (1 + 0.55 * smoothstep(0.9, 2.9, a1)));
  }
  const jitter = random(11);
  return Array.from({ length: SEED_COUNT }, (_, i) => {
    const target = ((i + 0.5) / SEED_COUNT) * total[steps];
    let k = 1;
    while (total[k] < target) k++;
    const part = (target - total[k - 1]) / (total[k] - total[k - 1]);
    const a = from + ((to - from) * (k - 1 + part)) / steps + (jitter() - 0.5) * 0.028;
    const phi = (i * GOLDEN_ANGLE + (jitter() - 0.5) * 0.05) % TAU;
    return { a, phi, position: basePoint(a, phi, new Vector3()) };
  });
})();

/** 0 on the flesh between seeds, 1 at the bottom of a dimple. */
function dimple(point: Vector3, near: SeedPoint[]) {
  let depth = 0;
  for (const seed of near) {
    const d2 = point.distanceToSquared(seed.position);
    if (d2 < 0.09) depth += Math.exp(-d2 / (DIMPLE_WIDTH * DIMPLE_WIDTH));
  }
  return Math.min(1, depth);
}

function noise(x: number, y: number, z: number) {
  return (
    Math.sin(x * 2.1 + y * 1.3 + 0.4) * Math.sin(y * 2.7 - z * 1.9 + 1.1) * 0.5 +
    Math.sin(x * 4.7 - z * 3.1 + 2.0) * Math.sin(y * 5.3 + x * 1.7) * 0.3 +
    Math.sin(z * 9.1 + y * 7.3) * Math.sin(x * 8.3 - y * 6.1) * 0.2
  );
}

/** Grid from leaves to tip, with normals worked out from the real surface. */
function lathe(
  { around, down }: Detail,
  place: (a: number, phi: number, near: SeedPoint[], out: Vector3) => void,
  paint?: (a: number, point: Vector3, near: SeedPoint[], out: Color) => void,
) {
  const count = (around + 1) * (down + 1);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const colors = paint ? new Float32Array(count * 3) : null;
  const point = new Vector3();
  const color = new Color();
  const at = (row: number, col: number) => (row * (around + 1) + col) * 3;

  for (let row = 0; row <= down; row++) {
    const a = 0.0001 + (Math.PI - 0.0002) * (row / down);
    const near = seeds.filter((seed) => Math.abs(seed.a - a) < 0.42);
    for (let col = 0; col <= around; col++) {
      const phi = ((col % around) / around) * TAU;
      place(a, phi, near, point);
      point.toArray(positions, at(row, col));
      if (paint && colors) {
        paint(a, point, near, color);
        color.toArray(colors, at(row, col));
      }
    }
  }

  const east = new Vector3();
  const west = new Vector3();
  const south = new Vector3();
  const north = new Vector3();
  for (let row = 0; row <= down; row++) {
    for (let col = 0; col <= around; col++) {
      const c = col % around;
      east.fromArray(positions, at(row, (c + 1) % around));
      west.fromArray(positions, at(row, (c + around - 1) % around));
      south.fromArray(positions, at(Math.min(down, row + 1), c));
      north.fromArray(positions, at(Math.max(0, row - 1), c));
      point.crossVectors(east.sub(west), south.sub(north)).normalize();
      if (row === 0) point.set(0, 1, 0);
      if (row === down) point.set(0, -1, 0);
      point.toArray(normals, at(row, col));
    }
  }

  const index: number[] = [];
  for (let row = 0; row < down; row++) {
    for (let col = 0; col < around; col++) {
      const i = row * (around + 1) + col;
      const j = i + around + 1;
      index.push(i, i + 1, j, i + 1, j + 1, j);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  if (colors) geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.setIndex(index);
  return geometry;
}

const normal = new Vector3();
const flesh = new Color("#c1060f");
const deep = new Color("#8d0209");
const bright = new Color("#dd1a17");
const pale = new Color("#f0896a");

/** Red skin with a dimple for every seed. */
export function buildSkin(detail: Detail) {
  return lathe(
    detail,
    (a, phi, near, out) => {
      basePoint(a, phi, out);
      const depth = dimple(out, near);
      baseNormal(a, phi, normal);
      out.addScaledVector(normal, 0.014 - DIMPLE_DEPTH * depth);
    },
    (a, point, near, out) => {
      const depth = dimple(point, near);
      const patch = noise(point.x, point.y, point.z);
      out.copy(flesh).lerp(patch > 0 ? bright : deep, Math.abs(patch) * 0.75);
      out.lerp(deep, depth * 0.55);
      // Fruit ripens last under the leaves.
      const collar = 1 - smoothstep(0.3, 0.74, a + patch * 0.14);
      out.lerp(pale, collar * 0.85);
    },
  );
}

/** Smoother copy of the skin. The chocolate shader pushes it outward. */
export function buildCoat(detail: Detail) {
  return lathe(detail, (a, phi, near, out) => {
    basePoint(a, phi, out);
    const depth = dimple(out, near);
    baseNormal(a, phi, normal);
    out.addScaledVector(normal, 0.006 - DIMPLE_DEPTH * 0.05 * depth);
  });
}

/** One seed, plus where each of them sits and its colour. */
export function buildSeeds() {
  const geometry = new SphereGeometry(1, 14, 10);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const taper = 1 - 0.42 * smoothstep(-0.4, 1, y);
    position.setXYZ(
      i,
      position.getX(i) * 0.029 * taper,
      y * 0.05,
      position.getZ(i) * 0.02 * taper,
    );
  }
  geometry.computeVertexNormals();

  const vary = random(29);
  const gold = new Color("#e3ab45");
  const straw = new Color("#f2cf7c");
  const rust = new Color("#b8501f");
  const up = new Vector3();
  const side = new Vector3();
  const out = new Vector3();
  const below = new Vector3();
  const matrices: Matrix4[] = [];
  const colors: Color[] = [];
  for (const { a, phi, position: spot } of seeds) {
    baseNormal(a, phi, out);
    basePoint(a - 0.02, phi, up).sub(basePoint(a + 0.02, phi, below)).normalize();
    side.crossVectors(up, out).normalize();
    const size = (0.86 + vary() * 0.3) * (1 - 0.28 * smoothstep(2.3, 3, a));
    matrices.push(
      new Matrix4()
        .makeBasis(side, up, out)
        .scale(new Vector3(size, size, size))
        .setPosition(spot.clone().addScaledVector(out, 0.014 - DIMPLE_DEPTH + 0.013)),
    );
    const tint = vary();
    colors.push(gold.clone().lerp(tint > 0.45 ? straw : rust, Math.abs(tint - 0.45) * 0.9));
  }
  return { geometry, matrices, colors };
}

/** Height of the fruit's upper side at a distance from its centre. */
const shoulder = (() => {
  const samples: { r: number; y: number }[] = [];
  const p = new Vector3();
  for (let a = 0.02; a < Math.PI / 2; a += 0.02) {
    basePoint(a, 0.8, p);
    samples.push({ r: Math.hypot(p.x, p.z), y: p.y });
  }
  return (r: number) => {
    const hit = samples.find((sample) => sample.r >= r);
    return hit ? hit.y : -1;
  };
})();

/** The ring of leaves: a wide inner ring and a smaller one between. */
export function buildLeaves() {
  const along = 26;
  const across = 10;
  const vary = random(5);
  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const dark = new Color("#3f7d27");
  const light = new Color("#8dbb48");
  const vein = new Color("#c6da8c");
  const dry = new Color("#8f7a35");
  const color = new Color();

  const leaf = (angle: number, length: number, width: number, lift: number, curl: number) => {
    const start = positions.length / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const wave = vary() * 6;
    const lean = (vary() - 0.5) * 0.5;
    let r = 0.03;
    let y = shoulder(0.05) + 0.1 + lift;
    for (let i = 0; i <= along; i++) {
      const t = i / along;
      // Out over the shoulder, then the tip flicks up.
      const slope = 0.35 - 1.25 * smoothstep(0, 0.45, t) + curl * smoothstep(0.42, 1, t);
      r += (Math.cos(slope) * length) / along;
      y += (Math.sin(slope) * length) / along;
      y = Math.max(y, shoulder(r) + 0.035 + lift * 0.6);
      const half = width * Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.07) ** 0.72) ** 0.85;
      const drift = lean * t * t * length * 0.6;
      for (let j = 0; j <= across; j++) {
        const u = (j / across) * 2 - 1;
        const edge = Math.abs(u);
        const tooth = 1 + 0.07 * edge ** 6 * Math.sin(t * 52 + wave);
        const s = u * half * tooth + drift;
        const cup = edge * edge * half * 0.42;
        const ripple = Math.sin(t * 13 + wave + u * 1.4) * 0.02 * edge * smoothstep(0.1, 0.5, t);
        positions.push(cos * r - sin * s, y + cup + ripple, sin * r + cos * s);
        color.copy(dark).lerp(light, 0.22 + 0.5 * t + 0.16 * Math.sin(t * 26 - edge * 9));
        color.lerp(vein, Math.exp(-(u * u) / 0.006) * 0.75);
        color.lerp(dry, smoothstep(0.86, 1, t) * 0.6);
        colors.push(color.r, color.g, color.b);
      }
    }
    for (let i = 0; i < along; i++) {
      for (let j = 0; j < across; j++) {
        const p = start + i * (across + 1) + j;
        const q = p + across + 1;
        index.push(p, p + 1, q, p + 1, q + 1, q);
      }
    }
  };

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * TAU + (vary() - 0.5) * 0.3;
    leaf(angle, 0.94 + vary() * 0.24, 0.2 + vary() * 0.03, 0.035, 1.5 + vary() * 0.9);
  }
  for (let i = 0; i < 6; i++) {
    const angle = ((i + 0.5) / 6) * TAU + (vary() - 0.5) * 0.3;
    leaf(angle, 0.66 + vary() * 0.24, 0.135 + vary() * 0.03, 0, 0.9 + vary() * 0.8);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

export function buildStem() {
  const top = shoulder(0.05);
  const curve = new CatmullRomCurve3([
    new Vector3(0, top - 0.05, 0),
    new Vector3(0.015, top + 0.2, 0.01),
    new Vector3(0.07, top + 0.45, 0.02),
    new Vector3(0.2, top + 0.7, 0.02),
  ]);
  const geometry = new TubeGeometry(curve, 28, 0.05, 14, false);
  const position = geometry.getAttribute("position");
  const centre = new Vector3();
  const point = new Vector3();
  const rings = 29;
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1);
    curve.getPointAt(t, centre);
    // Flares where it meets the leaves and again where it was picked.
    const size = 0.78 + 0.9 * Math.exp(-t * 9) + 0.22 * smoothstep(0.82, 1, t);
    for (let j = 0; j <= 14; j++) {
      const k = i * 15 + j;
      point.fromBufferAttribute(position, k).sub(centre).multiplyScalar(size).add(centre);
      position.setXYZ(k, point.x, point.y, point.z);
    }
  }
  geometry.computeVertexNormals();
  return { geometry, end: curve.getPointAt(1), direction: curve.getTangentAt(1) };
}
