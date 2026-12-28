"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import css from "./ending.module.css";

const DIPPED = 48;

/** Everything below a wavy chocolate surface. `level` is in percent from the top. */
function below(level: number, time = 0) {
  let points = "";
  for (let i = 0; i <= 72; i++) {
    const wave = Math.sin(i * 0.62 + time) * 0.05 + Math.sin(i * 0.27 - time * 1.4) * 0.035;
    points += `${(-4 + i * 1.5).toFixed(1)}% calc(${level.toFixed(2)}% + ${wave.toFixed(3)}em),`;
  }
  return `polygon(${points}104% 140%,-4% 140%)`;
}

/** Three lines on a phone, one line everywhere else. */
const name = (
  <>
    <span>Choco</span>
    <span>Berry</span> <span>Hub</span>
  </>
);

/** The name, dipped in chocolate as the page comes to its end. As in the current footer. */
export function DippedName() {
  const nameRef = useRef<HTMLDivElement>(null);
  const coatRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const coat = coatRef.current;
    if (!coat || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const chocolate = { level: 125, time: 0 };
    const draw = () => {
      coat.style.clipPath = below(chocolate.level, chocolate.time);
    };
    draw();
    const context = gsap.context(() => {
      gsap.to(chocolate, {
        level: DIPPED,
        time: 5,
        ease: "power1.inOut",
        onUpdate: draw,
        scrollTrigger: { trigger: nameRef.current, start: "top 92%", end: "max", scrub: 0.5 },
      });
    });
    return () => context.revert();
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
