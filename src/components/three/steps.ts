/**
 * When each part happens, 0 to 1 of the scroll through this chapter.
 * The words on screen are timed from the same list, so this file stays free of
 * 3D code and can load with the page.
 */
export const GLASS_STEPS = {
  arrive: [0.08, 0.2],
  cream1: [0.19, 0.3],
  halves1: [0.28, 0.41],
  cream2: [0.4, 0.51],
  halves2: [0.49, 0.62],
  cream3: [0.61, 0.71],
  chunks: [0.68, 0.81],
  topping: [0.79, 0.87],
} as const satisfies Record<string, readonly [number, number]>;
