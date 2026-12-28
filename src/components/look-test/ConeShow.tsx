"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AddToCart } from "@/components/cart/AddToCart";
import { ButtonLink } from "@/components/ui/Button";
import { chocolateNames, describe, findLine, nameOf, priceOf, type Chocolate } from "@/data/menu";
import { dessertHref } from "@/lib/address";
import { Arrow, Blot, Brush, Burst, Heart, LoopArrow } from "./Doodles";
import type { HeadlineStyle } from "./Hero";
import css from "./look.module.css";
import band from "./pictures/band.webp";
import { cone, tops, type Pair } from "./cone-pictures";

const line = findLine("strawberry-cone");
const SIZES = "(max-aspect-ratio: 2/3) min(35vw, 90svh), min(24vw, 38svh)";
const srcSet = ({ large, small }: Pair) => `${small.src} ${small.width}w, ${large.src} ${large.width}w`;
const short = (chocolate: Chocolate) => chocolateNames[chocolate].replace(" Chocolate", "");

const layers: Record<Chocolate, string[]> = {
  milk: ["milk"],
  dark: ["dark"],
  white: ["white"],
  double: ["milk", "dark"],
  triple: ["white", "milk", "dark"],
};

/** A round cut-through of the chocolate, one band for each kind in it. */
function Coat({ of }: { of: Chocolate }) {
  const kinds = layers[of];
  return (
    <svg viewBox="-1 -1 2 2" className={css.coat}>
      {kinds.map((kind, i) => {
        const y = (2 * i) / kinds.length - 1;
        const x = Math.sqrt(1 - y * y).toFixed(4);
        const fill = `var(--color-coat-${kind})`;
        return i === 0 ? (
          <circle key={kind} r="1" fill={fill} />
        ) : (
          <path key={kind} fill={fill} d={`M-${x} ${y.toFixed(4)}A1 1 0 ${y < 0 ? 1 : 0} 0 ${x} ${y.toFixed(4)}Z`} />
        );
      })}
    </svg>
  );
}

/** One dessert, photographed in the studio. Changing chocolate pours it on. `note` goes under the description. */
export function ConeShow({ style, note }: { style: HeadlineStyle; note?: ReactNode }) {
  const [chocolate, setChocolate] = useState<Chocolate>("milk");
  /** What is under the chocolate now running down. */
  const [under, setUnder] = useState<Chocolate>("milk");
  const [near, setNear] = useState(false);
  const section = useRef<HTMLElement>(null);
  const variant = line.variants.find((item) => item.chocolate === chocolate) ?? line.variants[0];

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    // The other four pictures arrive just before they could be wanted.
    const soon = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        soon.disconnect();
      },
      { rootMargin: "50% 0px" },
    );
    soon.observe(node);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => soon.disconnect();

    let frame = 0;
    const follow = () => {
      frame = 0;
      const top = node.getBoundingClientRect().top;
      node.style.setProperty("--rise", Math.min(1, Math.max(0, top / window.innerHeight)).toFixed(4));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(follow);
    };
    follow();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      soon.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const pour = (next: Chocolate) => {
    if (next === chocolate) return;
    setUnder(chocolate);
    setChocolate(next);
  };

  return (
    <section ref={section} className={css.cone} data-ground="cream" data-headline={style} data-chocolate={chocolate}>
      <picture className={css.band}>
        {/* Lazy before src here and below: a copied picture would otherwise be fetched at once. */}
        <img loading="lazy" src={band.src} width={band.width} height={band.height} alt="" />
      </picture>
      <div className={css.table}>
        <div className={css.intro}>
          <Brush className={css.kind}>Strawberry &amp; Chocolate</Brush>
          <h2 className={css.name}>
            <span>Strawberry </span>
            <span>Cone</span>
          </h2>
          <p className={css.about}>{describe(line, variant)}</p>
          {note}
        </div>

        <div className={css.stand}>
          <div className={css.lean} data-dessert={line.slug}>
            <picture>
              <img
                loading="lazy"
                src={cone.large.src}
                srcSet={srcSet(cone)}
                sizes={SIZES}
                width={cone.large.width}
                height={cone.large.height}
                alt={`Strawberry Cone with ${nameOf(variant).toLowerCase()}, in a ChocoBerry Hub sleeve`}
              />
            </picture>
            {(["under", "over"] as const).map((layer) => {
              const shown = layer === "under" ? under : chocolate;
              if (shown === "milk" && under === "milk" && chocolate === "milk") return null;
              return (
                <picture key={layer === "over" ? `over-${chocolate}` : "under"} className={css.top} data-layer={layer}>
                  <img
                    src={tops[shown].large.src}
                    srcSet={srcSet(tops[shown])}
                    sizes={SIZES}
                    width={tops[shown].large.width}
                    height={tops[shown].large.height}
                    alt=""
                  />
                </picture>
              );
            })}
          </div>
          <p className={`${css.hand} ${css.noteFruit}`}>
            fresh strawberries
            <LoopArrow className={`${css.noteFruitArrow} ${css.wideOnly}`} order={1} />
            <Arrow className={`${css.noteFruitArrow} ${css.phoneOnly}`} order={1} />
          </p>
          <p className={`${css.hand} ${css.notePour}`} key={chocolate}>
            {nameOf(variant).toLowerCase()}
            <Arrow className={css.notePourArrow} order={2} />
          </p>
          <p className={`${css.hand} ${css.noteWaffle}`}>
            waffle cone
            <Arrow className={css.noteWaffleArrow} order={3} />
          </p>
          <p className={css.price}>
            <Burst className={css.priceBurst} order={2} />
            <span key={priceOf(variant)} className={css.pop}>
              <Blot>₹{priceOf(variant)}</Blot>
            </span>
            <Heart className={css.priceHeart} order={4} />
          </p>
        </div>

        <div className={css.order}>
          <fieldset className={css.pick}>
            <legend>Pick your chocolate</legend>
            {line.variants.map((item) => (
              <label key={item.chocolate}>
                <input
                  type="radio"
                  name="look-chocolate"
                  value={item.chocolate}
                  checked={chocolate === item.chocolate}
                  onChange={() => pour(item.chocolate)}
                />
                {/* Plain shapes only: a two-tone gradient stalls the first frame it is drawn. */}
                <span aria-hidden="true" className={css.dot}>
                  <span className={css.ring} />
                  <span className={css.gap} />
                  <Coat of={item.chocolate} />
                </span>
                <span>{short(item.chocolate)}</span>
                <span className={css.each}>₹{priceOf(item)}</span>
              </label>
            ))}
          </fieldset>
          <div className={css.buttons}>
            <AddToCart choice={{ slug: line.slug, chocolate, extras: [] }} />
            <ButtonLink kind="quiet" href={dessertHref(line.slug, chocolate)}>
              Choose extras
            </ButtonLink>
          </div>
        </div>
      </div>
      {/* Fetched early, so a change of chocolate never waits. */}
      {near && (
        <div hidden>
          {line.variants.map(({ chocolate: each }) => (
            <picture key={each}>
              <img src={tops[each].large.src} srcSet={srcSet(tops[each])} sizes={SIZES} alt="" />
            </picture>
          ))}
        </div>
      )}
    </section>
  );
}
