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
import { createGlass, fall, TOPPING, within } from "./glass";
import { GLASS_STEPS } from "./steps";
import { buildStudio } from "./studio";
import { Thread } from "./thread";

export type StoryChocolate = "milk" | "dark" | "white";

const CHOCOLATE: Record<StoryChocolate, Color> = {
  milk: new Color("#5e2a12"),
  dark: new Color("#2b0f07"),
  white: new Color("#f7e8cb"),
};

/** The chocolate cream in the glass, lighter than the chocolate itself. */
const CREAM: Record<StoryChocolate, Color> = {
  milk: new Color("#93604c"),
  dark: new Color("#4a281d"),
  white: new Color("#f4e2bf"),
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

export type StoryScene = {
  /** Settles once the first picture is on screen. Rejects if there cannot be one. */
  ready: Promise<void>;
  /** Where the visitor has scrolled to: 0 to 1 is the dip, 1 to 2 the glass. */
  setStory: (story: number) => void;
  setChocolate: (chocolate: StoryChocolate) => void;
  setPointer: (x: number, y: number) => void;
  /** Stop drawing while off screen. */
  setVisible: (visible: boolean) => void;
  /** Where the far edge of the pool sits on screen, 0 at the top to 1. */
  horizon: () => number;
  dispose: () => void;
};

type Options = {
  chocolate: StoryChocolate;
  story: number;
  /** Never move. Only the two finished pictures are drawn. */
  still: boolean;
  onLost: () => void;
};

export function createStoryScene(canvas: HTMLCanvasElement, options: Options): StoryScene {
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
  Object.assign(sun.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: 1, far: 14 });
  scene.add(sun, sun.target);

  const uniforms = createUniforms();
  const wanted = CHOCOLATE[options.chocolate].clone();
  uniforms.uChocolate.value.copy(wanted);
  const wantedCream = CREAM[options.chocolate].clone();
  const cream = wantedCream.clone();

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
  const glass = createGlass(small);
  scene.add(fruit, pool, strand, hanging, falling, glass.group, ...glass.extras);

  const mirror = new Mirror(small ? 384 : 640);
  uniforms.uMirror.value = mirror.target.texture;
  uniforms.uMirrorMatrix.value = mirror.matrix;

  /** Without movement there are only two pictures: dipped, and served. */
  const settle = (value: number) => (options.still ? (value > 1.2 ? 2 : 1) : value);

  let target = settle(options.story);
  let story = target;
  let time = 0;
  let swell = 0;
  let lastHeight = fruitHeight(Math.min(1, story));
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  const drop = { cycle: 0, y: 0, speed: 0, active: false };
  const tip = new Vector3();
  const lookAt = new Vector3();
  let width = 0;
  let height = 0;

  const pose = (dt: number) => {
    const progress = Math.min(1, story);
    const q = Math.max(0, story - 1);
    const y = fruitHeight(progress);
    const rising = progress >= UP[0];
    const lifted = part(progress, UP);
    const finish = smoothstep(0.76, 1, progress);
    const under = smoothstep(DOWN[0], DOWN[1], progress) * (1 - smoothstep(0.6, UP[1], progress));

    pointer.easedX += (pointer.x - pointer.easedX) * Math.min(1, dt * 3);
    pointer.easedY += (pointer.y - pointer.easedY) * Math.min(1, dt * 3);
    const upright = 1 - under;
    fruit.position.set(0, y + 6.5 * within(q, [0, 0.11]) ** 2.2, 0);
    fruit.scale.setScalar(1);
    fruit.visible = coat.visible = true;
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
    if (dripping && q < 0.02 && drop.cycle > 2.6 && !drop.active) {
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

    // The pool gathers itself in, and the glass takes its place.
    uniforms.uReach.value = q > 0 ? 62 * (1 - within(q, [0, 0.15])) ** 3 : 99;
    pool.visible = q < 0.15;
    glass.pose(q, time);
    cream.lerp(wantedCream, options.still ? 1 : Math.min(1, dt * 4));
    glass.paint({ cream, solid: uniforms.uChocolate.value });
    if (q >= 0.12) {
      // The same strawberry returns fresh, as the menu shows it.
      const landing = within(q, GLASS_STEPS.topping);
      coat.visible = false;
      uniforms.uLine.value = -9;
      hanging.visible = strand.visible = falling.visible = false;
      drop.active = false;
      fruit.visible = landing > 0;
      fruit.scale.setScalar(TOPPING.scale);
      fruit.position.set(0, TOPPING.y + fall(landing, 3.4), 0);
      fruit.rotation.set(0.14, glass.group.rotation.y + 1.2, 0.16, "ZXY");
    }

    // The camera rises to look into the pool, then drops back and moves in.
    const aspect = width / Math.max(1, height);
    // Beside the headline on wide screens, below it on tall ones. The same
    // 5:4 switch is in Story.
    const wide = aspect >= 1.25 ? 1 : 0;
    const away = (wide ? Math.max(9.6, 14 / aspect) : Math.max(12.9, 5.9 / aspect)) * (1 - 0.1 * finish);
    const turnTo = smoothstep(0.03, 0.2, q);
    const served = smoothstep(0.86, 0.95, q);
    const squat = MathUtils.clamp((aspect - 0.5) / 0.3, 0, 1);
    // The prices keep their size on a small phone, so the glass gives way.
    const short = 1.4 * MathUtils.clamp((740 - height) / 100, 0, 1);
    const awayGlass = wide ? Math.max(9.9, 15 / aspect) : Math.max(13.4 + 2.4 * squat + (1.5 + short) * served * (1 - squat), 5.6 / aspect);
    camera.position.set(
      0,
      MathUtils.lerp(1.35 + under * 1.75, 2.75, turnTo),
      MathUtils.lerp(away, awayGlass, turnTo),
    );
    const lookDip = MathUtils.lerp(1.55, 1.7, wide) - under * 0.72 + finish * 0.12;
    lookAt.set(0, MathUtils.lerp(lookDip, 1.68, turnTo), 0);
    camera.lookAt(lookAt);
    camera.aspect = aspect;
    const dropDip = 0.13 * (1 - 0.95 * under);
    const dropGlass = MathUtils.lerp(0.07 + 0.045 * squat, -0.036 + 0.066 * squat, served);
    const lower = (1 - wide) * MathUtils.lerp(dropDip, dropGlass, turnTo);
    camera.setViewOffset(width, height, -width * 0.225 * wide, -height * lower, width, height);

    const lit = MathUtils.lerp(y, 1.75, turnTo);
    sun.position.set(-3.6, lit + 5.2, 4.6);
    sun.target.position.set(0, lit, 0);
  };

  // The glass arrives as the pool leaves, so the pool never mirrors it.
  const reflect = () => {
    const parts = [glass.group, ...glass.extras];
    const seen = parts.map((part) => part.visible);
    for (const part of parts) part.visible = false;
    mirror.render(renderer, scene, camera, fruit.position, pool);
    parts.forEach((part, i) => {
      part.visible = seen[i];
    });
  };

  const draw = (dt: number) => {
    pose(dt);
    if (pool.visible) reflect();
    renderer.render(scene, camera);
  };

  let prepared = false;
  let disposed = false;
  let visible = false;

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = Math.round(box.width);
    height = Math.round(box.height);
    renderer.setPixelRatio(sharpness);
    renderer.setSize(width, height, false);
    if (prepared) draw(0);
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
  const run = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && prepared && !options.still) frame = requestAnimationFrame(tick);
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const seconds = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const dt = Math.min(0.05, seconds);
    time += dt;
    story += (target - story) * (1 - Math.exp(-seconds * 12));
    draw(dt);
    watchSpeed(seconds);
  };

  const lost = (event: Event) => {
    event.preventDefault();
    prepared = false;
    cancelAnimationFrame(frame);
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  /**
   * Graphics drivers build a material the first time it is seen, which would
   * jolt the scroll. So everything is built now, in the background to keep the
   * loader moving, and then drawn once before anyone looks.
   */
  const prepare = async () => {
    resize();
    // Materials differ slightly between the reflection and the screen.
    renderer.setRenderTarget(mirror.target);
    renderer.compile(fruit, camera, scene);
    renderer.compile(strand, camera, scene);
    renderer.setRenderTarget(null);
    await renderer.compileAsync(scene, camera);
    if (disposed) return;

    story = 1.97;
    pose(0);
    scene.traverse((object) => {
      object.visible = true;
    });
    reflect();
    renderer.render(scene, camera);

    prepared = true;
    story = target;
    draw(0);
    run();
  };

  return {
    ready: prepare(),
    setStory(value) {
      const next = settle(value);
      if (next === target) return;
      target = next;
      if (options.still) {
        story = next;
        if (prepared) draw(0);
      }
    },
    setChocolate(value) {
      wanted.copy(CHOCOLATE[value]);
      wantedCream.copy(CREAM[value]);
      if (options.still && prepared) draw(0);
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setVisible(value) {
      visible = value;
      run();
    },
    horizon() {
      const far = new Vector3(0, 0, -45).project(camera);
      return MathUtils.clamp((1 - far.y) / 2, 0, 1.2);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        (object.material as Material).dispose();
      });
      seeds.dispose();
      glass.dispose();
      sun.dispose();
      studio.dispose();
      mirror.target.dispose();
      renderer.dispose();
    },
  };
}
