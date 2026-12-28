import {
  Color,
  CustomToneMapping,
  ImageBitmapLoader,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three";
import { createGlass, fall, TOPPING, within } from "@/components/three/glass";
import { GLASS_STEPS } from "@/components/three/steps";
import { Thread } from "@/components/three/thread";
import { createFruit, POSE } from "../fruit/fruit";
import type { Shape } from "../fruit/shape";
import { DOWN, GLASS, part, TURN, UP } from "../timeline";
import { createUniforms, deepen, dripMaterial, poolMaterial } from "./chocolate";
import { createLabel } from "./label";
import { lightRoom, loadFilm } from "./light";
import { Mirror } from "./mirror";
import { dropGeometry, poolGeometry, TIP, widthAt } from "./shapes";

export type Coat = "milk" | "dark" | "white";

const CHOCOLATE: Record<Coat, Color> = {
  milk: new Color("#53210c"),
  dark: new Color("#230b05"),
  white: new Color("#f3dfb9"),
};

/** The chocolate cream in the glass, lighter than the chocolate itself. */
const CREAM: Record<Coat, Color> = {
  milk: new Color("#7e452a"),
  dark: new Color("#45210f"),
  white: new Color("#f2dfba"),
};

/** The photograph's lens. Everything is seen through it, so nothing jumps. */
const LENS = { fov: 11.6, away: 16.024 };
/** How far above level the camera looks from, in degrees. */
const RISE = { hero: 3.148, turn: 5, dip: 27, happy: 5.5, glass: 7 };

/** Where the fruit hangs above the pool, how deep it goes, how high it returns. */
const HIGH = 4.6;
const LOW = -0.42;
const BACK = 2.25;

/** A place on the page for the lens to fill: its middle and its height. */
export type Spot = { x: number; y: number; h: number };
export type SpotName = "hero" | "turn" | "dip" | "happy" | "glass" | "served";
export type Spots = Record<SpotName, Spot>;

const { lerp, clamp, smoothstep, degToRad } = MathUtils;
const ease = (t: number) => t * t * (3 - 2 * t);
/** Slower at both ends than `ease`, for the camera. */
const glide = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export type OpeningScene = {
  /** Where the visitor has scrolled to, in screens. */
  setStory: (at: number) => void;
  setChocolate: (coat: Coat) => void;
  setPointer: (x: number, y: number) => void;
  /** Stop drawing while off screen. */
  setVisible: (visible: boolean) => void;
  /** Look up the places on the page again, after a change of size. */
  measure: () => void;
  dispose: () => void;
};

type Options = {
  coat: Coat;
  story: number;
  /** Address of the skin's picture. */
  wrap: string;
  /** Where things are on the page right now, measured from the canvas. */
  spots: () => Spots;
  onLost: () => void;
  onProgress?: (amount: number) => void;
};

/** Lets the page answer a tap or draw a frame between two heavy steps. */
const pause = () => new Promise<void>((done) => setTimeout(done, 0));

function grow(small: boolean) {
  return new Promise<Shape[]>((done, failed) => {
    const worker = new Worker(new URL("../fruit/shape.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<Shape[]>) => {
      worker.terminate();
      done(data);
    };
    worker.onerror = () => {
      worker.terminate();
      failed(new Error("The strawberry could not be built"));
    };
    worker.postMessage(small);
  });
}

function unwrap(url: string) {
  const loader = new ImageBitmapLoader();
  loader.setOptions({ premultiplyAlpha: "none", colorSpaceConversion: "none" });
  return loader.loadAsync(url);
}

/** Resolves once the first picture is ready to show. Rejects without 3D. */
export async function createScene(canvas: HTMLCanvasElement, options: Options): Promise<OpeningScene> {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!context) throw new Error("No 3D here");
  const progress = options.onProgress ?? (() => {});
  const [shapes, picture] = await Promise.all([grow(small), unwrap(options.wrap)]);
  progress(0.4);
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  loadFilm();
  renderer.toneMapping = CustomToneMapping;
  let sharpness = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new Scene();
  await pause();
  const light = await lightRoom(renderer);
  scene.environment = light.texture;
  progress(0.6);
  await pause();
  const camera = new PerspectiveCamera(LENS.fov, 8 / 9, 1, 120);

  const wrap = new Texture(picture);
  wrap.colorSpace = SRGBColorSpace;
  wrap.flipY = false;
  wrap.minFilter = LinearMipmapLinearFilter;
  wrap.magFilter = LinearFilter;
  wrap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  wrap.needsUpdate = true;
  renderer.initTexture(wrap);

  const uniforms = createUniforms();
  const chocolate = uniforms.uChocolate.value;
  const wanted = CHOCOLATE[options.coat].clone();
  const wantedCream = CREAM[options.coat].clone();
  const cream = wantedCream.clone();
  chocolate.copy(wanted);

  const { group: fruit, coat } = createFruit(shapes, wrap, uniforms);
  await pause();
  const poolLook = poolMaterial(uniforms);
  const pool = new Mesh(poolGeometry(small ? 100 : 150, small ? 110 : 170), poolLook);
  pool.frustumCulled = false;
  const dripLook = dripMaterial();
  const thread = new Thread();
  const strand = new Mesh(thread.geometry, dripLook);
  const bead = new Thread();
  const hanging = new Mesh(bead.geometry, dripLook);
  const falling = new Mesh(dropGeometry(), dripLook);
  for (const mesh of [strand, hanging, falling]) mesh.frustumCulled = false;
  await pause();
  const glass = createGlass(small);
  // The glass was made for the first site's lights. Its parts are tuned here
  // from outside, because that site still uses it as it is.
  glass.group.traverse((object) => {
    if (!(object instanceof Mesh) || !(object.material instanceof MeshPhysicalMaterial)) return;
    if (object.material.transparent) object.material.envMapIntensity = 0.62;
    else if (!object.material.vertexColors) deepen(object.material);
  });
  await pause();
  // The outside of the glass, as `glass.ts` shapes it.
  const label = createLabel((y) => lerp(0.7, 0.98, y / 2.3));
  glass.group.add(label.mesh);
  scene.add(fruit, pool, strand, hanging, falling, glass.group, ...glass.extras);
  progress(0.75);
  await pause();

  const mirror = new Mirror(small ? 384 : 640);
  uniforms.uMirror.value = mirror.target.texture;
  uniforms.uMirrorMatrix.value = mirror.matrix;

  let target = options.story;
  let story = target;
  let time = 0;
  let swell = 0;
  let lastHeight = HIGH;
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  const drop = { cycle: 0, speed: 0, active: false };
  const tip = new Vector3();
  const focus = new Vector3();
  let width = 0;
  let height = 0;
  let spots = options.spots();
  const frame: Spot = { x: 0, y: 0, h: 1 };
  const move = (to: Spot, t: number) => {
    frame.x = lerp(frame.x, to.x, t);
    frame.y = lerp(frame.y, to.y, t);
    // Sizes are blended by proportion, so a zoom feels even.
    frame.h *= (to.h / frame.h) ** t;
  };

  const pose = (dt: number) => {
    const turning = part(story, TURN);
    const down = part(story, DOWN);
    const up = part(story, UP);
    const q = part(story, GLASS);
    const rising = up > 0;
    const dipping = glide(down);
    const lifted = glide(up);
    const y = rising ? lerp(LOW, BACK, ease(up)) : lerp(HIGH, LOW, ease(down));
    const spin = part(story, [TURN[0], UP[1]]);

    pointer.easedX += (pointer.x - pointer.easedX) * Math.min(1, dt * 3.5);
    pointer.easedY += (pointer.y - pointer.easedY) * Math.min(1, dt * 3.5);

    // Starts exactly where the photograph is, then begins to turn. Under the
    // surface it hangs straight, so the chocolate leaves a level line.
    const drift = time * 0.2 * Math.min(1, time / 3);
    const straight = 1 - smoothstep(down, 0.45, 0.85) * (1 - smoothstep(up, 0.35, 1));
    const finish = ease(clamp((up - 0.3) / 0.7, 0, 1));
    fruit.position.set(0, y + 6.5 * within(q, [0, 0.11]) ** 2.2, 0);
    fruit.scale.setScalar(1);
    fruit.visible = coat.visible = true;
    fruit.rotation.set(
      (POSE.tilt + pointer.easedY * 0.14 + 0.03 * Math.sin(time * 0.9) * Math.min(1, time)) * straight,
      POSE.spin + drift + pointer.easedX * 0.5 + spin * Math.PI * 3.2,
      (lerp(POSE.lean, 0.2, finish) - pointer.easedX * 0.05) * straight,
      "ZXY",
    );
    fruit.updateMatrixWorld();

    // Chocolate stays at the highest level the pool reached.
    const level = -y;
    const touching = level > TIP[1] - 0.05;
    const settled = smoothstep(up, 0, 0.45);
    // It climbs a little, and fills the dimples as it goes.
    uniforms.uLine.value = (rising ? -LOW : touching ? level : -9) + 0.05;
    uniforms.uRagged.value = rising ? 0.18 + 0.82 * settled : 0.18;
    uniforms.uFlow.value = up * 0.9 + (rising ? time * 0.012 : 0);
    uniforms.uTime.value = time;
    uniforms.uContact.value = touching && q === 0 ? widthAt(level) + (rising ? 0.05 : 0) : 0;
    uniforms.uMeniscus.value = touching ? lerp(0.035, 0.1, smoothstep(up, 0, 0.1)) : 0;
    if (dt > 0) {
      const pace = Math.min(1, Math.abs(y - lastHeight) / dt / 1.8);
      const goal = touching ? 0.12 + 0.88 * pace : 0;
      swell += (goal - swell) * Math.min(1, dt * (goal > swell ? 5 : 1.1));
    }
    lastHeight = y;
    uniforms.uRings.value = swell;
    uniforms.uDropAge.value += dt;

    // The thread between fruit and pool thins as it stretches, then snaps.
    fruit.localToWorld(tip.set(...TIP));
    const gap = tip.y;
    const stretch = gap / 0.78;
    strand.visible = rising && gap > -0.1 && stretch < 1;
    if (strand.visible) {
      const waist = 0.15 * (1 - stretch) ** 1.5 + 0.008;
      strand.position.set(tip.x, 0, tip.z);
      thread.shape(tip.y + 0.1, -0.02, (t) => {
        const above = 0.2 * Math.exp(-t * (3.5 + stretch * 7));
        const below = 0.24 * (1 - stretch * 0.6) * Math.exp(-(1 - t) * (4 + stretch * 9));
        return waist + above + below;
      });
    }

    // Afterwards a drop gathers at the tip, falls, and rings the pool.
    const dripping = rising && stretch >= 1;
    if (!dripping) drop.cycle = 0;
    else drop.cycle += dt;
    const grown = ease(Math.min(1, drop.cycle / 2.4));
    hanging.visible = dripping;
    if (dripping) {
      const round = 0.04 + 0.034 * grown;
      const top = tip.y + 0.07;
      const end = tip.y - 0.02 - 0.15 * grown;
      hanging.position.set(tip.x, fruit.position.y - y, tip.z);
      bead.shape(top - hanging.position.y, end - hanging.position.y, (t) => {
        const along = t * (top - end);
        const left = top - end - along;
        const ball = left < round ? Math.sqrt(Math.max(0, round ** 2 - (round - left) ** 2)) : round;
        const neck = 1 - 0.34 * grown * smoothstep(left, round, round * 2.6);
        return ball * neck + 0.1 * Math.exp(-along / 0.045) * smoothstep(left, 0, round * 2);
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

    chocolate.lerp(wanted, Math.min(1, dt * 4));
    for (const material of [coat.material, poolLook, dripLook]) material.color.copy(chocolate);
    // Light travels through white chocolate, so its shaded side stays creamy.
    const glow = 0.3 * smoothstep(chocolate.r, 0.3, 0.7);
    for (const material of [coat.material, dripLook, poolLook]) material.emissive.copy(chocolate).multiplyScalar(glow);

    // The pool waits as a puddle, floods the whole view, then draws back in.
    const flood = ease(clamp((down - 0.42) / 0.5, 0, 1)) * (1 - ease(clamp((up - 0.12) / 0.7, 0, 1)));
    uniforms.uReach.value = (lerp(4.6, 2.9, lifted) + 58 * flood ** 2.4) * (1 - within(q, [0, 0.15])) ** 2.4;
    pool.visible = down > 0.02 && q < 0.15;

    glass.pose(q, time);
    // It sways, so the name on it always faces the visitor.
    glass.group.rotation.y = 0.16 * Math.sin(time * 0.45) + 0.7 * (1 - glide(within(q, [0.08, 0.5]))) + pointer.easedX * 0.12;
    cream.lerp(wantedCream, Math.min(1, dt * 4));
    glass.paint({ cream, solid: chocolate });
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

    // One lens throughout. It moves from place to place on the page, and rises
    // to look down into the chocolate.
    const toGlass = glide(within(q, [0, 0.2]));
    const served = glide(within(q, [0.85, 0.99]));
    Object.assign(frame, spots.hero);
    move(spots.turn, glide(turning));
    move(spots.dip, dipping);
    move(spots.happy, lifted);
    move(spots.glass, toGlass);
    move(spots.served, served);
    let rise = lerp(RISE.hero, RISE.turn, glide(turning));
    rise = lerp(rise, RISE.dip, dipping);
    rise = lerp(rise, RISE.happy, lifted);
    rise = degToRad(lerp(rise, RISE.glass, toGlass));
    let look = lerp(y + 0.02, 0.3, dipping);
    look = lerp(look, y - 0.35, lifted);
    look = lerp(look, 1.72, toGlass);
    focus.set(0, look, 0);
    camera.position.set(0, look + LENS.away * Math.sin(rise), LENS.away * Math.cos(rise));
    camera.lookAt(focus);
    const wide = (frame.h * 8) / 9;
    camera.aspect = 8 / 9;
    camera.setViewOffset(wide, frame.h, wide / 2 - frame.x, frame.h / 2 - frame.y, width, height);
  };

  // The glass arrives as the pool leaves, so the pool never mirrors it.
  const reflect = () => {
    const parts = [glass.group, ...glass.extras];
    const seen = parts.map((item) => item.visible);
    for (const item of parts) item.visible = false;
    mirror.render(renderer, scene, camera.position, fruit.position, pool);
    parts.forEach((item, i) => {
      item.visible = seen[i];
    });
  };

  const draw = (dt: number) => {
    pose(dt);
    if (pool.visible) reflect();
    renderer.render(scene, camera);
  };

  let prepared = false;
  let visible = false;
  const resize = () => {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    if (!w || !h) return;
    width = w;
    height = h;
    spots = options.spots();
    renderer.setPixelRatio(sharpness);
    renderer.setSize(width, height, false);
    if (prepared) draw(0);
  };

  // If a device cannot keep up, lower the sharpness before the smoothness.
  let slow = 0;
  let counted = 0;
  const watchSpeed = (seconds: number) => {
    if (seconds > 0.1) return;
    if (seconds > 1 / 42) slow++;
    if (++counted < 60) return;
    if (slow > 36 && sharpness > 1) {
      sharpness = Math.max(1, sharpness * 0.8);
      resize();
    }
    counted = slow = 0;
  };

  let request = 0;
  let last = 0;
  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const seconds = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const dt = Math.min(0.05, seconds);
    time += dt;
    story += (target - story) * (1 - Math.exp(-seconds * 11));
    draw(dt);
    watchSpeed(seconds);
  };
  const run = () => {
    cancelAnimationFrame(request);
    last = 0;
    if (visible && prepared) request = requestAnimationFrame(tick);
  };

  const lost = (event: Event) => {
    event.preventDefault();
    prepared = false;
    cancelAnimationFrame(request);
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  // Graphics drivers build a material the first time it is seen, which would
  // jolt the scroll. So everything is built now, and drawn once unseen: piece
  // by piece, so that a slow phone can still answer a tap in between.
  const pieces = scene.children.flatMap((item) => (item === glass.group || item === fruit ? item.children : [item]));
  const showOnly = (piece?: Object3D) => {
    glass.group.visible = fruit.visible = true;
    for (const item of pieces) {
      item.visible = !piece || item === piece;
      if (item.visible) item.traverse((inside) => (inside.visible = true));
    }
  };
  resize();
  pose(0);
  showOnly();
  await pause();
  renderer.setRenderTarget(mirror.target);
  for (const piece of [...fruit.children, strand]) {
    renderer.compile(piece, camera, scene);
    await pause();
    renderer.setRenderTarget(mirror.target);
  }
  renderer.setRenderTarget(null);
  progress(0.85);
  for (const piece of pieces) {
    renderer.compile(piece, camera, scene);
    await pause();
  }
  await renderer.compileAsync(scene, camera);
  progress(0.92);
  const goal = story;
  story = GLASS[0] + 1.55;
  pose(0);
  showOnly();
  // Again as they look in the glass, where some pieces need another version.
  await renderer.compileAsync(scene, camera);
  for (const piece of pieces) {
    await pause();
    showOnly(piece);
    renderer.render(scene, camera);
  }
  await pause();
  showOnly();
  reflect();
  await pause();
  story = goal;
  prepared = true;
  draw(0);
  progress(1);

  return {
    setStory(at) {
      target = at;
    },
    setChocolate(value) {
      wanted.copy(CHOCOLATE[value]);
      wantedCream.copy(CREAM[value]);
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setVisible(value) {
      if (visible === value) return;
      visible = value;
      run();
    },
    measure: resize,
    dispose() {
      cancelAnimationFrame(request);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      wrap.dispose();
      label.map.dispose();
      picture.close();
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        (object.material as Material).dispose();
      });
      glass.dispose();
      light.dispose();
      mirror.target.dispose();
      renderer.dispose();
    },
  };
}
