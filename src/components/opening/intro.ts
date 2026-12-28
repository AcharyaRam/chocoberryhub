import { WEAK_TEST } from "@/lib/weak";

/** How ready the opening is, 0 to 1. The opening reports, the loading screen listens. */
let ready = 0;
const listeners = new Set<(amount: number) => void>();

export function reportOpening(amount: number) {
  ready = Math.max(ready, amount);
  listeners.forEach((listener) => listener(ready));
}

export function onOpening(listener: (amount: number) => void) {
  listeners.add(listener);
  listener(ready);
  return () => {
    listeners.delete(listener);
  };
}

const KEY = "chocoberry-opening";

/**
 * Runs before the page is first painted. The loading screen shows once per
 * visit, on the home page, and never to a weak phone or without movement: those
 * are marked `data-light` and start with the pictures.
 */
export const OPENING_SCRIPT = `(function(){if(location.pathname!=="/")return;var d=document.documentElement;if(${WEAK_TEST}||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.light="true";return}try{if(sessionStorage.getItem("${KEY}"))return}catch(e){return}d.dataset.opening="pending"})()`;

export function finishOpening() {
  document.documentElement.dataset.opening = "done";
  try {
    sessionStorage.setItem(KEY, "seen");
  } catch {
    // Private browsing can refuse storage. The screen then shows again, which is fine.
  }
}
