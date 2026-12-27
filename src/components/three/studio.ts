import {
  BackSide,
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  type WebGLRenderer,
} from "three";

/**
 * A photo studio built from a few glowing panels. Glossy things look real
 * because of what they reflect, and this replaces the 1.5 MB lighting photo
 * that sites like this usually download.
 */
export function buildStudio(renderer: WebGLRenderer) {
  const scene = new Scene();

  const room = new Mesh(
    new SphereGeometry(30, 48, 32),
    new ShaderMaterial({
      side: BackSide,
      uniforms: {
        top: { value: new Color("#ffe9ea") },
        wall: { value: new Color("#f9b3bf") },
        floor: { value: new Color("#8a4a30") },
      },
      vertexShader: `varying vec3 dir;
        void main() { dir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 top, wall, floor; varying vec3 dir;
        void main() {
          float h = normalize(dir).y;
          vec3 c = mix(wall * 0.62, top * 0.95, smoothstep(0.0, 0.9, h));
          c = mix(floor * 0.8, c, smoothstep(-0.16, 0.05, h));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  scene.add(room);

  const panel = (
    width: number,
    height: number,
    [x, y, z]: [number, number, number],
    strength: number,
    tint = "#ffffff",
  ) => {
    const mesh = new Mesh(
      new PlaneGeometry(width, height),
      new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(strength) }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0.5, 0);
    scene.add(mesh);
  };
  panel(5.5, 7.5, [-8, 6.5, 6.5], 9, "#fff6ee"); // Main window, front left
  panel(1.3, 9, [9, 3.5, 3], 9, "#fff1ea"); // Tall strip, right
  panel(7, 4, [0, 12, -1], 5); // Overhead
  panel(2.2, 7, [-8, 4, -8], 9, "#ffe3e6"); // Edge light, back left
  panel(2.2, 7, [8, 4.5, -8], 9, "#ffe3e6"); // Edge light, back right

  // A broad low glow behind the fruit, for the pool to reflect.
  panel(30, 3.4, [-3, 4.6, -14], 3, "#fff1ea");

  // Low lights, below the pool's horizon, so only the fruit catches them. They
  // draw the long bright lines that make chocolate look wet.
  panel(2, 10, [-9, -4.5, 3.4], 7, "#fff0e6");
  panel(1.1, 9, [9.5, -4, 1.2], 6, "#ffe6e0");

  const generator = new PMREMGenerator(renderer);
  const target = generator.fromScene(scene, 0.012, 0.1, 100);
  generator.dispose();
  scene.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      object.material.dispose();
    }
  });
  return target;
}
