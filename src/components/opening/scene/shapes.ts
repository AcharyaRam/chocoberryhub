import { MathUtils } from "three";
import { base } from "../fruit/shape";

/** Rough width of the fruit at each height, for where it meets the chocolate. */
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
