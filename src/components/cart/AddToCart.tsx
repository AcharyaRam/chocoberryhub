"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { addToCart, useCart } from "@/lib/cart";
import { keyOf, type Choice } from "@/lib/order";
import { openCart } from "@/lib/panels";

/** The dessert on the page is lifted over the bag and dropped in. */
function fly(section: Element | null, slug: string) {
  const dessert = section?.querySelector(`[data-dessert="${slug}"]`);
  const header = document.querySelector("header");
  const target = header?.querySelector("[data-cart-button]");
  if (!dessert || !header || !target) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const from = dessert.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  // The header may still be on its way down, so aim for where it will rest.
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.top - header.getBoundingClientRect().top + to.height / 2 - (from.top + from.height / 2);
  const small = 34 / Math.max(from.width, from.height);

  const copy = dessert.cloneNode(true) as HTMLElement;
  // As it looks now: nothing in the copy pours or lands again.
  copy.querySelectorAll('[data-pour="under"]').forEach((part) => part.remove());
  copy.querySelectorAll<HTMLElement>("*").forEach((part) => {
    part.style.animation = "none";
  });
  copy.style.cssText = `position:fixed;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;z-index:40;pointer-events:none;will-change:transform`;
  copy.setAttribute("aria-hidden", "true");
  document.body.append(copy);
  copy
    .animate(
      [
        { transform: "none", easing: "cubic-bezier(0.3, 0, 0.4, 1)" },
        { transform: `translate(${x}px, ${y - 26}px) scale(${small * 2.6}) rotate(-8deg)`, offset: 0.66, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)" },
        { transform: `translate(${x}px, ${y}px) scale(${small * 0.7})` },
      ],
      { duration: 780 },
    )
    .finished.finally(() => {
      copy.remove();
      target.animate([{ scale: 1 }, { scale: 1.2 }, { scale: 0.95 }, { scale: 1 }], { duration: 360, easing: "ease-out" });
    });
}

/** Adds what is chosen. Then the same button leads on to the order, until something else is chosen. */
export function AddToCart({ choice, className }: { choice: Choice; className?: string }) {
  const key = keyOf(choice);
  const items = useCart();
  const [last, setLast] = useState<{ key: string; fresh: boolean } | null>(null);
  const added = last?.key === key && items.some((item) => keyOf(item) === key) ? last : null;
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const showing = !added ? "add" : added.fresh ? "added" : "see";
  const shown = (label: typeof showing) => (showing === label ? "" : "invisible");
  return (
    <>
      <Button
        className={className}
        aria-haspopup={added ? "dialog" : undefined}
        onClick={(event) => {
          if (added) return openCart();
          fly(event.currentTarget.closest("section"), choice.slug);
          addToCart(choice);
          setLast({ key, fresh: true });
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setLast({ key, fresh: false }), 1300);
        }}
      >
        {/* All labels are laid out, so the button never changes width. */}
        <span className="grid *:col-start-1 *:row-start-1">
          <span className={shown("add")}>Add to order</span>
          <span aria-hidden="true" className={shown("added")}>
            Added
          </span>
          <span className={shown("see")}>See your order</span>
        </span>
      </Button>
      <span role="status" className="sr-only">
        {added && "Added to your order"}
      </span>
    </>
  );
}
