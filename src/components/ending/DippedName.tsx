"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import css from "./ending.module.css";
import { APART, FIRST, POINTS, Slosh } from "./slosh";

const DIPPED = 48;

/** Everything below a wavy chocolate surface. `level` is in percent from the top. */
function below(level: number, time = 0, heights?: Float32Array) {
  let points = "";
  for (let i = 0; i < POINTS; i++) {
    const wave = Math.sin(i * 0.62 + time) * 0.05 + Math.sin(i * 0.27 - time * 1.4) * 0.035 + (heights?.[i] ?? 0);
    points += `${(FIRST + i * APART).toFixed(1)}% calc(${level.toFixed(2)}% + ${wave.toFixed(3)}em),`;
  }
  return `polygon(${points}104% 140%,-4% 140%)`;
}

/** One line on every screen: the owner found three lines on phones a waste of space. */
const name = (
  <>
    <span>ChocoBerry</span> <span>Hub</span>
  </>
);

/**
 * The name, dipped in chocolate as the page comes to its end. The chocolate is
 * liquid: it follows a mouse or finger, ripples when pressed and sloshes when
 * the page is scrolled. Nothing runs while it lies still or is out of sight.
 */
export function DippedName() {
  const nameRef = useRef<HTMLDivElement>(null);
  const coatRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const name = nameRef.current;
    const coat = coatRef.current;
    if (!name || !coat || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const chocolate = { level: 125, time: 0 };
    const slosh = new Slosh();
    let frame = 0;
    let last = 0;
    const draw = () => {
      coat.style.clipPath = below(chocolate.level, chocolate.time, slosh.heights);
    };
    const tick = (now: number) => {
      slosh.advance(Math.min(0.05, (now - last) / 1000));
      last = now;
      draw();
      frame = slosh.calm ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    /** Where the pointer is: across in percent, and in em below the resting surface. */
    const place = (event: PointerEvent) => {
      const box = coat.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(coat).fontSize);
      slosh.resize((box.width * APART) / 100 / em);
      return {
        at: ((event.clientX - box.left) / box.width) * 100,
        to: (event.clientY - box.top - (box.height * chocolate.level) / 100) / em,
      };
    };
    const follow = (event: PointerEvent) => {
      const { at, to } = place(event);
      slosh.follow(at, to);
      wake();
    };
    const press = (event: PointerEvent) => {
      slosh.push(place(event).at, 4.5);
      if (event.pointerType === "mouse") follow(event);
      wake();
    };
    const release = () => slosh.release();
    name.addEventListener("pointermove", follow, { passive: true });
    name.addEventListener("pointerdown", press, { passive: true });
    for (const over of ["pointerleave", "pointercancel", "pointerup"] as const) name.addEventListener(over, release);

    draw();
    const context = gsap.context(() => {
      gsap.to(chocolate, {
        level: DIPPED,
        time: 5,
        ease: "power1.inOut",
        onUpdate: draw,
        scrollTrigger: {
          trigger: name,
          // Small letters are at the end of the page almost as soon as they are seen, so there it starts before.
          start: () => (name.offsetHeight < window.innerHeight * 0.15 ? "top 112%" : "top 92%"),
          end: "max",
          scrub: 0.5,
          onUpdate: (scroll) => {
            slosh.tip(Math.max(-0.05, Math.min(0.05, scroll.getVelocity() / 40000)));
            wake();
          },
          onToggle: ({ isActive }) => {
            if (!isActive) release();
          },
        },
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      name.removeEventListener("pointermove", follow);
      name.removeEventListener("pointerdown", press);
      for (const over of ["pointerleave", "pointercancel", "pointerup"] as const) name.removeEventListener(over, release);
      context.revert();
    };
  }, []);

  return (
    <div ref={nameRef} className={css.giant}>
      <p aria-hidden="true">{name}</p>
      <p ref={coatRef} aria-hidden="true" className={css.dipped} style={{ clipPath: below(DIPPED) }}>
        {name}
      </p>
      <p className="sr-only">ChocoBerry Hub</p>
    </div>
  );
}
