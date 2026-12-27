import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  HalfFloatType,
  InstancedMesh,
  LinearMipmapLinearFilter,
  MathUtils,
  Matrix4,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  Scene,
  SphereGeometry,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  type Material,
} from "three";
import {
  coatMaterial,
  createUniforms,
  dripMaterial,
  leafMaterial,
  poolMaterial,
  seedMaterial,
  skinMaterial,
  stemMaterial,
} from "./materials";
import {
  basePoint,
  buildCoat,
  buildLeaves,
  buildSeeds,
  buildSkin,
  buildStem,
  smoothstep,
} from "./shape";
import { buildStudio } from "./studio";

export type DipChocolate = "milk" | "dark" | "white";

const CHOCOLATE: Record<DipChocolate, Color> = {
  milk: new Color("#5e2a12"),
  dark: new Color("#2b0f07"),
  white: new Color("#f7e8cb"),
};

const PINK = "#f9b3bf";
const TIP = new Vector3(0.035, -1.38, 0);

/** Where the fruit hangs before and after, and how deep it goes. */
const HIGH = 2.05;
const LOW = -0.4;

/** Scroll positions, 0 to 1, where each part of the dip begins and ends. */
const DOWN = [0.14, 0.44] as const;
const UP = [0.52, 0.8] as const;

const ease = (from: number, to: number, t: number) =>
  MathUtils.lerp(from, to, smoothstep(0, 1, t));

const part = (p: number, [from, to]: readonly [number, number]) =>
  MathUtils.clamp((p - from) / (to - from), 0, 1);

function fruitHeight(p: number) {
  return p < UP[0] ? ease(HIGH, LOW, part(p, DOWN)) : ease(LOW, HIGH + 0.15, part(p, UP));
}

/** Rough width of the fruit at each height, for where it meets the pool. */
const outline = Array.from({ length: 60 }, (_, i) => {
  const point = basePoint((i / 59) * Math.PI, 0.8, new Vector3());
  return { y: point.y, r: Math.hypot(point.x, point.z) };
});
function widthAt(y: number) {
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
function poolGeometry(rings: number, around: number) {
  const positions: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const r = 60 * (i / rings) ** 3.2;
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

/** A round thread of chocolate whose thickness is set along its length. */
class Thread {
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

/**
 * The fruit as seen from under the surface, which is what a reflection is. Its
 * camera is framed tightly on the fruit, so a small picture is sharp enough.
 */
class Mirror {
  readonly target: WebGLRenderTarget;
  readonly matrix = new Matrix4();
  private readonly camera = new PerspectiveCamera(22, 1, 0.1, 60);
  private readonly toPicture = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  private readonly surface = new Plane();
  private readonly clip = new Vector4();
  private readonly corner = new Vector4();
  private readonly up = new Vector3(0, 1, 0);
  private readonly origin = new Vector3(0, -0.02, 0);

  constructor(size: number) {
    this.target = new WebGLRenderTarget(size, size, {
      type: HalfFloatType,
      generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter,
      samples: 2,
    });
  }

  render(renderer: WebGLRenderer, scene: Scene, eye: PerspectiveCamera, fruit: Vector3, pool: Mesh) {
    const { camera, clip, corner } = this;
    camera.position.set(eye.position.x, -eye.position.y, eye.position.z);
    camera.lookAt(fruit.x, Math.max(0.4, fruit.y + 0.1), fruit.z);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    this.matrix
      .copy(this.toPicture)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse);

    // Cut off everything below the surface (Lengyel's oblique near plane).
    this.surface.setFromNormalAndCoplanarPoint(this.up, this.origin);
    this.surface.applyMatrix4(camera.matrixWorldInverse);
    const p = camera.projectionMatrix.elements;
    clip.set(this.surface.normal.x, this.surface.normal.y, this.surface.normal.z, this.surface.constant);
    corner.set((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    clip.multiplyScalar(2 / clip.dot(corner));
    p[2] = clip.x;
    p[6] = clip.y;
    p[10] = clip.z + 1;
    p[14] = clip.w;

    pool.visible = false;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    pool.visible = true;
  }
}

/** A falling drop: round below, drawn to a point above. */
function dropGeometry() {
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

export type DipScene = {
  /** Where the visitor has scrolled to, 0 to 1. */
  setProgress: (progress: number) => void;
  setChocolate: (chocolate: DipChocolate) => void;
  setPointer: (x: number, y: number) => void;
  /** Stop drawing while off screen. */
  setVisible: (visible: boolean) => void;
  dispose: () => void;
};

type Options = {
  chocolate: DipChocolate;
  progress: number;
  /** Draw one still picture of the finished strawberry and never move. */
  still: boolean;
  onReady: () => void;
  onLost: () => void;
};

export function createDipScene(canvas: HTMLCanvasElement, options: Options): DipScene {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  let sharpness = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new Scene();
  const studio = buildStudio(renderer);
  scene.environment = studio.texture;
  scene.environmentIntensity = 0.72;
  scene.fog = new Fog(PINK, 26, 58);

  const camera = new PerspectiveCamera(28, 1, 0.1, 120);

  const sun = new DirectionalLight("#fff3e6", 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  Object.assign(sun.shadow.camera, { left: -1.9, right: 1.9, top: 1.9, bottom: -1.9, near: 1, far: 14 });
  scene.add(sun, sun.target);

  const uniforms = createUniforms();
  const wanted = CHOCOLATE[options.chocolate].clone();
  uniforms.uChocolate.value.copy(wanted);

  // The fruit and everything that moves with it.
  const detail = small ? { around: 220, down: 170 } : { around: 320, down: 240 };
  const fruit = new Group();
  const skin = new Mesh(buildSkin(detail), skinMaterial(uniforms));
  const coat = new Mesh(buildCoat(detail), coatMaterial(uniforms));
  const { geometry: seedShape, matrices, colors } = buildSeeds();
  const seeds = new InstancedMesh(seedShape, seedMaterial(), matrices.length);
  matrices.forEach((matrix, i) => {
    seeds.setMatrixAt(i, matrix);
    seeds.setColorAt(i, colors[i]);
  });
  const leaves = new Mesh(buildLeaves(), leafMaterial());
  const stem = new Mesh(buildStem().geometry, stemMaterial());
  for (const mesh of [skin, leaves, stem]) mesh.castShadow = true;
  for (const mesh of [skin, coat, seeds, leaves, stem]) {
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
  }
  fruit.add(skin, coat, seeds, leaves, stem);

  const pool = new Mesh(
    poolGeometry(small ? 110 : 160, small ? 120 : 180),
    poolMaterial(uniforms),
  );
  pool.frustumCulled = false;

  const chocolate = dripMaterial(uniforms);
  const thread = new Thread();
  const strand = new Mesh(thread.geometry, chocolate);
  const bead = new Thread();
  const hanging = new Mesh(bead.geometry, chocolate);
  const falling = new Mesh(dropGeometry(), chocolate);
  for (const mesh of [strand, hanging, falling]) mesh.frustumCulled = false;
  scene.add(fruit, pool, strand, hanging, falling);

  const mirror = new Mirror(small ? 384 : 640);
  uniforms.uMirror.value = mirror.target.texture;
  uniforms.uMirrorMatrix.value = mirror.matrix;

  let target = options.still ? 1 : options.progress;
  let progress = target;
  let time = 0;
  let swell = 0;
  let lastHeight = fruitHeight(progress);
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  const drop = { cycle: 0, y: 0, speed: 0, active: false };
  const tip = new Vector3();
  const lookAt = new Vector3();
  let width = 0;
  let height = 0;

  const pose = (dt: number) => {
    const y = fruitHeight(progress);
    const rising = progress >= UP[0];
    const lifted = part(progress, UP);
    const finish = smoothstep(0.76, 1, progress);
    const under = smoothstep(DOWN[0], DOWN[1], progress) * (1 - smoothstep(0.6, UP[1], progress));

    pointer.easedX += (pointer.x - pointer.easedX) * Math.min(1, dt * 3);
    pointer.easedY += (pointer.y - pointer.easedY) * Math.min(1, dt * 3);
    const upright = 1 - under;
    fruit.position.y = y;
    fruit.rotation.set(
      (0.1 + pointer.easedY * 0.1) * upright + finish * 0.1,
      0.5 + time * 0.16 + progress * 2.6 + pointer.easedX * 0.5,
      (-0.16 * (1 - finish) + 0.2 * finish) * upright,
      "ZXY",
    );
    fruit.updateMatrixWorld();

    // Chocolate stays at the highest level the pool reached.
    const level = -y;
    const touching = level > TIP.y - 0.05;
    uniforms.uLine.value = rising ? -LOW : touching ? level : -9;
    uniforms.uRagged.value = rising ? smoothstep(0, 0.45, lifted) : 0;
    uniforms.uFlow.value = lifted * 0.9 + (rising ? time * 0.012 : 0);
    uniforms.uTime.value = time;
    uniforms.uContact.value = touching ? widthAt(level) + (rising ? 0.05 : 0) : 0;
    uniforms.uMeniscus.value = touching
      ? MathUtils.lerp(0.03, 0.09, smoothstep(UP[0], UP[0] + 0.05, progress))
      : 0;
    if (dt > 0) {
      const pace = Math.min(1, Math.abs(y - lastHeight) / dt / 1.6);
      const goal = touching ? pace : 0;
      swell += (goal - swell) * Math.min(1, dt * (goal > swell ? 5 : 1.3));
    }
    lastHeight = y;
    uniforms.uRings.value = swell;
    uniforms.uDropAge.value += dt;

    // The thread between fruit and pool thins as it stretches, then snaps.
    fruit.localToWorld(tip.copy(TIP));
    const gap = tip.y;
    const stretch = gap / 0.72;
    strand.visible = rising && gap > -0.1 && stretch < 1;
    if (strand.visible) {
      const waist = 0.15 * (1 - stretch) ** 1.5 + 0.008;
      strand.position.set(tip.x, 0, tip.z);
      thread.shape(tip.y + 0.1, -0.05, (t) => {
        const above = 0.2 * Math.exp(-t * (3.5 + stretch * 7));
        const below = 0.24 * (1 - stretch * 0.6) * Math.exp(-(1 - t) * (4 + stretch * 9));
        return waist + above + below;
      });
    }

    // Afterwards a drop gathers at the tip, falls, and rings the pool.
    const dripping = rising && stretch >= 1;
    if (!dripping) drop.cycle = 0;
    else drop.cycle += dt;
    const grown = options.still ? 0.75 : smoothstep(0, 2.4, drop.cycle);
    hanging.visible = dripping;
    if (dripping) {
      const round = 0.04 + 0.034 * grown;
      const top = tip.y + 0.07;
      const end = tip.y - 0.02 - 0.15 * grown;
      hanging.position.set(tip.x, 0, tip.z);
      bead.shape(top, end, (t) => {
        const up = t * (top - end);
        const left = top - end - up;
        const ball = left < round ? Math.sqrt(Math.max(0, round ** 2 - (round - left) ** 2)) : round;
        const neck = 1 - 0.34 * grown * smoothstep(round, round * 2.6, left);
        return ball * neck + 0.1 * Math.exp(-up / 0.045) * smoothstep(0, round * 2, left);
      });
    }
    if (dripping && drop.cycle > 2.6 && !drop.active) {
      drop.active = true;
      drop.cycle = 0;
      drop.speed = 0;
      falling.position.set(tip.x, tip.y - 0.1, tip.z);
    }
    if (drop.active) {
      drop.speed += 7 * dt;
      falling.position.y -= drop.speed * dt;
      if (falling.position.y < -0.08) {
        drop.active = false;
        uniforms.uDropAge.value = 0;
        uniforms.uDropAt.value.set(falling.position.x, falling.position.z);
      }
    }
    falling.visible = drop.active;
    falling.scale.set(0.07, 0.085, 0.07);

    uniforms.uChocolate.value.lerp(wanted, options.still ? 1 : Math.min(1, dt * 4));
    for (const material of [coat.material, pool.material, chocolate]) {
      material.color.copy(uniforms.uChocolate.value);
    }
    // Light travels through white chocolate, so its shaded side stays creamy.
    const glow = 0.45 * smoothstep(0.3, 0.7, uniforms.uChocolate.value.r);
    for (const material of [coat.material, chocolate]) {
      material.emissive.copy(uniforms.uChocolate.value).multiplyScalar(glow);
    }

    // The camera rises to look into the pool, then drops back and moves in.
    const aspect = width / Math.max(1, height);
    // Beside the headline on wide screens, below it on tall ones. The same
    // 5:4 switch is in StrawberryDip.
    const wide = aspect >= 1.25 ? 1 : 0;
    const away = (wide ? Math.max(9.6, 14 / aspect) : Math.max(12.9, 5.9 / aspect)) * (1 - 0.1 * finish);
    camera.position.set(0, 1.35 + under * 1.75, away);
    lookAt.set(0, MathUtils.lerp(1.55, 1.7, wide) - under * 0.72 + finish * 0.12, 0);
    camera.lookAt(lookAt);
    camera.aspect = aspect;
    camera.setViewOffset(width, height, -width * 0.225 * wide, -height * 0.13 * (1 - wide) * (1 - 0.95 * under), width, height);

    sun.position.set(-3.6, y + 5.2, 4.6);
    sun.target.position.set(0, y, 0);
  };

  const draw = (dt: number) => {
    pose(dt);
    mirror.render(renderer, scene, camera, fruit.position, pool);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = Math.round(box.width);
    height = Math.round(box.height);
    renderer.setPixelRatio(sharpness);
    renderer.setSize(width, height, false);
    draw(0);
  };

  // If a device cannot keep up, lower the sharpness before the smoothness.
  let slow = 0;
  let counted = 0;
  const watchSpeed = (seconds: number) => {
    if (seconds > 0.1) return;
    counted++;
    if (seconds > 1 / 42) slow++;
    if (counted < 60) return;
    if (slow > 36 && sharpness > 1) {
      sharpness = Math.max(1, sharpness * 0.8);
      resize();
    }
    counted = 0;
    slow = 0;
  };

  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const seconds = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const dt = Math.min(0.05, seconds);
    time += dt;
    progress += (target - progress) * (1 - Math.exp(-seconds * 9));
    draw(dt);
    watchSpeed(seconds);
  };

  const lost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  options.onReady();

  return {
    setProgress(value) {
      if (!options.still) target = value;
    },
    setChocolate(value) {
      wanted.copy(CHOCOLATE[value]);
      if (options.still) draw(0);
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setVisible(visible) {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !options.still) frame = requestAnimationFrame(tick);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        (object.material as Material).dispose();
      });
      seeds.dispose();
      sun.dispose();
      studio.dispose();
      mirror.target.dispose();
      renderer.dispose();
    },
  };
}
