"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Arrow, Burst, Heart, Underline } from "@/components/brand/Doodles";
import { ButtonLink } from "@/components/ui/Button";
import { chocolateNames, menu, startingPrice, type ProductLine } from "@/data/menu";
import { dessertHref } from "@/lib/address";
import { onOpening } from "@/components/opening/intro";
import berry from "@/components/opening/pictures/berry-small.webp";
import { arrive } from "./arrive";
import { ChoicesSheet } from "./ChoicesSheet";
import { pictures, placeholder } from "./pictures";
import { QuickAdd } from "./QuickAdd";
import css from "./range.module.css";
import { warmSections } from "./warm";

/** Room for the choices inside the tile itself. Otherwise they come up from below. */
const ROOMY = "(min-width: 1060px) and (min-height: 680px)";

/**
 * The dessert of the opening goes under the chocolate in the middle of the page, so
 * it comes out in the middle box of the first row. Where there is one box to a
 * row it is the first (see range.module.css). The rest keep the order of the menu.
 */
const LANDS = "strawberry-in-glass";
const tiles = menu.filter(({ slug }) => slug !== LANDS);
tiles.splice(1, 0, ...menu.filter(({ slug }) => slug === LANDS));

type Open = { slug: string; how: "tile" | "sheet"; closing?: boolean };

type TileProps = {
  line: ProductLine;
  open: Open | null;
  onOpen: () => void;
  onClose: () => void;
  onClosed: () => void;
};

function Tile({ line, open, onOpen, onClose, onClosed }: TileProps) {
  const titleId = useId();
  const plus = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { image, shown } = pictures[line.slug];
  const { from, varies } = startingPrice(line);
  const inTile = open?.how === "tile";

  // To the first chocolate, and back to the plus afterwards, unless the visitor
  // has already gone on to something else.
  const wasOpen = useRef(false);
  const isOpen = open !== null;
  useEffect(() => {
    if (inTile) panel.current?.querySelector<HTMLElement>("[data-choices] button")?.focus({ preventScroll: true });
    if (!isOpen && wasOpen.current && document.activeElement === document.body) plus.current?.focus({ preventScroll: true });
    wasOpen.current = isOpen;
  }, [inTile, isOpen]);

  return (
    <li className={css.tile} data-line={line.slug} data-kind={line.kind} data-ground="pink" data-open={inTile}>
      <div className={css.face} inert={inTile}>
        <div className={css.picture} data-picture="">
          {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
          <img
            // Before src: a copy made by warmSections would otherwise fetch it at once.
            loading="lazy"
            decoding="async"
            src={image.src}
            width={image.width}
            height={image.height}
            alt={`${line.name}${shown ? ` in ${chocolateNames[shown].toLowerCase()}` : ""}`}
          />
          {line.slug === LANDS && <canvas aria-hidden="true" />}
          {placeholder && (
            <p className={css.tape}>Placeholder</p>
          )}
        </div>
        <div className={css.foot}>
          <h3>
            <Link href={dessertHref(line.slug)}>{line.name}</Link>
          </h3>
          <p className={css.price}>
            {varies && <small>from</small>} ₹{from}
          </p>
          <button
            ref={plus}
            type="button"
            className={`dip ${css.plus}`}
            aria-label={`Add ${line.name}: choose a chocolate`}
            aria-expanded={isOpen}
            onClick={onOpen}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3V21M3 12H21" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      {inTile && (
        <div
          ref={panel}
          role="group"
          aria-labelledby={titleId}
          className={css.panel}
          data-closing={open.closing ?? false}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            onClose();
          }}
          onBlur={(event) => {
            const next = event.relatedTarget;
            if (next && !event.currentTarget.contains(next)) onClose();
          }}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget && open.closing) onClosed();
          }}
        >
          <QuickAdd line={line} titleId={titleId} onClose={onClose} />
        </div>
      )}
    </li>
  );
}

/** Chocolate and nothing else, between the opening and the desserts, until there is something for it. */
export function Blank() {
  return <div data-ground="chocolate" className={css.blank} aria-hidden="true" />;
}

/** All eight desserts, in equal boxes on the chocolate. */
export function DessertGrid() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Open | null>(null);

  const close = useCallback(() => setOpen((now) => now && { ...now, closing: true }), []);
  const closed = useCallback(() => setOpen((now) => (now?.closing ? null : now)), []);

  // Pressing anywhere else puts the choices away.
  const slug = open?.how === "tile" ? open.slug : null;
  useEffect(() => {
    if (!slug) return;
    const away = (event: PointerEvent) => {
      const tile = (event.target as Element).closest?.<HTMLElement>("[data-line]");
      if (tile?.dataset.line !== slug) close();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [slug, close]);

  useEffect(() => {
    const section = root.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    return arrive(section);
  }, []);

  // Once the opening is ready, get these sections ready too.
  useEffect(() => {
    let wanted = true;
    let begun = false;
    const stop = onOpening((amount) => {
      const section = root.current;
      if (amount < 1 || begun || !section || document.documentElement.dataset.light) return;
      begun = true;
      const below: Element[] = [...document.querySelectorAll('[data-name="pure"]')];
      for (let next: Element | null = section; next; next = next.nextElementSibling) below.push(next);
      const footer = document.querySelector("footer");
      if (footer) below.push(footer);
      void warmSections(below as HTMLElement[], () => wanted);
    });
    return () => {
      wanted = false;
      stop();
    };
  }, []);

  const sheet = open?.how === "sheet" ? menu.find((line) => line.slug === open.slug) : undefined;

  return (
    <section ref={root} id="desserts" data-ground="chocolate" className={css.desserts}>
      <p className={css.note}>
        More strawberries,
        <br />
        more happiness
        <Underline className={css.noteLine} order={1} />
        <Heart className={css.noteHeart} order={2} />
        <Burst className={css.noteBurst} order={3} />
      </p>
      <h2 className={css.head}>
        <span>Our eight</span>{" "}
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
        <img src={berry.src} width={berry.width} height={berry.height} alt="" loading="lazy" decoding="async" />
        <span>desserts.</span>
      </h2>
      <ul className={css.grid}>
        {tiles.map((line) => (
          <Tile
            key={line.slug}
            line={line}
            open={open?.slug === line.slug ? open : null}
            onOpen={() => setOpen({ slug: line.slug, how: window.matchMedia(ROOMY).matches ? "tile" : "sheet" })}
            onClose={close}
            onClosed={closed}
          />
        ))}
        {/* Fills the last row where there are three to a row. Elsewhere there is a button below. */}
        <li className={css.last}>
          <Link href="/desserts">
            <span className={css.lastWords}>
              See
              <br />
              every
              <br />
              price
            </span>
            <span className={css.lastFoot}>
              All desserts, all chocolates
              <Arrow className={css.lastArrow} order={0} />
            </span>
          </Link>
        </li>
      </ul>
      {placeholder && (
        <p className={css.honest}>
          These pictures are placeholders, not photographs. Photographs of the real desserts will replace them.
        </p>
      )}
      <p className={css.on}>
        <ButtonLink href="/desserts">See every price</ButtonLink>
      </p>
      <p className={css.every}>
        <Heart className={css.everyHeart} order={1} />
        <span>Because every bite is</span> <span>a little piece of happiness.</span>
      </p>
      {sheet && <ChoicesSheet key={sheet.slug} line={sheet} closing={open?.closing ?? false} onClose={close} onClosed={closed} />}
    </section>
  );
}
