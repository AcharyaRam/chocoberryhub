/**
 * A slow connection, data saver, or a phone with very little memory gets the
 * drawings, already in the page, and no loader. Only Chrome and its relatives
 * say; everything else is given the 3D.
 *
 * `downlink` is left out on purpose: Chrome guesses about 1.4 for every new
 * visitor, however fast, and nobody would ever see the 3D.
 *
 * Written as text because it also runs before anything else on the page has
 * arrived, inside INTRO_SCRIPT.
 */
export const WEAK_TEST = `(function(n){var c=n.connection||{};return c.saveData===true||/2g|3g/.test(c.effectiveType||"")||n.deviceMemory<=2})(navigator)`;

/** The opening script marks the page, and what it decided then stands. */
export function tooWeakFor3D() {
  if (document.documentElement.dataset.light) return true;
  return new Function(`return ${WEAK_TEST}`)() as boolean;
}
