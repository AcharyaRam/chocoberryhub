"use client";

import { useEffect, useRef } from "react";
import { EmblemMarks, EmblemShape } from "@/components/brand/Emblem";
import { enterOpening, finishOpening, onOpening } from "@/components/opening/intro";
import { CURVE } from "@/components/ui/curve";
import { holdScroll } from "@/lib/scroll";
import css from "./loader.module.css";

/** Long enough to be seen, never long enough to be waited for: by LONGEST the page is coming out from under it. */
const SHORTEST = 700;
const LONGEST = 2000;
/** When the styles take it away by themselves, as in loader.module.css, and how long they need. */
const UNHELD = 750;
const LIFTED = 700;
/** From full to the sheet lifting, while the counter rolls to 100 and the strawberry goes. */
const FULL = 480;

const digits = "01234567890".split("").map((digit, i) => <span key={i}>{digit}</span>);

/**
 * A strawberry fills up beside a rolling counter, then the sheet lifts and the
 * headline rises. Shown once per visit. If the page's scripts are slow or never
 * arrive, the styles take it away.
 */
export function OpeningLoader() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!node || document.documentElement.dataset.opening !== "pending") return;
    // Counted from when the screen was first drawn, not from when this runs.
    const began = performance.getEntriesByName("first-paint")[0]?.startTime ?? performance.now();
    const past = () => performance.now() - began;
    if (past() > UNHELD) {
      const gone = window.setTimeout(() => finishOpening(true), Math.max(0, UNHELD + LIFTED - past()));
      return () => window.clearTimeout(gone);
    }
    // Go on from where the styles have filled it to.
    const filled = past() / UNHELD;
    const fill = (amount: number) => node.style.setProperty("--full", amount.toFixed(2));
    fill(filled);
    node.dataset.held = "true";
    const timers: number[] = [];
    const later = (what: () => void, ms: number) => timers.push(window.setTimeout(what, Math.max(0, ms)));
    const release = holdScroll();
    let amountReady = 0;
    let leaving = false;

    const leave = () => {
      if (leaving) return;
      leaving = true;
      fill(1);
      later(() => (node.dataset.leaving = "true"), FULL * 0.6);
      later(() => {
        node.dataset.lifting = "true";
        enterOpening();
        release();
      }, FULL);
      later(finishOpening, FULL + LIFTED);
    };
    later(leave, LONGEST - FULL - LIFTED / 2 - past());
    // The 3D's code is not even here: too far off to wait for, and its photograph is ready behind this.
    later(() => amountReady < 0.2 && leave(), SHORTEST - past());
    const stop = onOpening((amount) => {
      if (leaving) return;
      amountReady = amount;
      fill(Math.max(amount, filled));
      if (amount >= 1) later(leave, SHORTEST - past());
    });
    return () => {
      stop();
      release();
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return (
    <div ref={root} role="status" className={css.loader}>
      <span className="sr-only">Loading</span>
      <div aria-hidden="true" className={css.sheet}>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
          <path fill="var(--color-chocolate)" d={`${CURVE}V0H0Z`} />
        </svg>
      </div>
      <svg viewBox="0 0 200 250" aria-hidden="true" className={css.emblem}>
        <clipPath id="opening-emblem">
          <EmblemShape />
        </clipPath>
        <g fill="var(--color-coat-milk)" opacity="0.5">
          <EmblemShape />
        </g>
        <g clipPath="url(#opening-emblem)">
          <g className={css.level}>
            <path
              className={css.wave}
              fill="var(--color-pink)"
              d="M-200 12C-175 0 -125 0 -100 12S-25 24 0 12S75 0 100 12S175 24 200 12S275 0 300 12S375 24 400 12V290H-200Z"
            />
          </g>
        </g>
        <EmblemMarks color="var(--color-chocolate)" />
      </svg>
      <p aria-hidden="true" className={css.number}>
        <span className={css.hundreds}>{digits}</span>
        <span className={css.tens}>{digits}</span>
        <span className={css.ones}>{digits}</span>
        <small>%</small>
      </p>
    </div>
  );
}
