import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Euler,
  FrontSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  MathUtils,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  type Side,
} from "three";
import { basePoint, random, smoothstep } from "./shape";
import { GLASS_STEPS } from "./steps";
import { Thread } from "./thread";

/**
 * Strawberry in Glass, built the way the printed menu shows it: chocolate
 * cream, a ring of strawberry halves, cream, halves, cream, then a heap of
 * chocolate and one whole strawberry on top.
 */

const TAU = Math.PI * 2;
const HEIGHT = 2.3;
const FLOOR = 0.16;
const WALL = 0.045;

const outerAt = (y: number) => MathUtils.lerp(0.7, 0.98, y / HEIGHT);
const innerAt = (y: number) => outerAt(y) - WALL;

/** Where the whole strawberry comes to rest, and how big it is. */
export const TOPPING = { y: 2.99, scale: 0.36 };

export const within = (q: number, [from, to]: readonly [number, number]) =>
  MathUtils.clamp((q - from) / (to - from), 0, 1);

/** Height still to fall, for something dropped from above. Ends in a small hop. */
export function fall(t: number, height = 5.4) {
  if (t >= 1) return 0;
  if (t < 0.76) return height * (1 - (t / 0.76) ** 2);
  const hop = (t - 0.76) / 0.24;
  return 0.085 * 4 * hop * (1 - hop);
}

/** Half a strawberry, cut face outward, curved to lie against the glass. */
function halfGeometry() {
  const around = 120;
  const rows = 34;
  const size = 0.26;
  const curve = 0.78;
  const middle = -0.22;
  const edge = Array.from({ length: around }, (_, i) => {
    const turn = (i / around) * 2;
    const point = basePoint(
      turn < 1 ? 0.02 + turn * (Math.PI - 0.04) : 0.02 + (2 - turn) * (Math.PI - 0.04),
      turn < 1 ? 0 : Math.PI,
      new Vector3(),
    );
    return { x: point.x, y: point.y - middle };
  });
  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  const rim = new Color("#c00d16");
  const flesh = new Color("#ea3a2c");
  const inner = new Color("#f4705c");
  const pale = new Color("#fcd6c4");
  const hollow = new Color("#e8604f");
  const color = new Color();
  for (let row = 0; row <= rows; row++) {
    const s = (row / rows) * 2;
    const front = s <= 1;
    const r = front ? s : 2 - s;
    for (let i = 0; i < around; i++) {
      const x = edge[i].x * r;
      const y = edge[i].y * r;
      const depth = front ? 0.028 * (1 - r ** 7) : -0.17 * Math.sqrt(Math.max(0, 1 - r * r));
      const angle = (x * size) / curve;
      positions.push(Math.sin(angle) * (curve + depth), y * size, Math.cos(angle) * (curve + depth));
      if (front) {
        const core = Math.hypot(x / 0.34, (y + 0.02) / 0.66);
        color.copy(pale).lerp(inner, smoothstep(0.55, 1.15, core));
        color.lerp(flesh, smoothstep(1.0, 2.1, core));
        const vein = (0.5 + 0.5 * Math.cos((i / around) * TAU * 22)) ** 3;
        color.lerp(pale, vein * 0.5 * smoothstep(0.32, 0.5, r) * (1 - smoothstep(0.74, 0.92, r)));
        color.lerp(hollow, 1 - smoothstep(0.35, 0.8, Math.hypot(x / 0.12, (y - 0.12) / 0.42)));
        color.lerp(rim, smoothstep(0.86, 0.965, r));
      } else {
        color.copy(rim);
      }
      colors.push(color.r, color.g, color.b);
      if (row < rows) {
        const next = (i + 1) % around;
        const a = row * around + i;
        const b = row * around + next;
        index.push(a, b, a + around, b, b + around, a + around);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A layer of chocolate cream that can be filled from empty to full. */
class Cream {
  private static readonly AROUND = 84;
  private static readonly SIDE = 9;
  private static readonly ROUND = 4;
  private static readonly TOP = 9;
  readonly mesh: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private filled = -1;

  constructor(
    material: MeshPhysicalMaterial,
    private readonly from: number,
    private readonly to: number,
    private readonly drape: number,
    private readonly dome: number,
    /** Gap to the glass. */
    private readonly inset = 0.006,
  ) {
    const rows = Cream.SIDE + Cream.ROUND + Cream.TOP;
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array((rows + 1) * Cream.AROUND * 3), 3),
    );
    const index: number[] = [];
    for (let row = 0; row < rows; row++) {
      for (let i = 0; i < Cream.AROUND; i++) {
        const next = (i + 1) % Cream.AROUND;
        const a = row * Cream.AROUND + i;
        const b = row * Cream.AROUND + next;
        index.push(a, a + Cream.AROUND, b, b, a + Cream.AROUND, b + Cream.AROUND);
      }
    }
    geometry.setIndex(index);
    this.mesh = new Mesh(geometry, material);
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }

  /** Height of the surface at the middle, for the thread to land on. */
  level(fill: number) {
    return MathUtils.lerp(this.from, this.to, fill) + this.dome * fill;
  }

  fill(amount: number) {
    if (amount === this.filled) return;
    this.filled = amount;
    this.mesh.visible = amount > 0;
    if (amount <= 0) return;
    const { AROUND, SIDE, ROUND, TOP } = Cream;
    const position = this.mesh.geometry.getAttribute("position");
    const rows = SIDE + ROUND + TOP;
    const corner = 0.04 * Math.min(1, amount * 6);
    const settle = smoothstep(0.1, 0.8, amount);
    for (let i = 0; i < AROUND; i++) {
      const phi = (i / AROUND) * TAU;
      const hang = this.drape * settle * (0.5 + 0.34 * Math.sin(phi * 9 + this.from * 5) + 0.16 * Math.sin(phi * 4 + 1));
      const low = this.from - hang;
      const wave = 0.018 * Math.sin(phi * 5 + this.to * 7) + 0.01 * Math.sin(phi * 8 + 2);
      const high = Math.max(low + corner, MathUtils.lerp(this.from, this.to + wave, amount));
      const sin = Math.sin(phi);
      const cos = Math.cos(phi);
      for (let row = 0; row <= rows; row++) {
        let r: number;
        let y: number;
        if (row <= SIDE) {
          y = MathUtils.lerp(low, high - corner, row / SIDE);
          r = innerAt(y) - this.inset;
        } else if (row <= SIDE + ROUND) {
          const turn = ((row - SIDE) / ROUND) * (Math.PI / 2);
          y = high - corner + Math.sin(turn) * corner;
          r = innerAt(high) - this.inset - corner * (1 - Math.cos(turn));
        } else {
          const t = 1 - (row - SIDE - ROUND) / TOP;
          r = (innerAt(high) - this.inset - corner) * t;
          const swirl = 0.016 * Math.sin(t * 13 + phi * 2) * Math.sin(t * Math.PI);
          y = high + (this.dome * amount + 0.07 * amount * (1 - amount) * 4) * (1 - t * t) + swirl * settle;
        }
        position.setXYZ(row * AROUND + i, cos * r, y, sin * r);
      }
    }
    position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

type Piece = {
  position: Vector3;
  rotation: Quaternion;
  size: number;
  /** Its own part of the scroll. */
  time: [number, number];
  spin: number;
};

/** Many copies of one small thing, each falling into its own place. */
class Pieces {
  private last = -1;
  private readonly matrix = new Matrix4();
  private readonly place = new Vector3();
  private readonly turn = new Quaternion();
  private readonly extra = new Quaternion();
  private readonly axis = new Vector3(0.6, 0.5, 0.62).normalize();
  private readonly scale = new Vector3();

  constructor(
    readonly mesh: InstancedMesh,
    private readonly pieces: Piece[],
  ) {
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.castShadow = true;
  }

  update(q: number) {
    if (q === this.last) return;
    this.last = q;
    this.pieces.forEach((piece, i) => {
      const t = within(q, piece.time);
      const drop = fall(t);
      this.place.copy(piece.position);
      this.place.y += drop;
      this.extra.setFromAxisAngle(this.axis, piece.spin * Math.min(1, drop / 2));
      this.turn.copy(piece.rotation).premultiply(this.extra);
      this.scale.setScalar(t <= 0 ? 0 : piece.size);
      this.mesh.setMatrixAt(i, this.matrix.compose(this.place, this.turn, this.scale));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/** Gives piece number i of n its own start inside a step, so they overlap. */
function staggered([from, to]: readonly [number, number], i: number, n: number): [number, number] {
  const each = (to - from) * 0.5;
  const start = from + (to - from - each) * (n > 1 ? i / (n - 1) : 0);
  return [start, start + each];
}

function glassGeometry() {
  const lip = WALL / 2;
  const points: Vector2[] = [new Vector2(0.001, 0), new Vector2(0.62, 0), new Vector2(0.68, 0.02), new Vector2(0.7, 0.07)];
  for (let i = 1; i <= 14; i++) {
    const y = MathUtils.lerp(0.07, HEIGHT - lip, i / 14);
    points.push(new Vector2(outerAt(y), y));
  }
  for (let i = 1; i <= 7; i++) {
    const turn = (i / 7) * Math.PI;
    points.push(new Vector2(outerAt(HEIGHT) - lip + Math.cos(turn) * lip, HEIGHT - lip + Math.sin(turn) * lip));
  }
  for (let i = 1; i <= 14; i++) {
    const y = MathUtils.lerp(HEIGHT - lip, FLOOR + 0.05, i / 14);
    points.push(new Vector2(innerAt(y), y));
  }
  points.push(new Vector2(0.62, FLOOR + 0.01), new Vector2(0.5, FLOOR), new Vector2(0.001, FLOOR));
  return new LatheGeometry(points, 96);
}

/** Clear except where it catches light: edges, the rim and the thick base. */
function glassMaterial(side: Side) {
  const material = new MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.03,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.1,
    transparent: true,
    depthWrite: false,
    side,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vHeight;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHeight = position.y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHeight;")
      .replace(
        "#include <opaque_fragment>",
        `{
          float facing = abs(dot(normal, normalize(vViewPosition)));
          float edge = pow(1.0 - facing, 3.0);
          float shine = dot(totalSpecular + clearcoatSpecularDirect + clearcoatSpecularIndirect, vec3(0.333));
          float base = 1.0 - smoothstep(0.03, 0.2, vHeight);
          float rim = smoothstep(${(HEIGHT - 0.05).toFixed(3)}, ${HEIGHT.toFixed(3)}, vHeight);
          diffuseColor.a = clamp(0.035 + 0.5 * edge + 0.55 * smoothstep(0.35, 2.4, shine) + 0.22 * base + 0.3 * rim, 0.0, 0.85);
          outgoingLight = mix(vec3(1.0, 0.86, 0.88), vec3(1.0), smoothstep(0.2, 1.4, shine) * 0.8 + rim * 0.2);
        }
        #include <opaque_fragment>`,
      );
  };
  return material;
}

export type GlassColours = { cream: Color; solid: Color };

export function createGlass(small: boolean) {
  const vary = random(41);
  const group = new Group();
  const contents = new Group();
  group.add(contents);

  // Cream -----------------------------------------------------------------
  const creamMaterial = new MeshPhysicalMaterial({
    roughness: 0.42,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.85,
    side: DoubleSide,
  });
  const creams = [
    new Cream(creamMaterial, FLOOR + 0.004, 0.5, 0, 0.02),
    new Cream(creamMaterial, 1.08, 1.33, 0.1, 0.02),
    new Cream(creamMaterial, 1.89, 2.13, 0.1, 0.18),
  ];
  contents.add(...creams.map((cream) => cream.mesh));

  // Behind the strawberries, so the glass is packed and not see-through.
  const coreMaterial = new MeshPhysicalMaterial({ roughness: 0.5, envMapIntensity: 0.7, side: DoubleSide });
  const cores = [
    { cream: new Cream(coreMaterial, 0.46, 1.16, 0, 0, 0.2), step: GLASS_STEPS.halves1 },
    { cream: new Cream(coreMaterial, 1.28, 1.97, 0, 0, 0.2), step: GLASS_STEPS.halves2 },
  ];
  contents.add(...cores.map((core) => core.cream.mesh));

  // Strawberry halves -----------------------------------------------------
  const halves: Piece[] = [];
  const ring = (count: number, y: number, step: readonly [number, number], turn: number) => {
    const wide = (innerAt(y) - 0.045) / 0.78;
    for (let i = 0; i < count; i++) {
      const order = (i * 4) % count;
      halves.push({
        position: new Vector3(0, y + (vary() - 0.5) * 0.02, 0),
        rotation: new Quaternion().setFromEuler(new Euler(0, turn + (i / count) * TAU, 0)),
        size: 0.99 + (wide - 1) * 0.6 + (vary() - 0.5) * 0.03,
        time: staggered(step, order, count),
        spin: 0,
      });
    }
  };
  ring(9, 0.8, GLASS_STEPS.halves1, 0.1);
  ring(10, 1.61, GLASS_STEPS.halves2, 0.4);
  const half = new Pieces(
    new InstancedMesh(
      halfGeometry(),
      new MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.34,
        clearcoat: 0.6,
        clearcoatRoughness: 0.16,
        envMapIntensity: 0.8,
      }),
      halves.length,
    ),
    halves,
  );

  // Chocolate beads in the gaps --------------------------------------------
  const solidMaterial = new MeshPhysicalMaterial({
    roughness: 0.3,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.95,
  });
  const beads: Piece[] = [];
  const seam = (y: number, step: readonly [number, number], count: number) => {
    for (let i = 0; i < count; i++) {
      const size = 0.032 + vary() * 0.03;
      const angle = ((i + vary() * 0.7) / count) * TAU;
      const height = y + (vary() - 0.5) * 0.07;
      const r = innerAt(height) - size - 0.008 - (vary() < 0.25 ? 0.08 : 0);
      beads.push({
        position: new Vector3(Math.cos(angle) * r, height, Math.sin(angle) * r),
        rotation: new Quaternion(),
        size,
        time: staggered(step, i, count),
        spin: 0,
      });
    }
  };
  const [first, second] = [GLASS_STEPS.halves1, GLASS_STEPS.halves2];
  const count = small ? 34 : 44;
  seam(0.53, [first[0], first[0] + 0.08], count);
  seam(1.05, [first[1] - 0.06, first[1] + 0.02], count);
  seam(1.36, [second[0], second[0] + 0.08], count);
  seam(1.86, [second[1] - 0.06, second[1] + 0.02], count);
  const bead = new Pieces(
    new InstancedMesh(new SphereGeometry(1, 16, 12), solidMaterial, beads.length),
    beads,
  );

  // The heap of chocolate on top --------------------------------------------
  const chunkGeometry = new CylinderGeometry(0.6, 0.98, 0.95, 4, 1).toNonIndexed();
  chunkGeometry.computeVertexNormals();
  // Flat faces mirror whole lights at once, so these are kept duller.
  const chunkMaterial = new MeshPhysicalMaterial({
    roughness: 0.52,
    clearcoat: 0.18,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.75,
  });
  const chunks: Piece[] = [];
  const heap = small ? 150 : 190;
  for (let i = 0; i < heap; i++) {
    const t = i / heap;
    // Fill the outside first and finish in the middle, so it piles up.
    const r = 0.9 * Math.sqrt(1 - t * 0.97) * (0.93 + vary() * 0.1);
    const angle = i * Math.PI * (3 - Math.sqrt(5)) + vary() * 0.4;
    const y = 2.17 + 0.42 * (1 - (r / 0.95) ** 2) + vary() * 0.075;
    chunks.push({
      position: new Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r),
      rotation: new Quaternion().setFromEuler(
        new Euler((vary() - 0.5) * 1.5, vary() * TAU, (vary() - 0.5) * 1.5),
      ),
      size: 0.062 + vary() * 0.042,
      time: staggered(GLASS_STEPS.chunks, i, heap),
      spin: 2 + vary() * 3,
    });
  }
  const chunk = new Pieces(new InstancedMesh(chunkGeometry, chunkMaterial, heap), chunks);
  contents.add(half.mesh, bead.mesh, chunk.mesh);

  // Glass, thread and shadow --------------------------------------------------
  const shape = glassGeometry();
  const back = new Mesh(shape, glassMaterial(BackSide));
  const front = new Mesh(shape, glassMaterial(FrontSide));
  back.renderOrder = 2;
  front.renderOrder = 3;
  group.add(back, front);

  const thread = new Thread();
  const stream = new Mesh(thread.geometry, solidMaterial);
  stream.frustumCulled = false;

  const shadowMaterial = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { strength: { value: 0 }, spread: { value: 1 }, tint: { value: new Color("#8d1f36") } },
    vertexShader: `varying vec2 at;
      void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float strength, spread; uniform vec3 tint; varying vec2 at;
      void main() {
        float r = length(at - vec2(0.22, 0.05)) / spread;
        float soft = exp(-r * r * 0.85) * 0.34 + exp(-pow(length(at) / 0.72, 6.0)) * 0.3;
        gl_FragColor = vec4(tint, soft * strength);
        #include <colorspace_fragment>
      }`,
  });
  const shadow = new Mesh(new PlaneGeometry(7, 7), shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.renderOrder = 1;

  const pours = [GLASS_STEPS.cream1, GLASS_STEPS.cream2, GLASS_STEPS.cream3];

  return {
    group,
    /** Stay outside the turning group. */
    extras: [stream, shadow],
    /** Follows the scroll, forwards or backwards. */
    pose(q: number, time: number) {
      const showing = q > GLASS_STEPS.arrive[0];
      group.visible = shadow.visible = showing;
      stream.visible = false;
      if (!showing) return;
      const arrive = within(q, GLASS_STEPS.arrive);
      const above = 5.6 * (1 - arrive) ** 3;
      group.position.y = above;
      group.rotation.y = 0.35 + q * 1.5 + time * 0.12;
      shadowMaterial.uniforms.strength.value = Math.exp(-above * 1.4);
      shadowMaterial.uniforms.spread.value = 1 + above * 0.5;

      pours.forEach((step, i) => {
        const t = within(q, step);
        const amount = smoothstep(0.16, 0.92, t);
        creams[i].fill(amount);
        if (t <= 0 || t >= 1) return;
        const surface = creams[i].level(amount) + 0.03;
        const top = MathUtils.lerp(6.5, surface, smoothstep(0.8, 1, t) ** 1.5);
        const bottom = MathUtils.lerp(6.5, surface, Math.min(1, t / 0.2) ** 2);
        if (top - bottom < 0.02) return;
        stream.visible = true;
        stream.position.set(0.05, above, 0);
        thread.shape(top, bottom - 0.03, (along) => {
          const y = top + (bottom - top) * along;
          const flare = t > 0.2 ? 0.16 * Math.exp(-(y - bottom) / 0.07) : 0;
          const tail = Math.min(1, (along * (top - bottom)) / 0.2 + 0.25);
          return (0.075 + 0.008 * Math.sin(y * 5 + time * 9)) * tail + flare;
        });
      });

      cores.forEach(({ cream, step }) => cream.fill(smoothstep(0.25, 0.95, within(q, step))));
      half.update(q);
      bead.update(q);
      chunk.update(q);
    },
    paint({ cream, solid }: GlassColours) {
      creamMaterial.color.copy(cream);
      solidMaterial.color.copy(solid);
      chunkMaterial.color.copy(solid);
      coreMaterial.color.copy(solid).lerp(cream, 0.35);
      // White chocolate glows from within, or its shaded side turns beige.
      const glow = 0.42 * smoothstep(0.3, 0.7, solid.r);
      for (const material of [creamMaterial, solidMaterial, chunkMaterial, coreMaterial]) {
        material.emissive.copy(material.color).multiplyScalar(glow);
      }
    },
    dispose() {
      for (const pieces of [half, bead, chunk]) pieces.mesh.dispose();
    },
  };
}
