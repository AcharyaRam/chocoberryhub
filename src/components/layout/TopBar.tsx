"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { useCart } from "@/lib/cart";
import { countOf } from "@/lib/order";
import { openCart, openMenu } from "@/lib/panels";
import css from "./pills.module.css";

/**
 * Cart and menu, always in reach, each on a ground of its own so they can be
 * read over anything. The logo joins them, on the home page only once the large
 * one has gone by.
 */
export function TopBar() {
  const ref = useRef<HTMLElement>(null);
  const count = countOf(useCart());
  const path = usePathname();
  const largeLogo = path === "/" || path === "/look-test/home";

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const update = () => {
      const past = String(!largeLogo || window.scrollY > window.innerHeight * 0.7);
      if (bar.dataset.past !== past) bar.dataset.past = past;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [largeLogo]);

  return (
    <header ref={ref} className={css.bar} data-ground="pink" data-past={!largeLogo} data-over={path.startsWith("/menu/") ? "dessert" : undefined}>
      <Link href="/" className={`${css.pill} ${css.home}`}>
        <Logo />
      </Link>
      <button
        type="button"
        data-cart-button=""
        className={css.pill}
        aria-haspopup="dialog"
        aria-label={count === 0 ? "Cart, empty" : `Cart, ${count} ${count === 1 ? "item" : "items"}`}
        onClick={openCart}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.5 8H19.5L18.3 21H5.7Z" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M8.5 10.5V6.5C8.5 4.3 10 3 12 3S15.5 4.3 15.5 6.5V10.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        {count > 0 && <span key={count}>{count}</span>}
      </button>
      <button type="button" className={`${css.pill} ${css.menu}`} aria-haspopup="dialog" onClick={openMenu}>
        Menu
      </button>
    </header>
  );
}
