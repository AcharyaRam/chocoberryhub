/** Points along the chocolate's surface, and how far apart they are, in percent of its width. */
export const POINTS = 73;
export const APART = 1.5;
export const FIRST = -4;

/** The furthest the surface leaves its rest, in letter heights. */
const REACH = 0.34;
const STEP = 1 / 120;

/**
 * The surface of the chocolate as a row of springs, each pulling on the next.
 * Heights are in letter heights (em), down is positive. It costs nothing while
 * `calm`.
 */
export class Slosh {
  readonly heights = new Float32Array(POINTS);
  private readonly speeds = new Float32Array(POINTS);
  private rest = 0;
  /** Where a finger or mouse pulls the surface to, if anywhere. */
  private pull: { at: number; to: number } | null = null;

  /** The distance between two points in em. Bigger letters, smaller cells. */
  private cell = 0.13;

  resize(cell: number) {
    this.cell = Math.max(0.03, cell);
  }

  /** `at` in percent of the width, `to` in em from the resting surface. */
  follow(at: number, to: number) {
    this.pull = { at: (at - FIRST) / APART, to: Math.max(-REACH, Math.min(REACH, to)) };
  }

  release() {
    this.pull = null;
  }

  /** Something lands in it. */
  push(at: number, speed: number, width = 0.4) {
    const middle = (at - FIRST) / APART;
    const wide = width / this.cell;
    for (let i = 0; i < POINTS; i++) this.speeds[i] += speed * Math.exp(-(((i - middle) / wide) ** 2));
  }

  /** The whole pot is shaken: one side up, the other down. */
  tip(speed: number) {
    for (let i = 0; i < POINTS; i++) this.speeds[i] += speed * Math.cos((Math.PI * i) / (POINTS - 1));
  }

  advance(seconds: number) {
    this.rest = Math.min(this.rest + seconds, 0.05);
    const { heights: h, speeds: v, pull } = this;
    const tension = Math.min(7000, (4 / this.cell) ** 2);
    const wide = 0.6 / this.cell;
    while (this.rest >= STEP) {
      this.rest -= STEP;
      for (let i = 0; i < POINTS; i++) {
        const left = h[Math.max(0, i - 1)];
        const right = h[Math.min(POINTS - 1, i + 1)];
        let force = tension * (left + right - 2 * h[i]) - 16 * h[i] - 1.9 * v[i];
        if (pull) force += 110 * (pull.to - h[i]) * Math.exp(-(((i - pull.at) / wide) ** 2));
        v[i] += force * STEP;
      }
      for (let i = 0; i < POINTS; i++) h[i] = Math.max(-REACH, Math.min(REACH, h[i] + v[i] * STEP));
    }
  }

  get calm() {
    return !this.pull && this.heights.every((height, i) => Math.abs(height) < 0.0015 && Math.abs(this.speeds[i]) < 0.01);
  }
}
