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
import { coatMaterial, type Uniforms } from "../scene/chocolate";
import { COAT_EDGE, NOISE } from "../scene/glsl";
import type { Shape } from "./shape";

/** How the strawberry hangs in the photograph. The live one starts here. */
export const POSE = { tilt: 0.16, spin: 0.5, lean: -0.16 };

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
 * soft shadows). The wet shine on top follows every dimple. Just above the
 * chocolate the skin darkens, because the coat is thick enough to shade it.
 */
function skinMaterial(uniforms: Uniforms) {
  const material = new MeshPhysicalMaterial({ roughness: 1, specularIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.21 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLine = uniforms.uLine;
    shader.uniforms.uRagged = uniforms.uRagged;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 detail;\nvarying vec3 vAt;\nvarying vec3 vDetail;\nvarying mat3 vTurn;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position; vTurn = normalMatrix; vDetail = normalMatrix * detail;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vAt;\nvarying vec3 vDetail;\nvarying mat3 vTurn;\n${NOISE}\n${COAT_EDGE}`)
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
      )
      .replace(
        "#include <opaque_fragment>",
        `{
          float above = max(vAt.y - coatEdge(vAt), 0.0);
          float covered = smoothstep(-2.0, -1.2, uLine);
          outgoingLight *= 1.0 - covered * (0.5 * exp(-above * 22.0) + 0.22 * exp(-above * 5.0));
        }
        #include <opaque_fragment>`,
      );
  };
  return material;
}

/** The whole strawberry and the coat it will wear, as one thing to move. */
export function createFruit([skinShape, seedShape, leafShape, stemShape, coatShape]: Shape[], wrap: Texture, uniforms: Uniforms) {
  const group = new Group();
  const skinLook = skinMaterial(uniforms);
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
  const coat = new Mesh(toGeometry(coatShape), coatMaterial(uniforms));
  for (const mesh of [skin, seeds, leaves, stem, coat]) mesh.frustumCulled = false;
  group.add(skin, seeds, leaves, stem, coat);
  return { group, coat };
}
