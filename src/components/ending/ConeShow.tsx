"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Arrow, Blot, Brush, Burst, Heart, LoopArrow } from "@/components/brand/Doodles";
import { AddToCart } from "@/components/cart/AddToCart";
import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Coat } from "@/components/ui/Coat";
import { dessertHref } from "@/lib/address";
import {
  describeStoreVariant,
  priceOfStoreVariant,
  variantDisplayName,
  variantShortName,
} from "@/lib/store-types";
import { cone, tops, type Pair } from "./cone-pictures";
import css from "./cone.module.css";
import band from "./pictures/band.webp";

const SIZES = "(max-aspect-ratio: 2/3) min(35vw, 90svh), min(24vw, 38svh)";
const srcSet = ({ large, small }: Pair) => `${small.src} ${small.width}w, ${large.src} ${large.width}w`;

/** One dessert, interactive cone preview. Changing chocolate pours it on. */
export function ConeShow({ note }: { note?: ReactNode }) {
  const { products, chocolates } = useStoreData();
  const product = products.find((p) => p.slug === "strawberry-cone");
  const variants = (product?.variants ?? []).filter((v) => v.isEnabled);
  const firstKey = variants[0]?.optionKey ?? "milk";

  const [selected, setSelected] = useState<string>(firstKey);
  const [under, setUnder] = useState<string>(firstKey);
  const [near, setNear] = useState(false);
  const section = useRef<HTMLElement>(null);

  const activeKey = variants.some((v) => v.optionKey === selected) ? selected : firstKey;
  const variant = variants.find((item) => item.optionKey === activeKey) ?? variants[0];
  const underKey = variants.some((v) => v.optionKey === under) ? under : firstKey;

  useEffect(() => {
    const node = section.current;
    if (!node) return;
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

  if (!product || !variant) return null;

  const pour = (next: string) => {
    if (next === activeKey) return;
    setUnder(activeKey);
    setSelected(next);
  };

  const activeTop = tops[activeKey as keyof typeof tops] ?? tops.milk;
  const displayName = variantDisplayName(variant, chocolates);
  const price = priceOfStoreVariant(variant, product.sizes[0]?.id, product.sizes);

  return (
    <section ref={section} className={css.cone} data-ground="cream" data-chocolate={activeKey}>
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
          <p className={css.about}>{describeStoreVariant(product, variant, chocolates)}</p>
          {note}
        </div>

        <div className={css.stand}>
          <div className={css.lean} data-dessert={product.slug}>
            <picture>
              <img
                loading="lazy"
                src={cone.large.src}
                srcSet={srcSet(cone)}
                sizes={SIZES}
                width={cone.large.width}
                height={cone.large.height}
                alt={`${product.name} with ${displayName.toLowerCase()}, in a ChocoBerry Hub sleeve`}
              />
            </picture>
            {(["under", "over"] as const).map((layer) => {
              const shown = layer === "under" ? underKey : activeKey;
              if (shown === "milk" && underKey === "milk" && activeKey === "milk") return null;
              const topPair = tops[shown as keyof typeof tops] ?? activeTop;
              return (
                <picture key={layer === "over" ? `over-${activeKey}` : "under"} className={css.top} data-layer={layer}>
                  <img
                    src={topPair.large.src}
                    srcSet={srcSet(topPair)}
                    sizes={SIZES}
                    width={topPair.large.width}
                    height={topPair.large.height}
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
          <p className={`${css.hand} ${css.notePour}`} key={activeKey}>
            {displayName.toLowerCase()}
            <Arrow className={css.notePourArrow} order={2} />
          </p>
          <p className={`${css.hand} ${css.noteWaffle}`}>
            waffle cone
            <Arrow className={css.noteWaffleArrow} order={3} />
          </p>
          <p className={css.price}>
            <Burst className={css.priceBurst} order={2} />
            <span key={price} className={css.pop}>
              <Blot>₹{price}</Blot>
            </span>
            <Heart className={css.priceHeart} order={4} />
          </p>
        </div>

        <div className={css.order}>
          <fieldset className={css.pick}>
            <legend>Pick your chocolate</legend>
            {variants.map((item) => {
              const option = chocolates.find((c) => c.id === item.chocolateId || c.id === item.optionKey);
              return (
                <label key={item.optionKey}>
                  <input
                    type="radio"
                    name="cone-chocolate"
                    value={item.optionKey}
                    checked={activeKey === item.optionKey}
                    onChange={() => pour(item.optionKey)}
                  />
                  <span aria-hidden="true" className={css.dot}>
                    <span className={css.ring} />
                    <span className={css.gap} />
                    <Coat
                      of={item.optionKey}
                      option={option}
                      colorPrimary={item.colorPrimary}
                      colorSecondary={item.colorSecondary}
                      className={css.coat}
                    />
                  </span>
                  <span>{variantShortName(item, chocolates)}</span>
                  <span className={css.each}>₹{priceOfStoreVariant(item, product.sizes[0]?.id, product.sizes)}</span>
                </label>
              );
            })}
          </fieldset>
          <div className={css.buttons}>
            <AddToCart
              choice={{
                slug: product.slug,
                chocolate: activeKey,
                size: product.sizes[0]?.id,
                extras: [],
              }}
            />
            <ButtonLink kind="quiet" href={dessertHref(product.slug, activeKey)}>
              Choose extras
            </ButtonLink>
          </div>
        </div>
      </div>
      {/* Fetched early, so a change of chocolate never waits. */}
      {near && (
        <div hidden>
          {Object.entries(tops).map(([each, pair]) => (
            <picture key={each}>
              <img src={pair.large.src} srcSet={srcSet(pair)} sizes={SIZES} alt="" />
            </picture>
          ))}
        </div>
      )}
    </section>
  );
}
