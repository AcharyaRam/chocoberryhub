import { WEAK_TEST } from "./weak";

/** How far the opening has loaded. The story reports, the loader listens. */

type Report = { amount: number; horizon: number };

const report: Report = { amount: 0, horizon: 1.1 };
const listeners = new Set<(report: Report) => void>();

/** `horizon` is where the pool begins on screen, for the loader to drain to. */
export function reportLoaded(amount: number, horizon?: number) {
  report.amount = Math.max(report.amount, amount);
  if (horizon !== undefined) report.horizon = horizon;
  listeners.forEach((listener) => listener(report));
}

export function onLoaded(listener: (report: Report) => void) {
  listeners.add(listener);
  listener(report);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Runs before the page is first painted. The loader shows once per visit, and
 * gives up by itself if the rest of the page never arrives. A weak phone never
 * sees it: the page is marked `data-light` and starts with the drawing.
 */
export const INTRO_SCRIPT = `(function(){var d=document.documentElement;if(${WEAK_TEST}){d.dataset.light="true";return}try{if(sessionStorage.getItem("chocoberry-intro"))return}catch(e){return}d.dataset.intro="pending";setTimeout(function(){d.dataset.intro="done"},12000)})()`;

export function finishIntro() {
  document.documentElement.dataset.intro = "done";
  try {
    sessionStorage.setItem("chocoberry-intro", "seen");
  } catch {
    // Private browsing can refuse storage. The loader then shows again, which is fine.
  }
}
