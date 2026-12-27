"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { finishIntro, onLoaded } from "@/lib/intro";
import { holdScroll } from "@/lib/scroll";
import { warmDrawings } from "@/lib/warm";

const SHORTEST = 1000;
/** Counted from arrival. After this the page shows, and the 3D fades in later. */
const LONGEST = 5000;

/** The top of the chocolate, as a slow moving wave across the screen. */
function surface(level: number, swell: number, time: number) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  let d = `M0 ${height + 10}`;
  for (let i = 0; i <= 90; i++) {
    const x = i / 90;
    const wave =
      Math.sin(x * 7 + time * 2.6) * 0.55 +
      Math.sin(x * 13 - time * 3.4 + 1) * 0.3 +
      Math.sin(x * 3 + time * 1.7 + 2) * 0.5;
    d += `L${(x * width).toFixed(1)} ${(level * height + wave * swell).toFixed(1)}`;
  }
  return `${d}V${height + 10}Z`;
}

/**
 * The screen starts full of chocolate. A thread runs down as the strawberry
 * loads, then the chocolate drains to become the pool beneath it.
 */
export function Loader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const threadRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const path = pathRef.current;
    if (!root || !path || document.documentElement.dataset.intro !== "pending") return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const release = holdScroll();
    const began = performance.now();
    const chocolate = { level: -0.12, swell: 0, time: 0 };
    let ending = false;
    let horizon = 1.1;
    path.setAttribute("d", surface(chocolate.level, 0, 0));
    warmDrawings(() => !ending);

    const context = gsap.context(() => {});
    const done = () => {
      finishIntro();
      release();
    };

    const drain = () => {
      if (ending) return;
      ending = true;
      context.add(() => {
        if (still) {
          gsap.to(root, { opacity: 0, duration: 0.2, onComplete: done });
          return;
        }
        // Someone who reloads halfway down the page has no pool to drain to.
        const bottom = window.scrollY > 40 ? 1.15 : horizon;
        gsap
          .timeline({ onComplete: done })
          .to(threadRef.current, { height: "100%", duration: 0.3, ease: "power1.in" })
          .to(wordRef.current, { yPercent: -60, opacity: 0, duration: 0.35, ease: "power2.in" }, "<0.1")
          .to(threadRef.current, { opacity: 0, duration: 0.25 }, "<")
          .to(
            chocolate,
            {
              level: bottom,
              time: 2.4,
              duration: 1.35,
              ease: "power2.inOut",
              onUpdate() {
                const t = this.progress();
                chocolate.swell = 26 * Math.sin(Math.PI * Math.min(1, t * 1.02));
                path.setAttribute("d", surface(chocolate.level, chocolate.swell, chocolate.time));
              },
            },
            "<0.15",
          )
          .to(root, { opacity: 0, duration: 0.35, ease: "none" }, ">-0.1");
      });
    };

    const timers: number[] = [window.setTimeout(drain, Math.max(SHORTEST, LONGEST - began))];
    const stop = onLoaded((report) => {
      horizon = report.horizon;
      if (!still && !ending) {
        context.add(() => {
          gsap.to(threadRef.current, {
            height: `${report.amount * 82}%`,
            duration: 0.8,
            ease: "power2.out",
            overwrite: true,
          });
        });
      }
      if (report.amount >= 1) {
        timers.push(window.setTimeout(drain, Math.max(0, SHORTEST - (performance.now() - began))));
      }
    });

    return () => {
      stop();
      timers.forEach((timer) => window.clearTimeout(timer));
      context.revert();
      release();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="status"
      className="fixed inset-0 z-50 hidden in-data-[intro=pending]:block"
    >
      <span className="sr-only">Loading</span>
      <svg aria-hidden="true" className="absolute inset-0 size-full">
        <path ref={pathRef} fill="var(--color-chocolate)" d="M0 0H9999V9999H0Z" />
      </svg>
      <p
        ref={wordRef}
        aria-hidden="true"
        className="absolute inset-x-0 top-[42svh] text-center text-3xl leading-none font-extrabold text-cream sm:text-4xl"
      >
        ChocoBerry Hub
      </p>
      <span aria-hidden="true" className="absolute inset-x-0 top-[calc(42svh+3.6rem)] bottom-0">
        <span
          ref={threadRef}
          className="mx-auto block h-0 w-2 rounded-b-full bg-coat-milk"
        />
      </span>
    </div>
  );
}
