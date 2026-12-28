"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { swatches } from "@/components/ui/ChocolatePicker";
import { Price } from "@/components/ui/Price";
import { SizePicker } from "@/components/ui/SizePicker";
import { nameOf, priceOf, type Chocolate, type ProductLine, type SizeId } from "@/data/menu";
import { dessertHref } from "@/lib/address";
import { addToCart } from "@/lib/cart";
import { openCart } from "@/lib/panels";
import css from "./range.module.css";

/** A drop of the chosen chocolate goes up into the cart button. */
function dropInCart(from: Element | null, host: Element) {
  const target = document.querySelector("header [data-cart-button]");
  if (!from || !target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const x = b.left + b.width / 2 - (a.left + a.width / 2);
  const y = b.top + b.height / 2 - (a.top + a.height / 2);
  const drop = from.cloneNode() as HTMLElement;
  drop.style.cssText += `;position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;z-index:40;pointer-events:none`;
  host.append(drop);
  drop
    .animate(
      [
        { transform: "none", easing: "cubic-bezier(0.3, 0, 0.5, 1)" },
        { transform: `translate(${x * 0.45}px, ${y * 0.75 - 50}px) scale(1.7)`, offset: 0.5, easing: "cubic-bezier(0.5, 0, 0.8, 1)" },
        { transform: `translate(${x}px, ${y}px) scale(0.7)` },
      ],
      { duration: 620 },
    )
    .finished.finally(() => drop.remove());
}

type Props = {
  line: ProductLine;
  titleId: string;
  /** Put the choices away. */
  onClose: () => void;
};

/**
 * Every chocolate a dessert comes in. Pressing one puts it in the cart, using
 * the same menu, prices and cart as the rest of the site: nothing is worked
 * out here.
 */
export function QuickAdd({ line, titleId, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<SizeId>("regular");
  const [added, setAdded] = useState<{ chocolate: Chocolate; times: number } | null>(null);
  const [fresh, setFresh] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const choose = (chocolate: Chocolate, button: HTMLElement) => {
    dropInCart(button.querySelector("[data-swatch]"), button.closest("dialog") ?? document.body);
    addToCart({ slug: line.slug, chocolate, size: line.sizes && size, extras: [] });
    setAdded((last) => ({ chocolate, times: (last?.times ?? 0) + 1 }));
    setFresh(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFresh(false), 1600);
  };
  const latest = line.variants.find(({ chocolate }) => chocolate === added?.chocolate);

  return (
    <div ref={root} className={css.choices}>
      <div className={css.choicesHead}>
        <h3 id={titleId}>{line.name}</h3>
        <button type="button" aria-label={`Close ${line.name}`} onClick={onClose} className={css.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {line.sizes && (
        <div className={css.sizes}>
          <SizePicker line={line} value={size} onChange={setSize} />
        </div>
      )}
      <ul data-choices="">
        {line.variants.map((variant) => {
          const just = fresh && added?.chocolate === variant.chocolate;
          return (
            <li key={variant.chocolate}>
              <button type="button" onClick={(event) => choose(variant.chocolate, event.currentTarget)}>
                <span aria-hidden="true" data-swatch="" className={css.swatch} style={{ background: swatches[variant.chocolate] }} />
                <span className={css.kind}>
                  <span className="sr-only">Add </span>
                  {nameOf(variant)}
                </span>
                <span className={css.cost}>
                  <Price amount={priceOf(variant, size)} className={just ? css.gone : ""} />
                  <span aria-hidden="true" className={just ? css.tick : css.gone}>
                    Added
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className={css.more}>
        {added ? (
          <button
            type="button"
            onClick={() => {
              onClose();
              openCart();
            }}
          >
            See your cart
          </button>
        ) : (
          <span>Tap one to add it.</span>
        )}
        <Link href={dessertHref(line.slug, undefined, line.sizes && size)}>
          {line.extras.length > 0 ? "Choose extras" : "Take a closer look"}
        </Link>
      </p>
      <span role="status" className="sr-only">
        {added && latest && `${line.name}, ${nameOf(latest)} added to your cart${added.times > 1 ? `. ${added.times} added so far` : ""}`}
      </span>
    </div>
  );
}
