import type { MeshPhysicalMaterial } from "three";

/**
 * The bright studio would lay a grey haze over anything as dark as chocolate.
 * Only real highlights are kept, so it stays deep between them.
 */
export function deepen(material: MeshPhysicalMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{
        vec3 sheen = max(outgoingLight - totalDiffuse, vec3(0.0));
        float bright = dot(sheen, vec3(0.3, 0.55, 0.15));
        outgoingLight = totalDiffuse * 1.12 + sheen * mix(vec3(1.0, 0.8, 0.7), vec3(1.0), smoothstep(0.1, 0.6, bright)) * smoothstep(0.025, 0.24, bright);
      }
      #include <opaque_fragment>`,
    );
  };
}
