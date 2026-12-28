/** Small pieces of shader shared by the fruit and the chocolate. */

export const NOISE = /* glsl */ `
float hash31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float speckle(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x), mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x), mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

/** Where the coat ends, at each point around the fruit. */
export const COAT_EDGE = /* glsl */ `
uniform float uLine;
uniform float uRagged;
float coatEdge(vec3 p) {
  float f = atan(p.z, p.x);
  return uLine + uRagged * (0.06 * sin(f * 2.0 + 0.8) + 0.045 * sin(f * 3.0 - 1.1) + 0.022 * sin(f * 7.0 + 2.0));
}`;
