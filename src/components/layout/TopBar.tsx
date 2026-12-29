"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { openCart, openMenu } from "@/lib/panels";
import { CartPill, HomePill, MenuPill } from "./Pills";
import css from "./pills.module.css";

/** The colour of the section now passing under the bar. */
function groundAt(y: number) {
  // Next.js keeps pages that were left, hidden: only one main has a size.
  // The still opening is several posters below one another, each with its own colour.
  const parts = [...document.querySelectorAll<HTMLElement>('main > *, main > [data-simple="true"] [data-ground], footer')];
  // The last one, because a section that slides over another comes after it.
  const under = parts.findLast((part) => {
    const box = part.getBoundingClientRect();
    return box.height > 0 && box.top <= y && box.bottom > y;
  });
  return under?.dataset.ground ?? under?.querySelector<HTMLElement>("[data-ground]")?.dataset.ground;
}

/**
 * The logo at the left, the order and the menu side by side at the right. On
 * every page and every screen they stay exactly where they are: nothing moves
 * or changes size. Only the menu button takes the colour that shows on the
 * section below it.
 */
export function TopBar() {
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let checked = -1000;
    let settled = 0;
    const paint = () => {
      checked = window.scrollY;
      const box = bar.getBoundingClientRect();
      const ground = groundAt(box.top + box.height / 2);
      if (ground && bar.dataset.ground !== ground) bar.dataset.ground = ground;
    };
    const onScroll = () => {
      if (Math.abs(window.scrollY - checked) > 24) paint();
      window.clearTimeout(settled);
      settled = window.setTimeout(paint, 120);
    };
    paint();
    // A section can change colour where it stands: the opening, and a dessert in another chocolate.
    const recoloured = new MutationObserver(paint);
    document.querySelectorAll("main").forEach((main) => recoloured.observe(main, { attributeFilter: ["data-ground"], subtree: true }));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", paint);
    return () => {
      window.clearTimeout(settled);
      recoloured.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", paint);
    };
  }, [path]);

  return (
    <header ref={ref} className={css.bar} data-ground="pink">
      <HomePill />
      <div className={css.right}>
        <CartPill onClick={openCart} data-cart-button="" />
        <MenuPill onClick={openMenu} />
      </div>
    </header>
  );
}
