import { BufferAttribute, BufferGeometry, MathUtils, SphereGeometry } from "three";
import { base } from "../fruit/shape";

/** The very tip of the strawberry, where the last drop hangs. */
export const TIP = base(Math.PI, 0);

/** Rough width of the fruit at each height, for where it meets the pool. */
const outline = Array.from({ length: 60 }, (_, i) => {
  const [x, y, z] = base((i / 59) * Math.PI, 0.8);
  return { y, r: Math.hypot(x, z) };
});
export function widthAt(y: number) {
  let widest = 0;
  for (let i = 1; i < outline.length; i++) {
    const a = outline[i - 1];
    const b = outline[i];
    if ((a.y - y) * (b.y - y) > 0 || a.y === b.y) continue;
    widest = Math.max(widest, MathUtils.lerp(a.r, b.r, (a.y - y) / (a.y - b.y)));
  }
  return widest;
}

/** Fine near the fruit, coarse toward the horizon. */
export function poolGeometry(rings: number, around: number) {
  const positions: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const r = 60 * (i / rings) ** 2.8;
    for (let j = 0; j <= around; j++) {
      const angle = (j / around) * Math.PI * 2;
      positions.push(Math.cos(angle) * r, 0, Math.sin(angle) * r);
      normals.push(0, 1, 0);
      if (i < rings && j < around) {
        const a = i * (around + 1) + j;
        const b = a + around + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  geometry.setIndex(index);
  return geometry;
}

/** A falling drop: round below, drawn to a point above. */
export function dropGeometry() {
  const geometry = new SphereGeometry(1, 24, 20);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const pinch = y > 0 ? (1 - y) ** 0.45 * (1 + y * 0.5) ** 0.5 : 1;
    const round = y > 0 ? Math.sqrt(Math.max(1e-6, 1 - y * y)) : 1;
    const scale = y > 0 ? Math.min(1, pinch / round) : 1;
    position.setXYZ(i, position.getX(i) * scale, y > 0 ? y * 1.7 : y, position.getZ(i) * scale);
  }
  geometry.computeVertexNormals();
  return geometry;
}
