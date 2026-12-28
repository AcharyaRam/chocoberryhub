/** The rules of the strawberry game, apart from its drawing so they can be tested. */

/** Seconds in a round. Only time spent looking at it counts. */
export const ROUND = 25;

export type Falling = { x: number; y: number; dipped: boolean; turn: number; spin: number };

/** A dipped strawberry is worth more, and falls faster. */
export const worth = (fruit: Pick<Falling, "dipped">) => (fruit.dipped ? 3 : 1);

/** Every fifth one has been in the chocolate. */
export const isDipped = (nth: number) => nth % 5 === 4;

/** Seconds until the next one, shorter as the round goes on. */
export const gapAt = (time: number) => 0.85 - 0.45 * Math.min(1, time / ROUND);

/** Stage heights fallen in a second. */
export const speedAt = (time: number, dipped: boolean) => (0.42 + 0.3 * Math.min(1, time / ROUND)) * (dipped ? 1.25 : 1);

/** Caught when it passes the rim between the sides of the bowl. `before` and `after` are its heights. */
export const caught = (before: number, after: number, rim: number, x: number, bowl: number, half: number) =>
  before < rim && after >= rim && Math.abs(x - bowl) <= half;
