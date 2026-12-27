/** Shapes for melting chocolate, shared by every edge and curtain on the site. */

export type Drip = {
  x: number;
  /** Radius of the round tip. */
  r: number;
  /** Length at rest, from the edge to the tip. */
  rest: number;
  /** When this drip starts to run, 0 to 0.45 of the pour. */
  delay: number;
  /** How strongly it reacts to scrolling. */
  give: number;
};

/** Small seeded random generator, so the shapes are the same on every visit. */
export function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function smooth(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

type Layout = {
  width: number;
  seed: number;
  /** Longest drip on a wide screen, in pixels. */
  drop: number;
  /** "corners" keeps the middle clear for a headline. */
  shape?: "even" | "corners";
  /** 1 for a section edge, more for a heavier pour. */
  weight?: number;
};

export function layDrips({ width, seed, drop, shape = "even", weight = 1 }: Layout) {
  const next = random(seed);
  const scale = Math.min(1.15, Math.max(0.6, width / 1300)) * weight;
  const drips: Drip[] = [];
  let x = (next() * 30 - 10) * scale;
  while (x < width + 40) {
    const r = (13 + next() * 21) * scale;
    const fromCentre = Math.min(1, Math.abs((x + r) / width - 0.5) * 2);
    const length =
      shape === "corners"
        ? 0.1 + 0.9 * fromCentre ** 2.4 * (0.45 + 0.55 * next())
        : 0.12 + 0.88 * next() ** 1.7;
    drips.push({
      x: x + r,
      r,
      rest: Math.max(r * 0.9, length * drop * scale),
      delay: next() * 0.45,
      give: 0.5 + next(),
    });
    x += r * 2 + (30 + next() * 80) * scale;
  }
  return drips;
}

/** Outline of the melted edge for the given drip lengths. */
export function outline(drips: Drip[], lengths: number[], band: number, width: number) {
  const n = (v: number) => v.toFixed(1);
  const top = Math.min(0, band) - 10;
  let d = `M-90 ${n(top)}V${n(band)}`;
  let from = -90;
  drips.forEach(({ x, r }, i) => {
    const following = drips[i + 1];
    const to = following ? (x + r + following.x - following.r) / 2 : width + 90;
    const length = lengths[i];
    // Long drips thin out above the tip. Short ones stay a plain rounded bump.
    const neck = r * (1 - 0.28 * smooth(length / r / 3.2 - 0.25));
    const fillet = Math.min(length * 0.6, r * 1.5);
    const tip = band + length;
    const bulb = r * 1.12;
    const mid = (band + fillet + tip) / 2;
    d +=
      `C${n(from + (x - neck - from) * 0.55)} ${n(band)} ${n(x - neck)} ${n(band + fillet * 0.15)} ${n(x - neck)} ${n(band + fillet)}` +
      `C${n(x - neck)} ${n(mid)} ${n(x - r)} ${n(mid)} ${n(x - r)} ${n(tip)}` +
      `C${n(x - r)} ${n(tip + bulb * 0.55)} ${n(x - r * 0.55)} ${n(tip + bulb)} ${n(x)} ${n(tip + bulb)}` +
      `C${n(x + r * 0.55)} ${n(tip + bulb)} ${n(x + r)} ${n(tip + bulb * 0.55)} ${n(x + r)} ${n(tip)}` +
      `C${n(x + r)} ${n(mid)} ${n(x + neck)} ${n(mid)} ${n(x + neck)} ${n(band + fillet)}` +
      `C${n(x + neck)} ${n(band + fillet * 0.15)} ${n(to - (to - x - neck) * 0.55)} ${n(band)} ${n(to)} ${n(band)}`;
    from = to;
  });
  return `${d}V${n(top)}Z`;
}

/** Moves the shine on one drip to follow its tip. */
export function placeShine(line: SVGLineElement, drip: Drip, length: number, band: number) {
  const long = length > drip.r * 2.4;
  const x = String(drip.x - drip.r * 0.42);
  line.setAttribute("x1", x);
  line.setAttribute("x2", x);
  line.setAttribute("y1", String(band + length - (long ? drip.r * 1.5 : drip.r * 0.1)));
  line.setAttribute("y2", String(band + length + drip.r * 0.15));
}
