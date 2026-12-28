"use client";

import { useEffect, useRef } from "react";
import { finishOpening, onOpening } from "@/components/opening/intro";
import { holdScroll } from "@/lib/scroll";
import css from "./loader.module.css";

/** Long enough to be seen, never long enough to be waited for. */
const SHORTEST = 700;
const LONGEST = 2000;
/** When the styles take it away by themselves, as in loader.module.css. */
const UNHELD = 750;

/**
 * An outline of the strawberry fills with chocolate, then lets go of the real
 * one behind it. Shown once per visit. If the page's scripts are slow or never
 * arrive, the styles take it away.
 */
export function OpeningLoader() {
  const root = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node || document.documentElement.dataset.opening !== "pending") return;
    // Counted from when the screen was first drawn, not from when this runs.
    const began = performance.getEntriesByName("first-paint")[0]?.startTime ?? performance.now();
    const past = () => performance.now() - began;
    if (past() > UNHELD) {
      const gone = window.setTimeout(finishOpening, Math.max(0, UNHELD + 350 - past()));
      return () => window.clearTimeout(gone);
    }
    // Go on from where the styles have filled it to.
    const filled = past() / UNHELD;
    node.style.setProperty("--full", filled.toFixed(2));
    node.dataset.held = "true";
    const timers: number[] = [];
    const release = holdScroll();
    let shown = Math.round(filled * 100);
    let goal = shown;
    let amountReady = 0;
    let leaving = false;

    const leave = () => {
      if (leaving) return;
      leaving = true;
      goal = 100;
      node.style.setProperty("--full", "1");
      const left = Math.max(0, Math.min(800, LONGEST - past()));
      timers.push(window.setTimeout(() => (node.dataset.leaving = "true"), left / 3));
      timers.push(
        window.setTimeout(() => {
          finishOpening();
          release();
        }, left),
      );
    };
    const count = window.setInterval(() => {
      shown += Math.max(1, Math.ceil((goal - shown) * 0.22));
      shown = Math.min(shown, goal);
      if (number.current) number.current.textContent = String(shown);
    }, 40);
    timers.push(window.setTimeout(leave, Math.max(0, LONGEST - 800 - past())));
    // The 3D's code is not even here: too far off to wait for, and its photograph is ready behind this.
    timers.push(window.setTimeout(() => amountReady < 0.2 && leave(), Math.max(0, SHORTEST - past())));
    const stop = onOpening((amount) => {
      if (leaving) return;
      amountReady = amount;
      const full = Math.max(amount, filled);
      goal = Math.round(full * 100);
      node.style.setProperty("--full", full.toFixed(2));
      if (amount >= 1) timers.push(window.setTimeout(leave, Math.max(0, SHORTEST - past())));
    });
    return () => {
      stop();
      release();
      window.clearInterval(count);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <div ref={root} role="status" className={css.loader}>
      <span className="sr-only">Loading</span>
      <p aria-hidden="true" className={css.number}>
        <span ref={number} />
        <small>%</small>
      </p>
      <svg viewBox="0 0 200 250" aria-hidden="true" className={css.fruit}>
        <defs>
          <clipPath id="opening-fruit">
            <path d="M100 58C136 38 184 60 186 106C188 154 138 236 104 242C70 240 14 156 14 106C14 60 62 38 100 58Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#opening-fruit)">
          <rect x="0" y="0" width="200" height="250" fill="var(--color-cream)" />
          <g className={css.level}>
            <path
              className={css.wave}
              fill="var(--color-chocolate)"
              d="M-200 12C-175 0 -125 0 -100 12S-25 24 0 12S75 0 100 12S175 24 200 12S275 0 300 12S375 24 400 12V290H-200Z"
            />
          </g>
        </g>
        <path
          fill="none"
          stroke="var(--color-chocolate)"
          strokeWidth="6"
          strokeLinejoin="round"
          d="M100 58C136 38 184 60 186 106C188 154 138 236 104 242C70 240 14 156 14 106C14 60 62 38 100 58Z"
        />
        <path
          fill="var(--color-pink)"
          stroke="var(--color-chocolate)"
          strokeWidth="6"
          strokeLinejoin="round"
          strokeLinecap="round"
          d="M101 48C102 32 108 18 120 8M100 50C84 34 58 34 40 46C56 50 62 58 66 70C80 64 90 64 100 78C110 64 122 64 136 70C140 58 146 50 162 46C144 34 116 34 100 50Z"
        />
      </svg>
    </div>
  );
}
