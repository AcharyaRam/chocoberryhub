import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SRGBColorSpace,
  type Texture,
} from "three";
import type { Shape } from "./shape";

/** How the strawberry hangs in the photograph. The live one starts here. */
export const POSE = { tilt: 0.16, spin: 0.5, lean: -0.16 };

const NOISE = /* glsl */ `
float hash31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float speckle(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x), mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x), mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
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
      .replace("#include <common>", `#include <common>\nvarying vec3 vAt;\nvarying vec3 vDetail;\nvarying mat3 vTurn;\n${NOISE}`)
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

/** The whole strawberry, as one thing to move. */
export function createFruit([skinShape, seedShape, leafShape, stemShape]: Shape[], wrap: Texture) {
  const group = new Group();
  const skinLook = skinMaterial();
  skinLook.map = wrap;
  const skin = new Mesh(toGeometry(skinShape), skinLook);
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
  for (const mesh of [skin, seeds, leaves, stem]) mesh.frustumCulled = false;
  group.add(skin, seeds, leaves, stem);
  return group;
}
