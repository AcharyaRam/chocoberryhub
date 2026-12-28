import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Mesh,
  MeshPhysicalMaterial,
  SRGBColorSpace,
} from "three";
import { logoShape } from "@/components/brand/logo-shape";

/**
 * The name on the glass, where the printed menu shows it. Drawn from the same
 * shape as every other logo, so replacing that one file replaces this too.
 * PROTOTYPE, like the glass it is on: the owner's photograph decides.
 */
function picture() {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 512;
  const pen = canvas.getContext("2d");
  if (!pen) return canvas;
  pen.fillStyle = "#3a1206";
  pen.beginPath();
  // A soft scalloped badge.
  for (let i = 0; i <= 240; i++) {
    const turn = (i / 240) * Math.PI * 2;
    const edge = 1 + 0.018 * Math.cos(turn * 14);
    pen.lineTo(384 + Math.cos(turn) * 368 * edge, 256 + Math.sin(turn) * 236 * edge);
  }
  pen.fill();
  const [left, top, width, height] = logoShape.box.split(" ").map(Number);
  const scale = Math.min(560 / width, 300 / height);
  pen.translate(384 - (left + width / 2) * scale, 256 - (top + height / 2) * scale);
  pen.scale(scale, scale);
  const parts: [string, string][] = [
    [logoShape.choco, "#fbf1e0"],
    [logoShape.berry, "#fbf1e0"],
    [logoShape.hub, "#f9b3bf"],
    [logoShape.rules, "#f9b3bf"],
  ];
  for (const [path, colour] of parts) {
    pen.fillStyle = colour;
    pen.fill(new Path2D(path), "evenodd");
  }
  return canvas;
}

/** `radiusAt` is the outside of the glass at each height. */
export function createLabel(radiusAt: (y: number) => number) {
  const [middle, tall, wide] = [0.78, 0.62, 0.98];
  const [across, down] = [32, 6];
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= down; i++) {
    const y = middle + (0.5 - i / down) * tall;
    const r = radiusAt(y) + 0.004;
    for (let j = 0; j <= across; j++) {
      const angle = ((j / across - 0.5) * wide) / radiusAt(middle);
      position.push(Math.sin(angle) * r, y, Math.cos(angle) * r);
      normal.push(Math.sin(angle), 0, Math.cos(angle));
      uv.push(j / across, 1 - i / down);
      if (i === down || j === across) continue;
      const a = i * (across + 1) + j;
      index.push(a, a + across + 1, a + 1, a + 1, a + across + 1, a + across + 2);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  const map = new CanvasTexture(picture());
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const material = new MeshPhysicalMaterial({ map, transparent: true, roughness: 0.5, envMapIntensity: 0.55, depthWrite: false });
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = 4;
  return { mesh, map };
}
