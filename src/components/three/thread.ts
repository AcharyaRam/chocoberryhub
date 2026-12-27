import { BufferAttribute, BufferGeometry } from "three";

/** A round thread of chocolate whose thickness is set along its length. */
export class Thread {
  static readonly ROWS = 36;
  static readonly SIDES = 18;
  readonly geometry = new BufferGeometry();

  constructor() {
    const count = (Thread.ROWS + 1) * (Thread.SIDES + 1);
    this.geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
    this.geometry.setAttribute("normal", new BufferAttribute(new Float32Array(count * 3), 3));
    const index: number[] = [];
    for (let i = 0; i < Thread.ROWS; i++) {
      for (let j = 0; j < Thread.SIDES; j++) {
        const a = i * (Thread.SIDES + 1) + j;
        const b = a + Thread.SIDES + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    this.geometry.setIndex(index);
  }

  shape(top: number, bottom: number, radius: (t: number) => number) {
    const position = this.geometry.getAttribute("position");
    const normal = this.geometry.getAttribute("normal");
    const length = Math.max(0.001, top - bottom);
    for (let i = 0; i <= Thread.ROWS; i++) {
      const t = i / Thread.ROWS;
      const r = Math.max(0, radius(t));
      const slope = (radius(Math.min(1, t + 0.01)) - radius(Math.max(0, t - 0.01))) / (0.02 * length);
      const flat = 1 / Math.hypot(1, slope);
      for (let j = 0; j <= Thread.SIDES; j++) {
        const angle = (j / Thread.SIDES) * Math.PI * 2;
        const k = i * (Thread.SIDES + 1) + j;
        position.setXYZ(k, Math.cos(angle) * r, top - t * length, Math.sin(angle) * r);
        normal.setXYZ(k, Math.cos(angle) * flat, slope * flat, Math.sin(angle) * flat);
      }
    }
    position.needsUpdate = true;
    normal.needsUpdate = true;
  }
}
