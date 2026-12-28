import { createTracer, develop } from "./pt.js"; import { buildCone, materials } from "./cone.js"; import { logo } from "./logo.js"; import { buildBerry } from "./berry.js"; import { buildCorner, buildBand } from "./drips.js";
const [bx, by, bw, bh] = logo.box;
/** The name as printed on the sleeve: white script, pink HUB, a small heart. */
export function sleevePrint() {
  const W = 2048, S = W / bw, H = Math.round((bh + 64) * S), c = new OffscreenCanvas(W, H), x = c.getContext("2d"); x.scale(S, S); x.translate(-bx, -by);
  x.fillStyle = "#fdf3e4"; x.fill(new Path2D(logo.choco), "evenodd"); x.fill(new Path2D(logo.berry), "evenodd"); x.fillStyle = "#f59bb0"; x.fill(new Path2D(logo.hub), "evenodd"); x.fill(new Path2D(logo.rules)); x.strokeStyle = "#f59bb0"; x.lineWidth = 5; x.lineJoin = "round"; x.stroke(new Path2D("M442 300C424 286 418 274 424 265C430 257 440 260 443 268C447 259 458 258 462 267C466 276 458 288 442 300Z")); return c;
}
import { room, lamps } from "/light.js"; export const light = { room, lights: lamps };
window.shoot = async ({ name, width, height, samples, subject = "cone", turn = [0, 0, 0], chocolate, seed, fine, eye = [0, 2.6, 40], target = [0, -2.55, 0], fov = 21.5, type = "image/png", exposure = 1, lens = 0.06, over = {} }) => {
  const t0 = performance.now(); const { world, log } = subject === "berry" ? buildBerry() : subject === "corner" ? buildCorner({ seed }) : subject === "band" ? buildBand({ seed }) : buildCone({ chocolate, seed, fine }); pose(world, turn); const t1 = performance.now();
  window.tracer ??= await createTracer(); const scene = window.tracer.load(world); const t2 = performance.now();
  const film = await window.tracer.render(scene, { width, height, samples, eye, target, fov, lens, materials, ...light, ...over, print: sleevePrint(), sleeve: [3.35, 3.35 * (bh + 64) / bw, -6.55, 0], exposure, onStep: (s) => { window.step = s; } });
  for (const k of ["nodes", "verts", "paint", "tris"]) scene[k].destroy(); const t3 = performance.now();
  const c = new OffscreenCanvas(width, height); c.getContext("2d").putImageData(develop(film, width, height), 0, 0); const blob = await c.convertToBlob({ type, quality: 0.9 }); await fetch(`/save?name=${name}`, { method: "POST", body: blob });
  return `${log.join(" | ")} | tris ${scene.count} | shapes ${Math.round(t1 - t0)} tree ${Math.round(t2 - t1)} light ${Math.round(t3 - t2)}ms | ${blob.size} bytes`;
};
/** Turns the subject: tilt, spin, lean, in the same order the live scene uses (ZXY). */
export const turnOf = ([x, y, z]) => { const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)]; return [[e * c - f * b * d, -a * f, e * d + f * b * c], [f * c + e * b * d, a * e, f * d - e * b * c], [-a * d, b, a * c]]; };
function pose(world, turn) { if (!turn.some(Boolean)) return; const m = turnOf(turn); for (const b of [world.p, world.nrm]) { const v = b.done; for (let i = 0; i < v.length; i += 3) { const [x, y, z] = [v[i], v[i + 1], v[i + 2]]; for (let k = 0; k < 3; k++) v[i + k] = m[k][0] * x + m[k][1] * y + m[k][2] * z; } } }
/** The skin as it looks under perfectly even light, flattened out: colour, soft shadow and the glow inside. */
window.wrap = async ({ name, width, height, samples }) => {
  const { world } = buildBerry(); const { buildSkin } = await import("/shape.js"); const s = buildSkin(width, height); const rays = new Float32Array(width * height * 8);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const i = (y * (width + 1) + x) * 3, k = (y * width + x) * 8; const [p, n] = [s.p, s.n]; let u = [n[i], n[i + 1], n[i + 2]]; if (y === 0) u = [0, 1, 0]; for (let q = 0; q < 3; q++) { rays[k + q] = p[i + q] + u[q] * 0.03; rays[k + 4 + q] = -u[q]; } }
  window.tracer ??= await createTracer(); const scene = window.tracer.load(world); const one = [1, 1, 1];
  const film = await window.tracer.render(scene, { width, height, samples, eye: [0, 0, 9], target: [0, 0, 0], materials, room: { top: one, side: one, floor: one }, lights: [], print: sleevePrint(), rays });
  const img = new ImageData(width, height); const enc = (v) => 255 * (v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055);
  for (let i = 0; i < film.length; i += 4) { const a = film[i + 3] || 1; for (let k = 0; k < 3; k++) img.data[i + k] = enc(film[i + k] / a); img.data[i + 3] = 255; }
  const c = new OffscreenCanvas(width, height); c.getContext("2d").putImageData(img, 0, 0); const blob = await c.convertToBlob({ type: "image/png" }); await fetch(`/save?name=${name}`, { method: "POST", body: blob }); return `wrap ${width}x${height} ${blob.size}`;
};
window.ready = true;
