"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { stall } from "@/data/stall";
import { countOf } from "@/lib/order";
import { onAdded, useCart } from "@/lib/cart";
import { openCart, openMenu } from "@/lib/panels";

/**
 * Steps aside while you scroll down, so it never covers a headline, and comes
 * back when you scroll up. Its colours follow the section beneath it. A section
 * can mark itself `data-pouring` while drips cross the top of the screen, where
 * no one text colour would be readable; the header waits until they have passed.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const path = usePathname();
  const count = countOf(useCart());

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let last = window.scrollY;
    let goingDown = false;
    let collectUntil = 0;
    let timer = 0;

    const matchSection = () => {
      let pouring = false;
      for (const section of document.querySelectorAll<HTMLElement>("main > [data-ground], footer[data-ground]")) {
        const box = section.getBoundingClientRect();
        if (box.top > 40 || box.bottom <= 40) continue;
        header.dataset.ground = section.dataset.ground;
        pouring = section.dataset.pouring === "true";
        // A solid ground keeps it readable over desserts. The opening is left bare.
        header.dataset.solid = String(section.dataset.bare === undefined && window.scrollY > 0);
      }
      header.dataset.away = String((goingDown || pouring) && performance.now() > collectUntil);
    };

    const update = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6 || y < 80) {
        goingDown = y > 80 && y > last;
        last = y;
      }
      matchSection();
    };

    const sections = new MutationObserver(matchSection);
    // Pages you left stay in the document, hidden, so there can be several.
    for (const main of document.querySelectorAll("main")) {
      sections.observe(main, {
        subtree: true,
        attributeFilter: ["data-ground", "data-pouring"],
      });
    }

    // Comes back for a moment to collect whatever was just added.
    const stopCollecting = onAdded(() => {
      collectUntil = performance.now() + 2400;
      window.clearTimeout(timer);
      timer = window.setTimeout(matchSection, 2450);
      matchSection();
    });

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      sections.disconnect();
      stopCollecting();
      window.clearTimeout(timer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [path]);

  const visitLook =
    "mr-3 hidden min-h-12 items-center text-lg leading-none font-medium underline-offset-6 hover:underline sm:flex";

  return (
    <header
      ref={ref}
      data-ground="pink"
      data-away="false"
      className="gutter fixed inset-x-0 top-0 z-30 flex h-19 items-center justify-between gap-3 text-chocolate sm:gap-6 transition-[translate,color,background-color] duration-500 ease-pour not-has-focus-visible:data-[away=true]:-translate-y-full data-[ground=berry]:text-cream data-[ground=chocolate]:text-cream data-[solid=true]:bg-pink data-[solid=true]:data-[ground=berry]:bg-berry data-[solid=true]:data-[ground=chocolate]:bg-chocolate"
    >
      <Link
        href="/"
        className="-mx-2 flex min-h-12 items-center px-2 text-xl leading-none font-extrabold whitespace-nowrap max-[25rem]:w-min max-[25rem]:leading-[0.95] max-[25rem]:whitespace-normal"
      >
        ChocoBerry Hub
      </Link>
      <div className="flex items-center gap-2.5">
        {path === "/" ? (
          <a href="#visit" className={visitLook}>
            {stall.hours}
          </a>
        ) : (
          <Link href="/#visit" className={visitLook}>
            {stall.hours}
          </Link>
        )}
        <Button
          kind="quiet"
          data-cart-button=""
          className="min-h-12! gap-1.5 px-3.5! sm:gap-2 sm:px-4!"
          aria-haspopup="dialog"
          aria-label={count === 0 ? "Cart, empty" : `Cart, ${count} ${count === 1 ? "item" : "items"}`}
          onClick={openCart}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="-mt-0.5 size-6">
            <path d="M4.5 8H19.5L18.3 21H5.7Z" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M8.5 10.5V6.5C8.5 4.3 10 3 12 3S15.5 4.3 15.5 6.5V10.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          {count > 0 && (
            <span key={count} className="arrive text-xl tabular-nums">
              {count}
            </span>
          )}
        </Button>
        <Button className="min-h-12! px-5! sm:px-6!" aria-haspopup="dialog" onClick={openMenu}>
          Menu
        </Button>
      </div>
    </header>
  );
}
