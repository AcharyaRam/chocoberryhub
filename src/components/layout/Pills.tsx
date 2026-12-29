"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { useCart } from "@/lib/cart";
import { countOf } from "@/lib/order";
import { toTop } from "@/lib/scroll";
import css from "./pills.module.css";

/** The three buttons over the page, the same in the bar and in the open menu. */
export function HomePill({ onClick }: { onClick?: () => void }) {
  const atHome = usePathname() === "/";
  const go = () => {
    onClick?.();
    if (atHome) toTop();
  };
  return (
    <Link href="/" onClick={go} className={`${css.pill} ${css.home}`}>
      <Logo />
    </Link>
  );
}

export function CartPill({ onClick, ...rest }: { onClick: () => void; "data-cart-button"?: string }) {
  const count = countOf(useCart());
  return (
    <button
      type="button"
      {...rest}
      className={css.pill}
      aria-haspopup="dialog"
      aria-label={count === 0 ? "Your order, empty" : `Your order, ${count} ${count === 1 ? "item" : "items"}`}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 8H19.5L18.3 21H5.7Z" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M8.5 10.5V6.5C8.5 4.3 10 3 12 3S15.5 4.3 15.5 6.5V10.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      {count > 0 && <span key={count}>{count}</span>}
    </button>
  );
}

/** Reads Menu on the page and Close in the open menu, where the one word rolls over into the other. */
export function MenuPill({ onClick, open }: { onClick: () => void; open?: boolean }) {
  return (
    <button type="button" aria-haspopup={open ? undefined : "dialog"} className={`${css.pill} ${css.menu}`} onClick={onClick}>
      <span className={css.roll}>
        <span aria-hidden={open}>Menu</span>
        {open && <span>Close</span>}
      </span>
    </button>
  );
}
