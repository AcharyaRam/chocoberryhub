import {
  Color,
  CustomToneMapping,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
  type Material,
  type Object3D,
} from "three";
import { createGlass, fall, TOPPING } from "@/components/three/glass";
import { createFruit, POSE } from "../fruit/fruit";
import type { Parts } from "../early";
import type { Painter } from "../landing";
import { FILLED, filledAt, FLOOD, LEAVE, part, SINK, SPIN, STEPS, TURN } from "../timeline";
import { deepen } from "./chocolate";
import { createLabel } from "./label";
import { lightRoom, loadFilm } from "./light";
import { createSea } from "./sea";
import { widthAt } from "./shapes";

/** Milk, and the chocolate cream in the glass, which is lighter. */
const CHOCOLATE = new Color("#53210c");
const CREAM = new Color("#7e452a");

/** The photograph's lens. Everything is seen through it, so nothing jumps. */
const LENS = { fov: 11.6, away: 16.024 };
/** How far above level the camera looks from, in degrees. */
const ABOVE = { hero: 3.148, turn: 5, dip: 15, served: 7 };

/** Where the fruit hangs, and the middle of the dessert. */
const HIGH = 4.6;
const MIDDLE = 1.72;
/** How far down the strawberry goes into the chocolate, as a share of the screen. */
const DOWN = 0.34;
/** How far in front of the chocolate's far edge the strawberry goes in: when that edge appears, and later. */
const DEEP = [0.08, 0.27];
/** Above its middle, there is no more of the strawberry than this. */
const GONE = 2.2;

/** How much of the dessert's surroundings a square picture of it holds, so that it can turn over. */
const ROOM = 4;

/** A place on the page for the lens to fill: its middle and its height. */
export type Spot = { x: number; y: number; h: number };
export type SpotName = "hero" | "turn" | "dip" | "served";
export type Spots = Record<SpotName, Spot>;

const { lerp, degToRad } = MathUtils;
/** Slow at both ends. */
const glide = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export type OpeningScene = {
  /** Where the visitor has scrolled to, in screens. */
  setStory: (at: number) => void;
  setPointer: (x: number, y: number) => void;
  /** Stop drawing while off screen. */
  setVisible: (visible: boolean) => void;
  /** Look up the places on the page again, after a change of size. */
  measure: () => void;
  /**
   * The finished dessert by itself, turned and tipped over (in radians), on a
   * square canvas elsewhere on the page. Only while the opening is out of sight.
   */
  paint: Painter;
  dispose: () => void;
};

type Options = {
  story: number;
  /** Asked for before this code arrived. */
  parts: Parts;
  /** Where things are on the page right now, measured from the canvas. */
  spots: () => Spots;
  /** Something moved: how far the picture has scrolled. */
  onFrame: (story: number) => void;
  onLost: () => void;
  onProgress?: (amount: number) => void;
};

const UP = new Vector3(0, 1, 0);
const TOWARDS = new Vector3(0, 0, 1);

/** Lets the page answer a tap or draw a frame between two heavy steps. */
const pause = () => new Promise<void>((done) => setTimeout(done, 0));

/** Resolves once the first picture is ready to show. Rejects without 3D. */
export async function createScene(canvas: HTMLCanvasElement, options: Options): Promise<OpeningScene> {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!context) throw new Error("No 3D here");
  const progress = options.onProgress ?? (() => {});
  const [shapes, picture] = await Promise.all([options.parts.shapes, options.parts.skin]);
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

  const fruit = createFruit(shapes, wrap);
  await pause();
  const glass = createGlass(small, { cream: CREAM, solid: CHOCOLATE }, STEPS);
  // The glass was made for the first site's lights, so its parts are tuned here.
  glass.group.traverse((object) => {
    if (!(object instanceof Mesh) || !(object.material instanceof MeshPhysicalMaterial)) return;
    if (object.material.transparent) object.material.envMapIntensity = 0.62;
    else if (!object.material.vertexColors) deepen(object.material);
  });
  await pause();
  const label = createLabel();
  glass.group.add(label.mesh);
  const sea = createSea(small ? 256 : 512);
  scene.add(fruit, sea.mesh, glass.group, glass.shadow, glass.stream);
  progress(0.75);
  await pause();

  let target = options.story;
  let story = target;
  let time = 0;
  /** How fast the chocolate rises up the fruit, and how much that has stirred it. */
  let level = 0;
  let pace = 0;
  let stir = 0;
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  const spin = new Quaternion();
  const focus = new Vector3();
  let across = 0;
  let height = 0;
  let spots = options.spots();
  const frame: Spot = { x: 0, y: 0, h: 1 };
  const move = (to: Spot, t: number) => {
    frame.x = lerp(frame.x, to.x, t);
    frame.y = lerp(frame.y, to.y, t);
    // Sizes are blended by proportion, so a zoom feels even.
    frame.h *= (to.h / frame.h) ** t;
  };
  /** Points the lens, from so many degrees above, and fills the frame with what it sees. */
  const look = (at: number, above: number, [wide, high] = [across, height]) => {
    focus.set(0, at, 0);
    camera.position.set(0, at + LENS.away * Math.sin(degToRad(above)), LENS.away * Math.cos(degToRad(above)));
    camera.lookAt(focus);
    const w = (frame.h * 8) / 9;
    camera.aspect = 8 / 9;
    camera.setViewOffset(w, frame.h, w / 2 - frame.x, frame.h / 2 - frame.y, wide, high);
  };

  /** The first half: the strawberry, until the chocolate has covered it. */
  const poseBerry = (dt: number) => {
    const turning = glide(part(story, TURN));
    const sinking = glide(part(story, SINK));
    // Starts exactly where the photograph is, then begins to turn. It goes in upright.
    const drift = time * 0.2 * Math.min(1, time / 3);
    const straight = 1 - sinking;
    fruit.visible = true;
    fruit.scale.setScalar(1);
    fruit.position.set(0, HIGH, 0);
    fruit.rotation.set(
      (POSE.tilt + pointer.easedY * 0.14 + 0.03 * Math.sin(time * 0.9) * Math.min(1, time)) * straight,
      POSE.spin + drift + pointer.easedX * 0.5 + part(story, [TURN[0], SINK[1]]) * Math.PI * 2.4,
      (POSE.lean - pointer.easedX * 0.05) * straight,
      "ZXY",
    );
    // One lens throughout. It moves from place to place on the page.
    Object.assign(frame, spots.hero);
    move(spots.turn, turning);
    move(spots.dip, sinking);
    frame.y += sinking * DOWN * height;
    const above = lerp(lerp(ABOVE.hero, ABOVE.turn, turning), ABOVE.dip, glide(part(story, [FLOOD[0], SINK[1]])));
    look(HIGH + 0.02, above);

    // The far edge of the chocolate is a straight line that comes up the page, and
    // the page itself is chocolate below it. Nearer by, its surface is drawn here:
    // so high that it meets the strawberry a little below that line.
    const edge = height * (1 - part(story, FLOOD));
    const meets = edge + height * lerp(DEEP[0], DEEP[1], glide(part(story, [FLOOD[0], SINK[0] + 0.1])));
    const unit = frame.h / (2 * LENS.away * Math.tan(degToRad(LENS.fov / 2)));
    const down = (frame.y - meets) / unit;
    const tip = degToRad(above);
    const was = level;
    level = HIGH + 0.02 + (down * LENS.away) / (Math.cos(tip) * LENS.away + Math.sin(tip) * down);
    const contact = widthAt(level - HIGH);
    // Thick chocolate is stirred by the fruit going in, and calms down slowly.
    if (dt > 0) {
      const speed = contact > 0 ? MathUtils.clamp((level - was) / dt / 2.5, -1, 1) : 0;
      pace += (speed - pace) * (1 - Math.exp(-dt * 5));
      stir += (Math.abs(speed) - stir) * (1 - Math.exp(-dt * (Math.abs(speed) > stir ? 7 : 1.1)));
    }
    sea.mesh.position.y = level;
    sea.uniforms.uTime.value = time;
    sea.uniforms.uContact.value = contact;
    sea.uniforms.uRings.value = stir;
    sea.uniforms.uGive.value = pace;
    sea.uniforms.uEdge.value = (height - edge) * renderer.getPixelRatio() - 0.5;
    // On a tall screen it ends up as high as the lens. Before that it must be plain, and the fruit gone.
    const below = camera.position.y - level;
    sea.uniforms.uGloss.value =
      part(story, [FLOOD[0], FLOOD[0] + 0.25]) * (1 - glide(part(story, [SINK[1], FLOOD[1]]))) * part(below, [0.7, 1.9]);
    fruit.visible = level < HIGH + GONE;
    sea.mesh.visible = story > FLOOD[0] && below > 0.5;
    if (sea.mesh.visible && fruit.visible) sea.reflect(renderer, scene, camera.position, fruit.position);
  };

  /** Holds the dessert by its middle, turned round and tipped over. The strawberry stays on top. */
  const hold = (turn: number, lean: number, strawberry: number) => {
    const { group } = glass;
    group.quaternion.setFromAxisAngle(TOWARDS, lean).multiply(spin.setFromAxisAngle(UP, turn));
    group.position.set(0, -MIDDLE, 0).applyQuaternion(group.quaternion);
    group.position.y += MIDDLE;
    fruit.scale.setScalar(TOPPING.scale);
    fruit.position.set(0, TOPPING.y + strawberry, 0).applyQuaternion(group.quaternion).add(group.position);
    fruit.rotation.set(0.14, 1.2, 0.16, "ZXY");
    fruit.quaternion.premultiply(group.quaternion);
  };

  /** The second half: the same strawberry, on top of the glass. */
  const poseGlass = () => {
    const fill = filledAt(story);
    const landing = part(fill, STEPS.topping);
    glass.pose(fill, time);
    hold(
      part(story, SPIN) * Math.PI * 2 - 1.3 * (1 - glide(part(fill, [0, STEPS.topping[1]]))) + 0.1 * Math.sin(time * 0.45) + pointer.easedX * 0.16,
      0,
      fall(landing, 3.4),
    );
    fruit.visible = landing > 0;
    Object.assign(frame, spots.served);
    // It stands in the section below the chocolate, and comes up with it.
    frame.y += (1 - part(story, LEAVE)) * height;
    look(MIDDLE, ABOVE.served);
  };

  const draw = (dt: number) => {
    pointer.easedX += (pointer.x - pointer.easedX) * Math.min(1, dt * 3.5);
    pointer.easedY += (pointer.y - pointer.easedY) * Math.min(1, dt * 3.5);
    const berry = story < FLOOD[1];
    // Under nothing but chocolate there is nothing to draw.
    if (!berry && story < LEAVE[0]) return;
    glass.group.visible = glass.shadow.visible = !berry;
    if (berry) {
      glass.stream.visible = false;
      poseBerry(dt);
    } else {
      sea.mesh.visible = false;
      poseGlass();
    }
    renderer.render(scene, camera);
  };

  /** Everything on the page that follows the picture. */
  const tell = () => options.onFrame(story);

  let prepared = false;
  let visible = false;
  const resize = () => {
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    if (!w || !h) return;
    across = w;
    height = h;
    spots = options.spots();
    renderer.setPixelRatio(sharpness);
    renderer.setSize(across, height, false);
    if (!prepared) return;
    draw(0);
    tell();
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
    tell();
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
  poseBerry(0);
  showOnly();
  for (const piece of pieces) {
    renderer.compile(piece, camera, scene);
    await pause();
  }
  await renderer.compileAsync(scene, camera);
  // The reflection is a picture of its own, which needs materials of its own.
  renderer.setRenderTarget(sea.mirror);
  const twice = renderer.compileAsync(fruit, camera, scene);
  renderer.setRenderTarget(null);
  await twice;
  progress(0.92);
  const there = story;
  story = SPIN[0];
  poseGlass();
  for (const piece of pieces) {
    await pause();
    showOnly(piece);
    renderer.render(scene, camera);
    if (fruit.children.includes(piece)) sea.reflect(renderer, scene, camera.position, fruit.position);
  }
  await pause();
  showOnly();
  story = there;
  prepared = true;
  draw(0);
  tell();
  progress(1);

  const paint: Painter = (picture, turn, lean) => {
    const pen = picture.getContext("2d");
    if (!pen || !prepared || visible) return;
    // Drawn in the corner of this canvas, which nobody can see now, and copied from there.
    const side = Math.min(picture.width / sharpness, across, height);
    glass.pose(FILLED, time);
    hold(turn, lean, 0);
    fruit.visible = glass.group.visible = true;
    glass.shadow.visible = glass.stream.visible = sea.mesh.visible = false;
    frame.x = frame.y = side / 2;
    frame.h = (side * 2 * LENS.away * Math.tan(degToRad(LENS.fov / 2))) / ROOM;
    look(MIDDLE, ABOVE.served, [side, side]);
    renderer.setViewport(0, 0, side, side);
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, side, side);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, across, height);
    const pixels = Math.floor(side * sharpness);
    pen.clearRect(0, 0, picture.width, picture.height);
    pen.drawImage(canvas, 0, canvas.height - pixels, pixels, pixels, 0, 0, picture.width, picture.height);
  };

  return {
    setStory(at) {
      target = at;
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
    paint,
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
      sea.dispose();
      light.dispose();
      renderer.dispose();
    },
  };
}
