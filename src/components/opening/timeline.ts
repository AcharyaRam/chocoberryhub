/**
 * When everything in the opening happens, in screens of scrolling from the top.
 * The words and the 3D read the same list. It holds no 3D code, so it can load
 * with the page.
 */
type Span = readonly [from: number, to: number];

/** The strawberry leaves its place in the headline and starts to turn. */
export const TURN: Span = [0.08, 0.75];
/** Down into the chocolate, a pause below, and up again. */
export const DOWN: Span = [1.5, 2.3];
export const UP: Span = [2.6, 3.25];
/** The glass is filled, layer by layer. */
export const GLASS: Span = [3.85, 5.45];
/** Chocolate runs down over everything. */
export const MELT: Span = [5.95, 6.6];

export const LENGTH = MELT[1];

export type Act = "hero" | "facts" | "dip" | "happy" | "layers" | "served";

/** Which words are on screen. Between two acts there may be none for a moment. */
const ACTS: Record<Act, Span> = {
  hero: [-1, 0.2],
  facts: [0.55, 1.45],
  dip: [2.16, 2.7],
  happy: [3.02, 3.86],
  layers: [4.0, 5.2],
  served: [5.38, 99],
};

export function actAt(at: number): Act | "" {
  for (const [act, [from, to]] of Object.entries(ACTS)) if (at >= from && at < to) return act as Act;
  return "";
}

/** Where to stand to see an act that has something to press. */
export const STOPS: Partial<Record<Act, number>> = { hero: 0, happy: 3.5, served: 5.75 };

export const part = (at: number, [from, to]: Span) => Math.min(1, Math.max(0, (at - from) / (to - from)));

/** Each fact, and each word about the layers, arrives a little after the last. */
export const FACT_TIMES = [0.55, 0.68, 0.81, 0.94];
export const WORD_TIMES = [4.2, 4.5, 4.8];
