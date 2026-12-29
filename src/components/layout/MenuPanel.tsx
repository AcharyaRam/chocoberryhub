"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Underline } from "@/components/brand/Doodles";
import { EmblemMarks, EmblemShape } from "@/components/brand/Emblem";
import { Call, Instagram } from "@/components/brand/Icons";
import { useStoreData } from "@/components/layout/StoreProvider";
import { PouringPanel, type Panel } from "@/components/ui/PouringPanel";
import { places } from "@/data/places";
import { openCart, registerPanel } from "@/lib/panels";
import { toTop } from "@/lib/scroll";
import { buildCallUrl, spokenPhoneNumber } from "@/lib/store-types";
import css from "./menu-panel.module.css";
import { CartPill, HomePill, MenuPill } from "./Pills";
import pills from "./pills.module.css";

/** The site's menu. One sheet of chocolate covers the whole screen, then the names rise one after another. */
export function MenuPanel() {
  const { settings } = useStoreData();
  const panelRef = useRef<Panel>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const here = path.startsWith("/desserts") ? "/desserts" : path;
  const close = () => panelRef.current?.close();
  const leaveFor = (href: string) => {
    close();
    if (href === "/" && path === "/") toTop();
  };
  const cart = () => {
    close();
    openCart();
  };

  useEffect(
    () =>
      registerPanel("menu", () => {
        // The button starts in the colour it had on the page, and turns from there.
        const button = document.querySelector("header [aria-haspopup]:last-child");
        if (button && barRef.current) {
          const { backgroundColor, color } = getComputedStyle(button);
          barRef.current.style.setProperty("--was", backgroundColor);
          barRef.current.style.setProperty("--was-text", color);
        }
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
        <div ref={barRef} className={pills.bar}>
          <HomePill onClick={close} />
          <div className={pills.right}>
            <CartPill onClick={cart} />
            <MenuPill onClick={close} open />
          </div>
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
                <Link data-rise="name" href={href} onClick={() => leaveFor(href)} aria-current={href === here ? "page" : undefined}>
                  <span>{name}</span>
                  {href === here && <Underline className={css.here} order={2} />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div data-rise className={css.contact}>
          <p>{settings.hoursLabel}</p>
          <ul>
            {settings.makers.map(({ name, phone }) => (
              <li key={`${name}-${phone}`}>
                <a href={buildCallUrl(phone)}>
                  <Call className={css.icon} />
                  <span>
                    {name} <span className={css.whole}>{spokenPhoneNumber(phone)}</span>
                  </span>
                </a>
              </li>
            ))}
            <li>
              <a href={settings.instagramUrl} target="_blank" rel="noopener">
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
