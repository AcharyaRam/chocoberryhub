/**
 * The studio lighting, shared by the photographs and the live strawberry so
 * they match. Each lamp is a soft panel far away: a direction, half its width
 * and height as seen from the fruit, its strength and its colour.
 */
export type Lamp = {
  dir: [number, number, number];
  a: number;
  b: number;
  power: number;
  colour: [number, number, number];
};

export const room = {
  top: [0.95, 0.9, 0.88],
  side: [0.4, 0.34, 0.33],
  floor: [0.36, 0.24, 0.21],
};

export const lamps: Lamp[] = [
  { dir: [-0.75, 0.75, 0.72], a: 0.42, b: 0.5, power: 10.5, colour: [1, 0.96, 0.9] }, // Window, front left
  { dir: [0.95, 0.35, 0.42], a: 0.13, b: 0.75, power: 6.5, colour: [1, 0.95, 0.92] }, // Strip, right
  { dir: [-0.9, 0.35, -0.75], a: 0.22, b: 0.8, power: 9, colour: [1, 0.93, 0.93] }, // Edge, back left
  { dir: [0.8, 0.5, -0.85], a: 0.22, b: 0.8, power: 9, colour: [1, 0.94, 0.92] }, // Edge, back right
  { dir: [0.05, 1, 0.12], a: 0.5, b: 0.4, power: 3.2, colour: [1, 0.98, 0.96] }, // Above
];
