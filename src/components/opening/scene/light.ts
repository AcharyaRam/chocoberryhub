import {
  BackSide,
  DoubleSide,
  HalfFloatType,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderChunk,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";
import { lamps, room } from "../fruit/light";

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

export function loadFilm() {
  ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    FILM,
  );
}

/** The same lamps the photographs were lit with. */
export async function lightRoom(renderer: WebGLRenderer) {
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
