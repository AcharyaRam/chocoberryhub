import {
  BufferAttribute,
  BufferGeometry,
  HalfFloatType,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Plane,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  type Scene,
  type WebGLRenderer,
} from "three";

/** The surface is a round net: fine where the fruit goes in, coarse far away. */
function net(rings: number, sides: number) {
  const at = new Float32Array((rings + 1) * sides * 3);
  const faces: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const r = 40 * (i / rings) ** 3.2;
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      at.set([r * Math.cos(a), 0, r * Math.sin(a)], (i * sides + k) * 3);
      if (i === rings) continue;
      const [p, q] = [i * sides + k, i * sides + ((k + 1) % sides)];
      faces.push(p, q, p + sides, q, q + sides, p + sides);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(at, 3));
  geometry.setIndex(faces);
  return geometry;
}

/** Thick chocolate: it gives way under the fruit, and closes behind it in slow round rings. */
const HEIGHT = /* glsl */ `
  uniform float uTime, uContact, uRings, uGive;
  float height(vec2 q) {
    float away = max(length(q) - uContact, 0.0);
    float rings = 0.034 * uRings * sin(away * 5.0 - uTime * 3.4) * exp(-away * 0.75) * smoothstep(0.0, 0.35, away);
    float cling = 0.05 * step(0.01, uContact) * exp(-away * 9.0);
    return rings + cling - 0.09 * uGive * exp(-away * 2.4);
  }`;

/**
 * Melted chocolate, seen from a little above. Where it lies flat it has exactly
 * the colour of the page's own chocolate, so the two are one. Only slopes catch
 * the light, and only close by does it mirror the fruit.
 */
export function createSea(size: number) {
  const mirror = new WebGLRenderTarget(size, size, {
    type: HalfFloatType,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    samples: 2,
  });
  const matrix = new Matrix4();
  const uniforms = {
    uTime: { value: 0 },
    /** Half the width of the fruit where it goes in. 0 when it is clear of the chocolate, or gone. */
    uContact: { value: 0 },
    /** How much the chocolate is stirred, and how far it is pushed down (or pulled up). */
    uRings: { value: 0 },
    uGive: { value: 0 },
    /** How much there is to see besides the plain colour. */
    uGloss: { value: 0 },
    /** The far edge of it on the screen, in pixels of the picture from below. */
    uEdge: { value: 0 },
    uMirror: { value: mirror.texture },
    uMirrorMatrix: { value: matrix },
  };
  const material = new ShaderMaterial({
    uniforms,
    toneMapped: false,
    vertexShader: /* glsl */ `
      ${HEIGHT}
      varying vec3 vWorld;
      void main() {
        vec3 at = position;
        at.y += height(position.xz);
        vWorld = (modelMatrix * vec4(at, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${HEIGHT}
      uniform float uGloss, uEdge;
      uniform sampler2D uMirror;
      uniform mat4 uMirrorMatrix;
      varying vec3 vWorld;
      // A soft lamp behind and above, as a photographer would light it.
      float lamp(vec3 way) {
        float tall = smoothstep(0.12, 0.62, way.y);
        return 0.55 * tall + 0.75 * tall * smoothstep(0.42, 0.08, abs(way.x + 0.16));
      }
      void main() {
        if (gl_FragCoord.y > uEdge) discard;
        vec2 q = vWorld.xz;
        float r = length(q);
        float away = max(r - uContact, 0.0);
        const float e = 0.015;
        float here = height(q);
        vec3 slope = normalize(vec3(here - height(q + vec2(e, 0.0)), e, here - height(q + vec2(0.0, e))));
        vec3 eye = normalize(cameraPosition - vWorld);
        vec3 flatly = reflect(-eye, vec3(0.0, 1.0, 0.0));
        float shine = lamp(reflect(-eye, slope)) - lamp(flatly);
        vec3 plain = vec3(78.0, 26.0, 6.0) / 255.0;
        vec3 colour = plain + shine * vec3(0.62, 0.40, 0.27);
        // A broad soft glow, so that it reads as a surface and not as paper.
        colour += vec3(0.115, 0.052, 0.026) * exp(-r * r * 0.16);
        // Less light gets in right beside the fruit.
        colour *= 1.0 - 0.5 * step(0.01, uContact) * exp(-away * 5.5);
        vec4 look = uMirrorMatrix * vec4(vWorld.x, vWorld.y - here, vWorld.z, 1.0);
        vec2 uv = look.xy / look.w + slope.xz * vec2(0.42, -0.42);
        vec4 fruit = texture2D(uMirror, clamp(uv, 0.0, 1.0), 1.2 + away * 1.6);
        fruit.rgb = pow(fruit.rgb / (1.0 + 0.25 * fruit.rgb), vec3(0.4545));
        colour = mix(colour, fruit.rgb * vec3(0.85, 0.62, 0.52), fruit.a * 0.5 * exp(-away * 0.8));
        gl_FragColor = vec4(mix(plain, max(colour, plain * 0.55), uGloss), 1.0);
      }`,
  });
  const mesh = new Mesh(net(64, 96), material);
  mesh.frustumCulled = false;

  const camera = new PerspectiveCamera(15, 1, 1, 60);
  const toPicture = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const surface = new Plane();
  const clip = new Vector4();
  const corner = new Vector4();
  const up = new Vector3(0, 1, 0);
  const point = new Vector3();

  return {
    mesh,
    uniforms,
    mirror,
    /** Takes the fruit's picture from below the surface, which is what a reflection is. */
    reflect(renderer: WebGLRenderer, scene: Scene, eye: Vector3, fruit: Vector3) {
      const level = mesh.position.y;
      camera.position.set(eye.x, 2 * level - eye.y, eye.z);
      camera.lookAt(fruit.x, Math.max(level + 0.5, fruit.y), fruit.z);
      camera.updateMatrixWorld();
      camera.updateProjectionMatrix();
      matrix.copy(toPicture).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse);

      // Cut off everything below the surface (Lengyel's oblique near plane).
      surface.setFromNormalAndCoplanarPoint(up, point.set(0, level - 0.02, 0));
      surface.applyMatrix4(camera.matrixWorldInverse);
      const p = camera.projectionMatrix.elements;
      clip.set(surface.normal.x, surface.normal.y, surface.normal.z, surface.constant);
      corner.set((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
      clip.multiplyScalar(2 / clip.dot(corner));
      p[2] = clip.x;
      p[6] = clip.y;
      p[10] = clip.z + 1;
      p[14] = clip.w;

      const seen = mesh.visible;
      mesh.visible = false;
      renderer.setRenderTarget(mirror);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      mesh.visible = seen;
    },
    dispose() {
      mirror.dispose();
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
