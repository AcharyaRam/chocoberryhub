"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SendOrder } from "@/components/cart/SendOrder";
import { useOrderCatalog, useStoreData } from "@/components/layout/StoreProvider";
import { Coat } from "@/components/ui/Coat";
import { Price } from "@/components/ui/Price";
import { SizePicker } from "@/components/ui/SizePicker";
import { dessertHref } from "@/lib/address";
import { addToCart, useCart } from "@/lib/cart";
import { countOf, totalOfCart } from "@/lib/order";
import { openCart } from "@/lib/panels";
import { priceOfStoreVariant, variantDisplayName, type StoreProduct } from "@/lib/store-types";
import css from "./range.module.css";

/** A drop of the chosen chocolate goes up into the bag. */
function dropInCart(from: Element | null, host: Element) {
  const target = document.querySelector("header [data-cart-button]");
  if (!from || !target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const x = b.left + b.width / 2 - (a.left + a.width / 2);
  const y = b.top + b.height / 2 - (a.top + a.height / 2);
  const drop = from.cloneNode(true) as HTMLElement;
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
  line: StoreProduct;
  titleId: string;
  /** Put the choices away. */
  onClose: () => void;
};

/**
 * Every chocolate a dessert comes in. Pressing one puts it in the order, which
 * can then be sent from here. It uses the same menu, prices and order as the
 * rest of the site: nothing is worked out here.
 */
export function QuickAdd({ line, titleId, onClose }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const { chocolates } = useStoreData();
  const catalog = useOrderCatalog();
  const [size, setSize] = useState<string>(line.sizes[0]?.id ?? "regular");
  const [added, setAdded] = useState<{ chocolate: string; times: number } | null>(null);
  const [fresh, setFresh] = useState(false);
  const items = useCart(catalog);
  const count = countOf(items);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const enabledVariants = line.variants.filter((v) => v.isEnabled);

  const choose = (chocolate: string, button: HTMLElement) => {
    dropInCart(button.querySelector("[data-swatch]"), button.closest("dialog") ?? document.body);
    addToCart(
      {
        slug: line.slug,
        chocolate,
        size: line.sizes.length > 0 ? size : undefined,
        extras: [],
      },
      catalog,
    );
    setAdded((last) => ({ chocolate, times: (last?.times ?? 0) + 1 }));
    setFresh(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFresh(false), 1600);
  };
  const latest = enabledVariants.find(({ optionKey }) => optionKey === added?.chocolate);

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
      {line.sizes.length > 0 && (
        <div className={css.sizes}>
          <SizePicker line={line} value={size} onChange={setSize} />
        </div>
      )}
      <ul data-choices="">
        {enabledVariants.map((variant) => {
          const just = fresh && added?.chocolate === variant.optionKey;
          const option = chocolates.find((c) => c.id === variant.chocolateId || c.id === variant.optionKey);
          const label = variantDisplayName(variant, chocolates);
          return (
            <li key={variant.optionKey}>
              <button type="button" onClick={(event) => choose(variant.optionKey, event.currentTarget)}>
                <span aria-hidden="true" data-swatch="" className={css.swatch}>
                  <Coat
                    of={variant.optionKey}
                    option={option}
                    colorPrimary={variant.colorPrimary}
                    colorSecondary={variant.colorSecondary}
                    className="size-full rounded-full"
                  />
                </span>
                <span className={css.kind}>
                  <span className="sr-only">Add </span>
                  {label}
                </span>
                <span className={css.cost}>
                  <Price amount={priceOfStoreVariant(variant, size, line.sizes)} className={just ? css.gone : ""} />
                  <span aria-hidden="true" className={just ? css.tick : css.gone}>
                    Added
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {added && items.length > 0 ? (
        <div className={css.after}>
          <button
            type="button"
            onClick={() => {
              onClose();
              openCart();
            }}
          >
            Your order: {count} {count === 1 ? "dessert" : "desserts"}, ₹{totalOfCart(items, catalog)}
          </button>
          <SendOrder
            onSend={() => {
              onClose();
              openCart();
            }}
          />
        </div>
      ) : (
        <p className={css.more}>
          <span>Tap one to add it.</span>
          <Link href={dessertHref(line.slug, undefined, line.sizes.length > 0 ? size : undefined)}>
            {line.extras.length > 0 ? "Choose extras" : "Take a closer look"}
          </Link>
        </p>
      )}
      <span role="status" className="sr-only">
        {added && latest && `${line.name}, ${variantDisplayName(latest, chocolates)} added to your order${added.times > 1 ? `. ${added.times} added so far` : ""}`}
      </span>
    </div>
  );
}
