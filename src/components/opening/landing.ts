/**
 * The dessert that turns in the opening is the one that lands in its tile, further
 * down the page. The opening owns the 3D and lends it out from here.
 */

/** Draws it on a square canvas: turned round, and tipped over, both in radians. */
export type Painter = (picture: HTMLCanvasElement, turn: number, lean: number) => void;

let painter: Painter | null = null;
const listeners = new Set<(paint: Painter | null) => void>();

/** Nothing means the 3D is gone, and the tile shows its picture again. */
export function lendGlass(paint: Painter | null) {
  painter = paint;
  listeners.forEach((listener) => listener(paint));
}

export function onGlass(listener: (paint: Painter | null) => void) {
  listeners.add(listener);
  listener(painter);
  return () => {
    listeners.delete(listener);
  };
}
