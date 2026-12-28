import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomToneMapping,
  DoubleSide,
  Group,
  HalfFloatType,
  ImageBitmapLoader,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderChunk,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type Material,
} from "three";
import { lamps, room } from "@/components/opening/fruit/light";
import type { Shape } from "@/components/opening/fruit/shape";

/** How the strawberry hangs in the photograph. The live one starts here. */
export const POSE = { tilt: 0.16, spin: 0.5, lean: -0.16 };
/** The photograph's camera, so both pictures line up. */
const CAMERA = { height: 0.9, away: 16, look: 0.02, fov: 11.6 };

// The studio's own film: reds stay red instead of turning orange when bright.
const FILM = /* glsl */ `vec3 CustomToneMapping( vec3 color ) {
  float x = min( color.r, min( color.g, color.b ) );
  color -= ( x < 0.08 ? x - 6.25 * x * x : 0.04 ) * 0.45;
  float peak = max( color.r, max( color.g, color.b ) );
  if ( peak < 0.76 ) return color;
  float d = 0.24;
  float held = 1.0 - d * d / ( peak + d - 0.76 );
  color *= held / peak;
  return mix( color, vec3( held ), 1.0 - 1.0 / ( 0.15 * ( peak - held ) + 1.0 ) );
}`;

function toGeometry(shape: Shape) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(shape.p, 3));
  geometry.setAttribute("normal", new BufferAttribute(shape.smooth ?? shape.n, 3));
  if (shape.smooth) geometry.setAttribute("detail", new BufferAttribute(shape.n, 3));
  if (shape.uv) geometry.setAttribute("uv", new BufferAttribute(shape.uv, 2));
  if (shape.c) {
    // Written as screen colours, needed as light.
    const light = new Color();
    const c = shape.c.slice();
    for (let i = 0; i < c.length; i += 3) {
      light.setRGB(c[i], c[i + 1], c[i + 2], SRGBColorSpace).toArray(c, i);
    }
    geometry.setAttribute("color", new BufferAttribute(c, 3));
  }
  geometry.setIndex(new BufferAttribute(shape.t, 1));
  return geometry;
}

/** The same lamps the photographs were lit with. */
async function lightRoom(renderer: WebGLRenderer) {
  const scene = new Scene();
  const vertexShader = `varying vec3 at; varying vec2 on;
    void main() { at = position; on = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  scene.add(
    new Mesh(
      new SphereGeometry(30, 48, 32),
      new ShaderMaterial({
        side: BackSide,
        uniforms: {
          top: { value: new Vector3(...room.top) },
          wall: { value: new Vector3(...room.side) },
          low: { value: new Vector3(...room.floor) },
        },
        vertexShader,
        fragmentShader: `uniform vec3 top, wall, low; varying vec3 at;
          void main() {
            float h = normalize(at).y;
            vec3 c = mix(wall, top, smoothstep(-0.05, 0.95, h));
            gl_FragColor = vec4(mix(low, c, smoothstep(-0.55, 0.12, h)), 1.0);
          }`,
      }),
    ),
  );
  for (const { dir, a, b, power, colour } of lamps) {
    const mesh = new Mesh(
      new PlaneGeometry(a * 20, b * 20),
      new ShaderMaterial({
        transparent: true,
        side: DoubleSide,
        uniforms: { glow: { value: new Vector3(...colour).multiplyScalar(power) } },
        vertexShader,
        fragmentShader: `uniform vec3 glow; varying vec2 on;
          void main() {
            vec2 soft = smoothstep(vec2(1.0), vec2(0.65), abs(on));
            gl_FragColor = vec4(glow, soft.x * soft.y);
          }`,
      }),
    );
    mesh.position.set(...dir).normalize().multiplyScalar(10);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  }
  // Prepared in the background first, for the kind of surface it will be drawn on.
  const rehearsal = new WebGLRenderTarget(4, 4, { type: HalfFloatType });
  renderer.setRenderTarget(rehearsal);
  await renderer.compileAsync(scene, new PerspectiveCamera());
  renderer.setRenderTarget(null);
  rehearsal.dispose();

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(scene, 0, 0.1, 100);
  generator.dispose();
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    object.material.dispose();
  });
  return target;
}

const SPECKLE = /* glsl */ `
float hash31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float speckle(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x), mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x), mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

/**
 * Wears the flattened photograph. Light spreads out inside a strawberry, so its
 * colour is lit as if there were no dimples (the photograph already has their
 * soft shadows). The wet shine on top follows every dimple.
 */
function skinMaterial() {
  const material = new MeshPhysicalMaterial({ roughness: 1, specularIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.21 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 detail;\nvarying vec3 vAt;\nvarying vec3 vDetail;\nvarying mat3 vTurn;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position; vTurn = normalMatrix; vDetail = normalMatrix * detail;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vAt;\nvarying vec3 vDetail;\nvarying mat3 vTurn;\n${SPECKLE}`)
      .replace(
        "#include <clearcoat_normal_fragment_begin>",
        `vec3 q = vAt * 19.0;
        float here = speckle(q);
        vec3 slope = vec3(speckle(q + vec3(0.3, 0, 0)), speckle(q + vec3(0, 0.3, 0)), speckle(q + vec3(0, 0, 0.3))) - here;
        vec3 clearcoatNormal = normalize(normalize(vDetail) - 0.06 * (vTurn * slope));`,
      )
      .replace(
        "#include <lights_physical_fragment>",
        `#include <lights_physical_fragment>
        material.clearcoatRoughness = clamp(0.21 * (0.62 + 0.8 * speckle(vAt * 3.7)), 0.06, 1.0);`,
      );
  };
  return material;
}

export type Stage = {
  setPointer: (x: number, y: number) => void;
  /** 0 while the hero is in view, 1 once the fruit has gone under. */
  setFall: (amount: number) => void;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
};

/** Lets the page answer a tap or draw a frame between two heavy steps. */
const pause = () => new Promise<void>((done) => setTimeout(done, 0));

function grow(small: boolean) {
  return new Promise<Shape[]>((done, failed) => {
    const worker = new Worker(new URL("./shape.worker.ts", import.meta.url), { type: "module" });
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

export async function createStage(canvas: HTMLCanvasElement, wrap: string, onLost: () => void): Promise<Stage> {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  if (!context) throw new Error("No 3D here");
  const [[skinShape, seedShape, leafShape, stemShape], picture] = await Promise.all([grow(small), unwrap(wrap)]);
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    FILM,
  );
  renderer.toneMapping = CustomToneMapping;
  let sharpness = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new Scene();
  await pause();
  const light = await lightRoom(renderer);
  await pause();
  scene.environment = light.texture;
  const camera = new PerspectiveCamera(CAMERA.fov, 8 / 9, 1, 40);
  camera.position.set(0, CAMERA.height, CAMERA.away);
  camera.lookAt(0, CAMERA.look, 0);

  const fruit = new Group();
  const skin = new Mesh(toGeometry(skinShape), skinMaterial());
  const seeds = new Mesh(
    toGeometry(seedShape),
    new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, ior: 1.52 }),
  );
  const leafLook = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, side: DoubleSide, ior: 1.5 });
  // Light shines through a leaf, so its shaded side is never dark.
  leafLook.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.05, 0.09, 0.02);",
    );
  };
  const leaves = new Mesh(toGeometry(leafShape), leafLook);
  const stem = new Mesh(toGeometry(stemShape), new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5 }));
  fruit.add(skin, seeds, leaves, stem);
  scene.add(fruit);

  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  let fall = 0;
  let easedFall = 0;
  let time = 0;
  let prepared = false;
  let visible = false;

  const draw = (dt: number) => {
    time += dt;
    pointer.easedX += (pointer.x - pointer.easedX) * Math.min(1, dt * 3.5);
    pointer.easedY += (pointer.y - pointer.easedY) * Math.min(1, dt * 3.5);
    easedFall += (fall - easedFall) * Math.min(1, dt * 9);
    // Starts exactly where the photograph is, then begins to turn.
    const drift = time * 0.22 * Math.min(1, time / 3);
    fruit.rotation.set(
      POSE.tilt + pointer.easedY * 0.16 + 0.03 * Math.sin(time * 0.9) * Math.min(1, time),
      POSE.spin + drift + pointer.easedX * 0.55 + easedFall * 2.4,
      POSE.lean - pointer.easedX * 0.05 + easedFall * 0.34,
      "ZXY",
    );
    renderer.render(scene, camera);
  };

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    const [width, height] = [canvas.offsetWidth || box.width, canvas.offsetHeight || box.height];
    if (!width || !height) return;
    renderer.setPixelRatio(sharpness);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (prepared) draw(0);
  };

  // On a device that cannot keep up, lower the sharpness before the smoothness.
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

  let frame = 0;
  let last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const seconds = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    draw(Math.min(0.05, seconds));
    watchSpeed(seconds);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && prepared) frame = requestAnimationFrame(tick);
  };

  const lost = (event: Event) => {
    event.preventDefault();
    prepared = false;
    cancelAnimationFrame(frame);
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const texture = new Texture(picture);
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  skin.material.map = texture;
  renderer.initTexture(texture);
  resize();
  await renderer.compileAsync(scene, camera);
  await pause();
  prepared = true;
  draw(0);

  return {
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setFall(amount) {
      fall = amount;
    },
    setVisible(value) {
      if (visible === value) return;
      visible = value;
      run();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      texture.dispose();
      picture.close();
      for (const mesh of [skin, seeds, leaves, stem]) {
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
      }
      light.dispose();
      renderer.dispose();
    },
  };
}
