/**
 * A slow connection, data saver, or a phone with very little memory gets the
 * drawings, already in the page, and no loader. Only Chrome and its relatives
 * say; everything else is given the 3D.
 *
 * "3g" is ignored on purpose: Chrome says it of fast connections whose replies
 * come from far away. And `downlink` starts at a guess of about 1.4 for every
 * new visitor, so only a figure well below that means a slow connection.
 *
 * Written as text because it also runs before anything else on the page has
 * arrived, inside INTRO_SCRIPT.
 */
export const WEAK_TEST = `(function(n){var c=n.connection||{};return c.saveData===true||/2g/.test(c.effectiveType||"")||c.downlink<0.7||n.deviceMemory<=2})(navigator)`;

/** The opening script marks the page, and what it decided then stands. */
export function tooWeakFor3D() {
  if (document.documentElement.dataset.light) return true;
  return new Function(`return ${WEAK_TEST}`)() as boolean;
}
