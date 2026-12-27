"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { stall } from "@/data/stall";
import { openMenu } from "@/lib/menuPanel";

/**
 * Steps aside while you scroll down, so it never covers a headline, and comes
 * back when you scroll up. Its colours follow the section beneath it. A section
 * can mark itself `data-pouring` while drips cross the top of the screen, where
 * no one text colour would be readable; the header waits until they have passed.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = ref.current;
    if (!header) return;
    let last = window.scrollY;
    let goingDown = false;

    const matchSection = () => {
      let pouring = false;
      let index = 0;
      for (const section of document.querySelectorAll<HTMLElement>("main > [data-ground], footer[data-ground]")) {
        const box = section.getBoundingClientRect();
        index += 1;
        if (box.top > 40 || box.bottom <= 40) continue;
        header.dataset.ground = section.dataset.ground;
        pouring = section.dataset.pouring === "true";
        // Past the opening it gets a solid ground, to stay readable over desserts.
        header.dataset.solid = String(index > 1);
      }
      header.dataset.away = String(goingDown || pouring);
    };

    const update = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 6 || y < 80) {
        goingDown = y > 80 && y > last;
        last = y;
      }
      matchSection();
    };

    const main = document.querySelector("main");
    const sections = new MutationObserver(matchSection);
    if (main) {
      sections.observe(main, {
        subtree: true,
        attributeFilter: ["data-ground", "data-pouring"],
      });
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      sections.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header
      ref={ref}
      data-ground="pink"
      data-away="false"
      className="gutter fixed inset-x-0 top-0 z-30 flex h-19 items-center justify-between gap-6 text-chocolate transition-[translate,color,background-color] duration-500 ease-pour not-has-focus-visible:data-[away=true]:-translate-y-full data-[ground=berry]:text-cream data-[ground=chocolate]:text-cream data-[solid=true]:bg-pink data-[solid=true]:data-[ground=berry]:bg-berry data-[solid=true]:data-[ground=chocolate]:bg-chocolate"
    >
      <Link
        href="/"
        className="-mx-2 flex min-h-12 items-center px-2 text-xl leading-none font-extrabold whitespace-nowrap"
      >
        ChocoBerry Hub
      </Link>
      <div className="flex items-center gap-6">
        <a href="#visit" className="flex min-h-12 items-center text-lg leading-none font-medium underline-offset-6 hover:underline">
          <span className="sm:hidden">Visit</span>
          <span className="hidden sm:inline">{stall.hours}</span>
        </a>
        <Button className="min-h-12! px-6!" aria-haspopup="dialog" onClick={openMenu}>
          Menu
        </Button>
      </div>
    </header>
  );
}
