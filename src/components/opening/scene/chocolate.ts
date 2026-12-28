import { Color, Matrix4, MeshPhysicalMaterial, Vector2, type IUniform, type Texture } from "three";
import { COAT_EDGE, NOISE } from "./glsl";

/** Values shared by the fruit, its coat and the pool. Updated every frame. */
export function createUniforms() {
  return {
    /** Highest point the chocolate has reached, in the fruit's own space. */
    uLine: { value: -9 },
    /** 0 while the edge is still level with the pool, 1 once it has run. */
    uRagged: { value: 0 },
    /** Moves the thick streaks down the coat. */
    uFlow: { value: 0 },
    uTime: { value: 0 },
    /** Radius of the fruit where it meets the pool, 0 when it is clear of it. */
    uContact: { value: 0 },
    /** How far the chocolate climbs the fruit where they touch. */
    uMeniscus: { value: 0 },
    /** Strength of the rings while the fruit moves through the surface. */
    uRings: { value: 0 },
    /** How far the pool has spread. */
    uReach: { value: 0 },
    /** Seconds since a drop landed, and where. */
    uDropAge: { value: 99 },
    uDropAt: { value: new Vector2() },
    /** Mirror image of the fruit, and how to look it up from a point on the pool. */
    uMirror: { value: null as Texture | null },
    uMirrorMatrix: { value: new Matrix4() },
    uChocolate: { value: new Color() },
  } satisfies Record<string, IUniform>;
}

export type Uniforms = ReturnType<typeof createUniforms>;

/** Melted chocolate: a dark body under a clear wet surface. */
const look = { roughness: 0.42, specularIntensity: 0.5, clearcoat: 1, clearcoatRoughness: 0.1, ior: 1.5 };

/**
 * The bright studio would lay a grey haze over anything this dark. Only real
 * highlights are kept, so the chocolate stays deep between them.
 */
const DEEPEN = /* glsl */ `{
  vec3 sheen = max(outgoingLight - totalDiffuse, vec3(0.0));
  float bright = dot(sheen, vec3(0.3, 0.55, 0.15));
  outgoingLight = totalDiffuse * 1.12 + sheen * mix(vec3(1.0, 0.8, 0.7), vec3(1.0), smoothstep(0.1, 0.6, bright)) * smoothstep(0.025, 0.24, bright);
}
#include <opaque_fragment>`;

/** Gives any chocolate the same depth, for the pieces in the glass. */
export function deepen(material: MeshPhysicalMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", DEEPEN);
  };
}

/** Chocolate on the fruit. A shader gives it thickness, a round lip and runs. */
export function coatMaterial(uniforms: Uniforms) {
  const material = new MeshPhysicalMaterial(look);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLine = uniforms.uLine;
    shader.uniforms.uRagged = uniforms.uRagged;
    shader.uniforms.uFlow = uniforms.uFlow;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uFlow;
        ${NOISE}
        ${COAT_EDGE}
        float coatDepth(vec3 p) {
          float inside = coatEdge(p) - p.y;
          float t = clamp(inside / 0.055, 0.0, 1.0);
          float lip = sqrt(1.0 - (1.0 - t) * (1.0 - t));
          float bead = 0.45 * exp(-pow((inside - 0.09) / 0.06, 2.0));
          float around = length(p.xz);
          vec2 side = p.xz / max(around, 0.001);
          float runs = speckle(vec3(side * 2.6, p.y * 0.8 + uFlow)) - 0.5;
          runs += 0.5 * (speckle(vec3(side * 5.5 + 7.0, p.y * 1.1 + uFlow * 1.4)) - 0.5);
          runs *= uRagged * smoothstep(0.05, 0.4, around);
          return mix(-0.085, 0.022 * (1.0 + bead + runs * 1.3), lip);
        }`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 side1 = normalize(cross(normal, abs(normal.y) > 0.9 ? vec3(1, 0, 0) : vec3(0, 1, 0)));
        vec3 side2 = cross(normal, side1);
        const float reach = 0.014;
        float slope1 = (coatDepth(position + side1 * reach) - coatDepth(position - side1 * reach)) / (2.0 * reach);
        float slope2 = (coatDepth(position + side2 * reach) - coatDepth(position - side2 * reach)) / (2.0 * reach);
        vec3 objectNormal = normalize(normal - side1 * slope1 - side2 * slope2);`,
      )
      .replace("#include <begin_vertex>", "vec3 transformed = position + normal * coatDepth(position);");
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", DEEPEN);
  };
  return material;
}

/** Threads and falling drops. */
export function dripMaterial() {
  const material = new MeshPhysicalMaterial(look);
  deepen(material);
  return material;
}

/** The pool: slow swells, rings around the fruit, and the fruit's reflection. */
export function poolMaterial(uniforms: Uniforms) {
  const material = new MeshPhysicalMaterial({ ...look, clearcoatRoughness: 0.12, transparent: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const surface = `
      uniform float uTime, uContact, uMeniscus, uRings, uDropAge;
      uniform vec2 uDropAt;
      float poolHeight(vec2 q) {
        float r = length(q);
        float away = max(r - uContact, 0.0);
        float h = uMeniscus * exp(-away * 7.0);
        h += uRings * 0.055 * sin(away * 5.2 - uTime * 3.6) * exp(-away * 0.62) * smoothstep(0.0, 0.3, away);
        float front = length(q - uDropAt) - uDropAge * 1.1;
        h += 0.045 * cos(front * 8.0) * exp(-front * front * 5.0 - uDropAge * 1.3);
        // Thick chocolate moves in long, smooth swells and nothing finer.
        vec2 f = q + 0.9 * vec2(sin(q.y * 0.42 + uTime * 0.11), sin(q.x * 0.36 - uTime * 0.09));
        h += 0.10 * sin(f.x * 0.55 + f.y * 0.75 + uTime * 0.16) + 0.07 * sin(f.x * 0.9 - f.y * 0.5 - uTime * 0.12);
        return h;
      }`;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWorld;\n${surface}`)
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = position;
        transformed.y += poolHeight(position.xz);
        vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vWorld;
        ${surface}
        uniform sampler2D uMirror;
        uniform mat4 uMirrorMatrix;
        uniform float uReach;
        float poolEdge;
        float poolInside;
        vec3 poolNormal;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `{
          vec2 q = vWorld.xz;
          // Coarser with distance, so far swells blur instead of sparkling.
          float e = 0.02 + 0.01 * max(length(q) - 4.0, 0.0);
          float here = poolHeight(q);
          poolNormal = normalize(vec3(here - poolHeight(q + vec2(e, 0.0)), e, here - poolHeight(q + vec2(0.0, e))));
          // A wandering edge with a thick rounded lip.
          float middle = max(length(q), 0.001);
          float angle = atan(q.y, q.x);
          float wander = 0.09 * sin(angle * 3.0 + 1.0) + 0.045 * sin(angle * 5.0 - uTime * 0.3);
          float inside = uReach * (1.0 + wander) - middle;
          poolInside = inside;
          poolEdge = smoothstep(0.0, max(fwidth(inside) * 1.5, 0.001), inside);
          if (poolEdge <= 0.0) discard;
          vec2 outward = q / middle;
          poolNormal = normalize(poolNormal + vec3(outward.x, 0.0, outward.y) * 1.6 * exp(-inside / 0.11));
          normal = normalize((viewMatrix * vec4(poolNormal, 0.0)).xyz);
        }`,
      )
      .replace("#include <clearcoat_normal_fragment_begin>", "vec3 clearcoatNormal = normal;")
      .replace(
        "#include <opaque_fragment>",
        `{
          // Lit by hand. A true mirror of the bright studio turns chocolate the
          // colour of clay, so it keeps its own deep colour everywhere, and only
          // the slopes that face a lamp catch a long soft light.
          float away = max(length(vWorld.xz) - uContact, 0.0);
          vec3 eye = normalize(cameraPosition - vWorld);
          vec3 bounce = reflect(-eye, poolNormal);
          float pale = smoothstep(0.3, 0.7, diffuse.r);
          float slope = dot(poolNormal, normalize(vec3(-0.35, 1.0, 0.25)));
          vec3 body = diffuse * mix(0.62 + 0.75 * smoothstep(0.86, 1.0, slope), 0.98 + 0.14 * smoothstep(0.86, 1.0, slope), pale);
          // Two lamps: a tall soft window and a thin strip beside it.
          float side = bounce.x + 0.3 * bounce.y;
          float tall = smoothstep(0.52, 0.7, bounce.y);
          float window = smoothstep(0.06, 0.13, side) * smoothstep(0.30, 0.2, side) * tall;
          float strip = smoothstep(0.09, 0.0, abs(side + 0.3)) * smoothstep(0.46, 0.62, bounce.y);
          float edge = 0.55 * exp(-pow((poolInside - 0.07) / 0.05, 2.0)) * (0.55 + 0.45 * sin(atan(vWorld.z, vWorld.x) * 4.0 + 1.0));
          float facing = saturate(dot(eye, poolNormal));
          float gloss = 0.09 + 0.5 * pow(1.0 - facing, 4.0);
          vec3 warm = mix(vec3(0.62, 0.36, 0.25), vec3(1.0, 0.95, 0.86), pale);
          outgoingLight = body + warm * (window * 0.30 + strip * 0.16 + edge * 0.3) * mix(1.0, 0.35, pale);
          // A little of the pink room, in the far shallow views only.
          outgoingLight += diffuse * vec3(0.55, 0.3, 0.3) * pow(1.0 - facing, 3.0);
          // The fruit keeps light from the chocolate right beside it.
          outgoingLight *= 1.0 - 0.5 * step(0.01, uContact) * exp(-away * 2.6);
          vec4 at = uMirrorMatrix * vec4(vWorld.x, 0.0, vWorld.z, 1.0);
          vec2 uv = at.xy / at.w + poolNormal.xz * vec2(0.5, -0.3);
          float seen = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
          vec4 mirror = texture2D(uMirror, clamp(uv, 0.0, 1.0), 1.0) * seen;
          outgoingLight = outgoingLight * (1.0 - mirror.a * gloss) + mirror.rgb * gloss * (0.55 + diffuse);
          diffuseColor.a = poolEdge;
        }
        #include <opaque_fragment>`,
      );
  };
  return material;
}
