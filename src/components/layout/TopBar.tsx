"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { openCart, openMenu } from "@/lib/panels";
import { CartPill, HomePill, MenuPill } from "./Pills";
import css from "./pills.module.css";

/**
 * Cart, logo and menu, in the same three places on every page and every
 * screen. The one logo is large and bare on the opening, and takes its cream
 * ground as soon as the page moves under it.
 */
export function TopBar() {
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const large = path === "/";

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const update = () => {
      const past = String(!large || window.scrollY > window.innerHeight * 0.12);
      if (bar.dataset.past !== past) bar.dataset.past = past;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [large]);

  return (
    <header ref={ref} className={css.bar} data-ground="pink" data-past={!large} data-over={path.startsWith("/menu/") ? "dessert" : undefined}>
      <HomePill />
      <CartPill onClick={openCart} data-cart-button="" />
      <MenuPill onClick={openMenu} />
    </header>
  );
}
