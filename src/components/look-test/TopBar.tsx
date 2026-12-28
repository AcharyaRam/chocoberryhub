"use client";

import { countOf } from "@/lib/order";
import { useCart } from "@/lib/cart";
import { openCart, openMenu } from "@/lib/panels";
import css from "./look.module.css";

/** Cart and menu, always in reach. They open the site's own panels. */
export function TopBar() {
  const count = countOf(useCart());
  return (
    <header className={css.bar} data-ground="pink">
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
      <button type="button" className={`${css.pill} ${css.menuPill}`} aria-haspopup="dialog" onClick={openMenu}>
        Menu
      </button>
    </header>
  );
}
