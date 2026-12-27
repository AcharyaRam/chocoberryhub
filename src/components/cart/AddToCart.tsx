"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { addToCart } from "@/lib/cart";
import type { Choice } from "@/lib/order";

/** The dessert on the page shrinks away into the cart button. */
function fly(section: Element | null, slug: string) {
  const drawing = section?.querySelector(`[data-dessert="${slug}"]`);
  const header = document.querySelector("header");
  const target = header?.querySelector("[data-cart-button]");
  if (!drawing || !header || !target) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const from = drawing.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  // The header may still be on its way down, so aim for where it will rest.
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.top - header.getBoundingClientRect().top + to.height / 2 - (from.top + from.height / 2);
  const small = 34 / Math.max(from.width, from.height);

  const copy = drawing.cloneNode(true) as SVGElement;
  copy.querySelectorAll(".pour, .trail, .land").forEach((part) => {
    part.classList.remove("pour", "trail", "land");
  });
  copy.style.cssText = `position:fixed;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;z-index:40;pointer-events:none;will-change:transform`;
  document.body.append(copy);
  copy
    .animate(
      [
        { transform: "none", easing: "cubic-bezier(0.3, 0, 0.6, 1)" },
        { transform: `translate(${x * 0.35}px, ${Math.min(y * 0.8, -40)}px) scale(0.5)`, offset: 0.5, easing: "cubic-bezier(0.4, 0, 0.7, 1)" },
        { transform: `translate(${x}px, ${y}px) scale(${small})` },
      ],
      { duration: 720 },
    )
    .finished.finally(() => copy.remove());
}

export function AddToCart({ choice, className }: { choice: Choice; className?: string }) {
  const [added, setAdded] = useState(0);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <>
      <Button
        className={className}
        onClick={(event) => {
          fly(event.currentTarget.closest("section"), choice.slug);
          addToCart(choice);
          setAdded((times) => times + 1);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setAdded(0), 1800);
        }}
      >
        {/* Both labels are laid out, so the button never changes width. */}
        <span className="grid *:col-start-1 *:row-start-1">
          <span className={added ? "invisible" : ""}>Add to cart</span>
          <span aria-hidden="true" className={added ? "" : "invisible"}>
            Added
          </span>
        </span>
      </Button>
      <span role="status" className="sr-only">
        {added > 0 && `Added to your cart${added > 1 ? ` ${added} times` : ""}`}
      </span>
    </>
  );
}
