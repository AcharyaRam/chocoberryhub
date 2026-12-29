/**
 * When everything in the opening happens, in screens of scrolling from the top.
 * Nothing plays by itself: all of it follows the visitor's scrolling, forwards
 * and backwards. The words and the 3D read the same lists. This file holds no 3D
 * code, so it can load with the page.
 */
type Span = readonly [from: number, to: number];

/** The strawberry leaves its place in the headline and starts to turn. */
export const TURN: Span = [0.08, 0.75];
/** A section of chocolate comes up the page, behind the strawberry. */
export const FLOOD: Span = [1.25, 2.32];
/** The strawberry leans over it and goes down into it. */
export const SINK: Span = [1.6, 2.12];
/** From here "Pure Chocolate. Pure Happiness." is written on it. */
export const PURE = 2.2;
/** Behind those words, three chocolates are poured from above. */
export const POUR: Span = [2.25, 2.8];
/** It moves on up and away, with the empty glass and its name standing below it. */
export const LEAVE: Span = [2.85, 3.6];
/** The glass is filled, layer by layer, and the strawberry lands on top. */
export const FILL: Span = [3.3, 4.6];
/**
 * All the words round the finished glass go on up the page, a screen for each screen of
 * scrolling, while the glass stays. So it seems to go down. "Grab a Spoon" follows
 * them from below, and is behind the glass as the next section arrives.
 */
export const RISE: Span = [4.68, 6.18];
/** Meanwhile it turns, once all the way round. */
export const SPIN: Span = [4.6, 6.55];
/** The next section slides over it during the last whole screen of this. */
export const LENGTH = 6.55;

/** The parts of the filling, counted in quarters of it. */
export const FILLED = 4;
export const STEPS = {
  cream1: [0.05, 0.75],
  halves1: [0.5, 1.35],
  cream2: [1.2, 1.8],
  halves2: [1.6, 2.45],
  cream3: [2.3, 2.85],
  chunks: [2.55, 3.45],
  topping: [3.2, 3.9],
} as const satisfies Record<string, Span>;
/** Each word about the layers comes with its own layer: strawberries, chocolate, the top. */
export const LAYER_WORDS = [0.05, 0.75, 1.45, 2.65];

export const part = (at: number, [from, to]: Span) => Math.min(1, Math.max(0, (at - from) / (to - from)));

/** How far the glass is filled, in the count of `STEPS`. */
export const filledAt = (story: number) => FILLED * part(story, FILL);

export type Act = "hero" | "facts" | "pure" | "served";

/** Which words are on screen. Between two acts there may be none for a moment. */
export function actAt(story: number): Act | "" {
  if (story < 0.2) return "hero";
  if (story >= 0.55 && story < 1.4) return "facts";
  if (story >= PURE && story < LEAVE[1]) return "pure";
  return story >= LEAVE[1] ? "served" : "";
}

/** Whether the top of the screen, where the menu button is, is chocolate. */
export const isBrown = (story: number) => part(story, FLOOD) > 0.95 && part(story, LEAVE) < 0.95;

/** Each fact arrives a little after the last. */
export const FACT_TIMES = [0.55, 0.68, 0.81, 0.94];
