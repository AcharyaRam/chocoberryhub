import type Lenis from "lenis";

let lenis: Lenis | null = null;
let locks = 0;

export function registerScroll(instance: Lenis | null) {
  lenis = instance;
  if (locks > 0) lenis?.stop();
}

/** Hold the page still, for the loader and the open menu. Returns the release. */
export function holdScroll() {
  locks++;
  lenis?.stop();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks--;
    if (locks === 0) lenis?.start();
  };
}

/** Back to the top at once, even behind an open panel. A link to the page you are on does not move it. */
export function toTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: "instant" });
}

/** Travel to a point on the page at a steady, readable pace. */
export function glideTo(top: number, seconds: number) {
  if (lenis) {
    lenis.scrollTo(top, { duration: seconds, easing: (t) => (1 - Math.cos(Math.PI * t)) / 2 });
  } else {
    window.scrollTo({ top });
  }
}
