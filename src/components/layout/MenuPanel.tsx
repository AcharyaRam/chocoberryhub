"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Underline } from "@/components/brand/Doodles";
import { EmblemMarks, EmblemShape } from "@/components/brand/Emblem";
import { Call, Instagram } from "@/components/brand/Icons";
import { PouringPanel, type Panel } from "@/components/ui/PouringPanel";
import { callUrl, instagramUrl, spokenPhone, stall } from "@/data/stall";
import { openCart, openParty, registerPanel } from "@/lib/panels";
import { toTop } from "@/lib/scroll";
import css from "./menu-panel.module.css";
import { CartPill, HomePill, MenuPill } from "./Pills";
import pills from "./pills.module.css";

/** Where to go on this website. The dishes and their prices are on /menu. */
const places = [
  { name: "Home", href: "/" },
  { name: "Desserts", href: "/menu" },
  { name: "Makers", href: "/#makers" },
  { name: "Parties" },
  { name: "Find us", href: "/#visit" },
];

/** The site's menu. One sheet of chocolate covers the whole screen, then the names rise one after another. */
export function MenuPanel() {
  const panelRef = useRef<Panel>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const here = path.startsWith("/menu") ? "/menu" : path;
  const close = () => panelRef.current?.close();
  const leaveFor = (href: string) => {
    close();
    if (href === "/" && path === "/") toTop();
  };
  const cart = () => {
    close();
    openCart();
  };
  const party = () => {
    close();
    openParty();
  };

  useEffect(
    () =>
      registerPanel("menu", () => {
        // On the opening the logo is still large and bare, and has to take its cream ground here.
        const past = document.querySelector<HTMLElement>("header[data-past]")?.dataset.past;
        if (barRef.current) barRef.current.dataset.past = past;
        panelRef.current?.open();
      }),
    [],
  );

  return (
    <PouringPanel
      ref={panelRef}
      label="Menu"
      ground="chocolate"
      color="var(--color-chocolate)"
      bar={
        <div ref={barRef} className={pills.bar} data-inside="">
          <HomePill onClick={close} />
          <CartPill onClick={cart} />
          <MenuPill onClick={close} open />
        </div>
      }
      print={
        <svg viewBox="0 0 200 250" className={css.emblem}>
          <g fill="var(--color-coat-milk)" opacity="0.42">
            <EmblemShape />
          </g>
          <EmblemMarks color="var(--color-chocolate)" />
        </svg>
      }
    >
      <div id="site-menu" className={css.panel}>
        <nav aria-label="Website" className={css.places}>
          <ul>
            {places.map(({ name, href }) => (
              <li key={name}>
                {href ? (
                  <Link data-rise="name" href={href} onClick={() => leaveFor(href)} aria-current={href === here ? "page" : undefined}>
                    <span>{name}</span>
                    {href === here && <Underline className={css.here} order={2} />}
                  </Link>
                ) : (
                  <button data-rise="name" type="button" aria-haspopup="dialog" onClick={party}>
                    <span>{name}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div data-rise className={css.contact}>
          <p>{stall.hours}</p>
          <ul>
            {stall.makers.map(({ name, phone }) => (
              <li key={phone}>
                <a href={callUrl(phone)}>
                  <Call className={css.icon} />
                  <span>
                    {name} <span className={css.whole}>{spokenPhone(phone)}</span>
                  </span>
                </a>
              </li>
            ))}
            <li>
              <a href={instagramUrl} target="_blank" rel="noopener">
                <Instagram className={css.icon} />
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>
    </PouringPanel>
  );
}
