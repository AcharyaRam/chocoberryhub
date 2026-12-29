/**
 * Who gets the still pictures instead of the 3D, and for how long.
 *
 * "true": for good. Data saver, a 2G connection, or a phone with very little
 * memory. Only Chrome and its relatives say; everything else is given the 3D.
 *
 * "for-now": Chrome says the connection is slow, which is a guess and often a
 * wrong one: on 29 December 2026 it said 0.35 Mbps on the owner's own fast
 * computer, and the strawberry they love was gone. So these visitors start with
 * the pictures, and the 3D takes over by itself once it has arrived, see
 * Opening.tsx. "3g" is ignored on purpose: Chrome says it of fast connections
 * whose replies come from far away.
 *
 * Written as text because it also runs before anything else on the page has
 * arrived, inside OPENING_SCRIPT.
 */
export const LIGHT_TEST = `(function(n){var c=n.connection||{};return c.saveData===true||/2g/.test(c.effectiveType||"")||n.deviceMemory<=2?"true":c.downlink<0.7?"for-now":""})(navigator)`;

export type Light = "" | "true" | "for-now";
let proven = false;

/** What the script at the top of the page decided stands, until the 3D has proven that it can come. */
export function lightFor(): Light {
  if (proven) return "";
  return (document.documentElement.dataset.light ?? new Function(`return ${LIGHT_TEST}`)()) as Light;
}

/** It has arrived after all. */
export function trust() {
  proven = true;
  delete document.documentElement.dataset.light;
}
