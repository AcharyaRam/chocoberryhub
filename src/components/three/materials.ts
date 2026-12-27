import {
  Color,
  DoubleSide,
  Matrix4,
  MeshPhysicalMaterial,
  Vector2,
  type IUniform,
  type Texture,
} from "three";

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
    uMeniscus: { value: 0 },
    /** Strength of the rings while the fruit moves through the surface. */
    uRings: { value: 0 },
    /** How far the pool spreads. It gathers itself in after the dip. */
    uReach: { value: 99 },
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

const NOISE = /* glsl */ `
float hash31(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float softNoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x),
        mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
        mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
`;

const COAT_EDGE = /* glsl */ `
uniform float uLine;
uniform float uRagged;
float coatEdge(vec3 p) {
  float f = atan(p.z, p.x);
  return uLine + uRagged * (0.06 * sin(f * 2.0 + 0.8) + 0.045 * sin(f * 3.0 - 1.1) + 0.022 * sin(f * 7.0 + 2.0));
}
`;

/** Red skin: glossy, slightly see-through at the edges, darker under the leaves. */
export function skinMaterial(uniforms: Uniforms) {
  const material = new MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.36,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.95,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLine = uniforms.uLine;
    shader.uniforms.uRagged = uniforms.uRagged;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vObj;\n${NOISE}\n${COAT_EDGE}`)
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor += 0.16 * (softNoise(vObj * 9.0) - 0.5) + 0.08 * (softNoise(vObj * 42.0) - 0.5);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          vec3 q = vObj * 34.0;
          float n0 = softNoise(q);
          vec3 bump = vec3(softNoise(q + vec3(0.35, 0, 0)), softNoise(q + vec3(0, 0.35, 0)), softNoise(q + vec3(0, 0, 0.35))) - n0;
          normal = normalize(normal - 0.10 * normalMatrixFrag(bump));
        }`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        {
          float rim = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
          totalEmissiveRadiance += diffuseColor.rgb * (0.10 + 0.55 * pow(rim, 2.2));
        }`,
      )
      .replace(
        "#include <opaque_fragment>",
        `{
          float above = max(vObj.y - coatEdge(vObj), 0.0);
          float covered = smoothstep(-2.0, -1.2, uLine);
          float shade = 1.0 - 0.55 * covered * exp(-above * 16.0);
          float leaves = smoothstep(0.15, 0.95, length(vObj.xz) + (0.9 - vObj.y) * 0.75);
          outgoingLight *= shade * mix(0.42, 1.0, leaves);
        }
        #include <opaque_fragment>`,
      )
      .replace(
        "void main() {",
        `uniform mat3 normalMatrix;
        vec3 normalMatrixFrag(vec3 v) { return normalMatrix * v; }
        void main() {`,
      );
  };
  return material;
}

export function seedMaterial() {
  return new MeshPhysicalMaterial({
    roughness: 0.42,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.8,
  });
}

export function leafMaterial() {
  const material = new MeshPhysicalMaterial({
    vertexColors: true,
    side: DoubleSide,
    roughness: 0.5,
    sheen: 0.5,
    sheenRoughness: 0.5,
    sheenColor: new Color("#b9d28a"),
    envMapIntensity: 0.9,
  });
  // Light passes through a leaf, so the shaded side is never dark.
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.34, 0.3, 0.1);",
    );
  };
  return material;
}

export function stemMaterial() {
  return new MeshPhysicalMaterial({ color: "#6f9a3a", roughness: 0.55, envMapIntensity: 0.7 });
}

const chocolateLook = {
  roughness: 0.3,
  clearcoat: 1,
  clearcoatRoughness: 0.07,
  envMapIntensity: 1,
};

/** Chocolate on the fruit. A shader gives it thickness, a round lip and runs. */
export function coatMaterial(uniforms: Uniforms) {
  const material = new MeshPhysicalMaterial(chocolateLook);
  material.color = uniforms.uChocolate.value;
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
          float t = clamp(inside / 0.05, 0.0, 1.0);
          float lip = sqrt(1.0 - (1.0 - t) * (1.0 - t));
          float bead = 0.3 * exp(-pow((inside - 0.09) / 0.06, 2.0));
          float around = length(p.xz);
          vec2 side = p.xz / max(around, 0.001);
          float runs = softNoise(vec3(side * 2.6, p.y * 0.8 + uFlow)) - 0.5;
          runs += 0.5 * (softNoise(vec3(side * 5.5 + 7.0, p.y * 1.1 + uFlow * 1.4)) - 0.5);
          runs *= uRagged * smoothstep(0.05, 0.4, around);
          return mix(-0.075, 0.023 * (1.0 + bead + runs * 1.5), lip);
        }`,
      )
      .replace(
        "#include <beginnormal_vertex>",
        `vec3 side1 = normalize(cross(normal, abs(normal.y) > 0.9 ? vec3(1, 0, 0) : vec3(0, 1, 0)));
        vec3 side2 = cross(normal, side1);
        const float reach = 0.012;
        float slope1 = (coatDepth(position + side1 * reach) - coatDepth(position - side1 * reach)) / (2.0 * reach);
        float slope2 = (coatDepth(position + side2 * reach) - coatDepth(position - side2 * reach)) / (2.0 * reach);
        vec3 objectNormal = normalize(normal - side1 * slope1 - side2 * slope2);`,
      )
      .replace(
        "#include <begin_vertex>",
        "vec3 transformed = position + normal * coatDepth(position);",
      );
  };
  return material;
}

/** Drips and falling drops. */
export function dripMaterial(uniforms: Uniforms) {
  const material = new MeshPhysicalMaterial(chocolateLook);
  material.color = uniforms.uChocolate.value;
  return material;
}

/** The pool: slow swirls, rings around the fruit, and the fruit's reflection. */
export function poolMaterial(uniforms: Uniforms) {
  const material = new MeshPhysicalMaterial({
    ...chocolateLook,
    clearcoatRoughness: 0.09,
    transparent: true,
  });
  material.color = uniforms.uChocolate.value;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const surface = `
      uniform float uTime, uContact, uMeniscus, uRings, uDropAge;
      uniform vec2 uDropAt;
      ${NOISE}
      float poolHeight(vec2 q) {
        float r = length(q);
        float away = max(r - uContact, 0.0);
        float h = uMeniscus * exp(-away * 6.0);
        h += uRings * 0.05 * sin(away * 6.5 - uTime * 4.0) * exp(-away * 0.8) * smoothstep(0.0, 0.25, away);
        float front = length(q - uDropAt) - uDropAge * 1.1;
        h += 0.045 * cos(front * 8.0) * exp(-front * front * 5.0 - uDropAge * 1.3);
        // Thick chocolate moves in slow folds.
        vec2 fold = q + 0.7 * vec2(sin(q.y * 0.8 + uTime * 0.09), sin(q.x * 0.7 - uTime * 0.07));
        h += 0.2 * (softNoise(vec3(fold * vec2(0.24, 0.36), uTime * 0.05)) - 0.5);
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
        vec3 poolNormal;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `{
          vec2 q = vWorld.xz;
          // Coarser with distance, so far folds blur instead of sparkling.
          float e = 0.012 + 0.012 * max(length(cameraPosition - vWorld) - 7.0, 0.0);
          float here = poolHeight(q);
          poolNormal = normalize(vec3(here - poolHeight(q + vec2(e, 0.0)), e, here - poolHeight(q + vec2(0.0, e))));
          // A wandering edge with a rounded lip.
          float middle = max(length(q), 0.001);
          float angle = atan(q.y, q.x);
          float wander = 0.11 * sin(angle * 3.0 + 1.0) + 0.07 * sin(angle * 5.0 - uTime * 0.4) + 0.04 * sin(angle * 9.0 + 2.0);
          float inside = uReach * (1.0 + wander) - middle;
          poolEdge = smoothstep(0.0, max(fwidth(inside) * 1.5, 0.001), inside);
          if (poolEdge <= 0.0) discard;
          vec2 outward = q / middle;
          poolNormal = normalize(poolNormal + vec3(outward.x, 0.0, outward.y) * 1.5 * exp(-inside / 0.09));
          normal = normalize((viewMatrix * vec4(poolNormal, 0.0)).xyz);
        }`,
      )
      .replace("#include <clearcoat_normal_fragment_begin>", "vec3 clearcoatNormal = normal;")
      .replace(
        "#include <opaque_fragment>",
        `{
          // Keep every reflection in the chocolate's own colour. A true mirror of
          // the pink room turns it a muddy mauve.
          float light = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
          float pale = smoothstep(0.3, 0.7, diffuse.r);
          vec3 lit = diffuse * mix(2.1, 1.12, pale) + vec3(0.12, 0.066, 0.048);
          outgoingLight = mix(diffuse * mix(0.72, 0.94, pale) + vec3(0.012, 0.003, 0.004), lit, smoothstep(0.25, 2.2, light));

          float facing = saturate(dot(normalize(cameraPosition - vWorld), poolNormal));
          vec4 at = uMirrorMatrix * vec4(vWorld.x, 0.0, vWorld.z, 1.0);
          vec2 uv = at.xy / at.w + poolNormal.xz * vec2(0.55, -0.35);
          float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
          vec4 mirror = texture2D(uMirror, clamp(uv, 0.0, 1.0), 1.0) * inside;
          float strength = 0.1 + 0.55 * pow(1.0 - facing, 2.5);
          outgoingLight = outgoingLight * (1.0 - mirror.a * strength) + mirror.rgb * strength * (0.35 + diffuse * 2.0);
          diffuseColor.a = poolEdge;
        }
        #include <opaque_fragment>`,
      );
  };
  return material;
}
