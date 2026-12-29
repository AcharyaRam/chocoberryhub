"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { useStoreData } from "@/components/layout/StoreProvider";
import css from "./statement.module.css";

/** The faces of a block that turns over in the middle of the words. */
const kinds = ["milk", "dark", "white"] as const;

const pen = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** A happy face with a strawberry's leaves, licking its lips. */
const Smiley = () => (
  <svg viewBox="0 0 120 132">
    <circle cx="60" cy="76" r="53" className={css.face} />
    <path
      className={css.leaves}
      d="M60 28C49 35 36 36 26 30C34 23 43 19 52 20C48 14 48 8 51 3C57 7 61 12 62 18C69 13 78 13 87 18C82 23 77 25 72 25C80 27 88 32 93 39C81 40 69 36 60 28Z"
    />
    <g {...pen} strokeWidth="3.4">
      <circle cx="60" cy="76" r="46" strokeWidth="2.2" />
      <path d="M35 69C39 59 49 59 53 69M67 69C71 59 81 59 85 69M31 82C37 109 78 112 90 82" />
    </g>
    <path className={css.tongue} d="M67 101C67 91 81 86 86 92C90 102 87 115 78 115C70 115 67 109 67 101Z" />
  </svg>
);

/** A bar of chocolate with a bite out of it. */
const Bar = () => (
  <svg viewBox="0 0 220 200" {...pen} strokeWidth="3.4">
    <path d="M30 32H124C122 47 135 56 146 51C146 66 159 74 171 68C171 82 180 89 192 87V164H30ZM30 164L43 181H205V101L192 87M192 164L205 181" />
    <path d="M84 32V164M138 53V164M30 76H176M30 120H192" />
    <path d="M40 42H74V66H40ZM94 42H116M94 42V66H128M40 86H74V110H40ZM94 86H128V110H94ZM148 86H176M148 86V110H182M40 130H74V154H40ZM94 130H128V154H94ZM148 130H182V154H148Z" strokeWidth="2" />
  </svg>
);

/** A strawberry cut in half. */
const Half = () => (
  <svg viewBox="0 0 200 220" {...pen} strokeWidth="3.4">
    <path d="M100 52C60 30 18 58 24 104C30 152 70 198 100 210C130 198 170 152 176 104C182 58 140 30 100 52Z" />
    <path d="M100 50C88 34 66 26 46 34C58 46 78 56 100 50C122 56 142 46 154 34C134 26 112 34 100 50C97 36 102 22 111 12" />
    <path d="M100 86C80 70 54 84 58 112C62 142 86 168 100 178C114 168 138 142 142 112C146 84 120 70 100 86Z" />
    <path d="M100 104V150M86 104L74 96M84 122L68 120M88 140L76 146M114 104L126 96M116 122L132 120M112 140L124 146" strokeWidth="2.4" />
    <path d="M40 92V100M42 122L45 130M60 158L65 165M160 92V100M158 122L155 130M140 158L135 165" strokeWidth="2.4" />
  </svg>
);

/** How many quarters the block has turned: it holds each word for a while, then turns on to the next. */
const turned = (t: number) =>
  [0.22, 0.6].reduce((sum, at) => {
    const k = gsap.utils.clamp(0, 1, (t - at) / 0.2);
    return sum + k * k * (3 - 2 * k);
  }, 0);

/**
 * What the stall is about, in one sentence, on the chocolate that slides up over
 * the glass. Laid out as the owner asked, after palmo.co.in, with our own words
 * and drawings. Everything in it follows the scrolling, both ways.
 */
export function Statement() {
  const { content } = useStoreData();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const block = section.querySelector<HTMLElement>("[data-block]");
    const shades = [...section.querySelectorAll<HTMLElement>("[data-shade]")];
    const arrow = section.querySelector<SVGElement>("[data-arrow]");
    const tip = section.querySelector<SVGElement>("[data-tip]");
    const drifting = [...section.querySelectorAll<HTMLElement>("[data-drift]")].map((node) => ({
      node,
      by: node.dataset.drift!.split(" ").map(Number),
    }));
    const follow = ({ progress }: ScrollTrigger) => {
      // From the words coming in at the bottom to their leaving at the top.
      const t = gsap.utils.clamp(0, 1, (progress - 0.28) / 0.44);
      const turn = turned(t);
      // Half way through a quarter it also swings to the side, so its end shows.
      const swing = Math.sin(Math.PI * (turn % 1)) * (turn < 1 ? -24 : 24);
      if (block) block.style.transform = `translateZ(calc(var(--deep) * -1)) rotateY(${swing.toFixed(2)}deg) rotateX(${(turn * 90).toFixed(2)}deg)`;
      // The light comes from the front: a face darkens as it turns away.
      shades.forEach((shade, i) => {
        shade.style.opacity = (Math.min(1, Math.abs(turn - i)) * 0.55).toFixed(3);
      });
      // The arrow is drawn, and gets its tip last.
      const drawn = gsap.utils.clamp(0, 1, (t - 0.3) / 0.35);
      if (arrow) {
        arrow.style.strokeDashoffset = (1 - drawn).toFixed(3);
        arrow.style.opacity = String(Math.min(1, drawn * 20));
      }
      if (tip) tip.style.opacity = gsap.utils.clamp(0, 1, (drawn - 0.85) / 0.15).toFixed(2);
      for (const { node, by: [up, turn] } of drifting) {
        node.style.translate = `0 ${((0.5 - progress) * up).toFixed(2)}vh`;
        node.style.rotate = `${((progress - 0.5) * turn).toFixed(2)}deg`;
      }
    };
    const trigger = ScrollTrigger.create({ trigger: section, start: "top bottom", end: "bottom top", onUpdate: follow, onRefresh: follow });
    follow(trigger);
    return () => trigger.kill();
  }, []);

  const customPrefix = content.statementPrefix && content.statementPrefix !== "Fresh strawberries, covered in rich"
    ? content.statementPrefix
    : null;
  const customSuffix = content.statementSuffix && content.statementSuffix !== "chocolate, for midnight cravings."
    ? content.statementSuffix
    : null;
  const customNote = content.statementNote && content.statementNote !== "More strawberries, more happiness"
    ? content.statementNote
    : null;

  return (
    <section ref={ref} data-ground="chocolate" className={css.statement}>
      <div className={css.drawings} aria-hidden="true">
        <div className={css.bar} data-drift="24 38">
          <Bar />
        </div>
        <div className={css.half} data-drift="16 -34">
          <Half />
        </div>
        <div className={css.smiley} data-drift="20 -44">
          <Smiley />
        </div>
      </div>
      <h2 className={css.words}>
        {customPrefix ? (
          <span>{customPrefix}</span>
        ) : (
          <>
            <span>Fresh strawberries,</span> <span>covered in rich</span>
          </>
        )}{" "}
        <span>
          <span className={css.chip}>
            <span className="sr-only">milk, dark or white</span>
            <span data-block="" className={css.block} aria-hidden="true">
              {kinds.map((kind) => (
                <span key={kind} className={css[kind]}>
                  {kind}
                  <i data-shade="" />
                </span>
              ))}
              <b />
              <b />
            </span>
          </span>{" "}
          {customSuffix ? (
            <span>{customSuffix}</span>
          ) : (
            <>
              chocolate, <span>for midnight cravings.</span>
            </>
          )}
        </span>
      </h2>
      <p className={css.note}>
        <svg viewBox="0 0 90 70" aria-hidden="true" {...pen} strokeWidth="4">
          <path data-arrow="" pathLength={1} d="M6 10C38 4 66 20 66 60" />
          <path data-tip="" d="M52 47C57 52 62 57 66 61C70 55 75 50 82 46" />
        </svg>
        {customNote ?? (
          <>
            More strawberries,
            <br />
            more happiness
          </>
        )}
      </p>
    </section>
  );
}
