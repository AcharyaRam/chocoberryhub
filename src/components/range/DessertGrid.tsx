"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Arrow, Heart } from "@/components/brand/Doodles";
import { useStoreData } from "@/components/layout/StoreProvider";
import { onOpening } from "@/components/opening/intro";
import berry from "@/components/opening/pictures/berry-small.webp";
import { ButtonLink } from "@/components/ui/Button";
import { dessertHref } from "@/lib/address";
import { resolveProductCardImage } from "@/lib/static-images";
import { startingPriceOfProduct, variantDisplayName, type StoreProduct } from "@/lib/store-types";
import { arrive } from "./arrive";
import { ChoicesSheet } from "./ChoicesSheet";
import { QuickAdd } from "./QuickAdd";
import css from "./range.module.css";
import { warmSections } from "./warm";

/** Room for the choices inside the tile itself. Otherwise they come up from below. */
const ROOMY = "(min-width: 1060px) and (min-height: 680px)";

/**
 * The dessert of the opening goes under the chocolate in the middle of the page, so
 * it comes out in the middle box of the first row. Where there is one box to a
 * row it is the first (see range.module.css). The rest keep the configured order.
 */
const LANDS = "strawberry-in-glass";

type Open = { slug: string; how: "tile" | "sheet"; closing?: boolean };

type TileProps = {
  line: StoreProduct;
  open: Open | null;
  onOpen: () => void;
  onClose: () => void;
  onClosed: () => void;
};

function Tile({ line, open, onOpen, onClose, onClosed }: TileProps) {
  const titleId = useId();
  const { chocolates } = useStoreData();
  const plus = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const image = resolveProductCardImage(line);
  const firstVariant = line.variants.find((v) => v.isEnabled) ?? line.variants[0];
  const shownName =
    line.kind !== "fruit" && firstVariant ? variantDisplayName(firstVariant, chocolates).toLowerCase() : "";
  const { from, varies } = startingPriceOfProduct(line);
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
            alt={`${line.name}${shownName ? ` in ${shownName}` : ""}`}
          />
          {line.slug === LANDS && <canvas aria-hidden="true" />}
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

/** Featured available desserts, in equal boxes on the chocolate. */
export function DessertGrid() {
  const { products, content } = useStoreData();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Open | null>(null);

  const tiles = useMemo(() => {
    const featured = products.filter((p) => p.isAvailable && p.isFeatured);
    const list = featured.length > 0 ? featured : products.filter((p) => p.isAvailable);
    const glassIndex = list.findIndex((p) => p.slug === LANDS);
    if (glassIndex >= 0 && list.length >= 2) {
      const tiles = list.filter(({ slug }) => slug !== LANDS);
      tiles.splice(1, 0, list[glassIndex]);
      return tiles;
    }
    return list;
  }, [products]);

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
  }, [tiles.length]);

  // Once the opening is ready, get these sections ready too.
  useEffect(() => {
    let wanted = true;
    let begun = false;
    const stop = onOpening((amount) => {
      const section = root.current;
      if (amount < 1 || begun || !section || document.documentElement.dataset.light) return;
      begun = true;
      const below: Element[] = [...document.querySelectorAll('[data-name="pure"]')];
      for (let next = section.previousElementSibling; next; next = next.nextElementSibling) below.push(next);
      const footer = document.querySelector("footer");
      if (footer) below.push(footer);
      void warmSections(below as HTMLElement[], () => wanted);
    });
    return () => {
      wanted = false;
      stop();
    };
  }, []);

  const sheet = open?.how === "sheet" ? tiles.find((line) => line.slug === open.slug) : undefined;
  const headingParts = (content.dessertsHeading || "Our eight desserts.").trim().split(/\s+/);
  const lastWord = headingParts.length > 1 ? headingParts.pop() : "";
  const leadingWords = headingParts.join(" ");

  return (
    <section ref={root} id="desserts" data-ground="chocolate" className={css.desserts}>
      <h2 className={css.head}>
        <span>{leadingWords || "Our eight"}</span>{" "}
        {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
        <img src={berry.src} width={berry.width} height={berry.height} alt="" loading="lazy" decoding="async" />
        <span>{lastWord || "desserts."}</span>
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
      <p className={css.on}>
        <ButtonLink href="/desserts">See every price</ButtonLink>
      </p>
      <p className={css.every}>
        <Heart className={css.everyHeart} order={1} />
        <span>{content.dessertsTagline || "Because every bite is a little piece of happiness."}</span>
      </p>
      {sheet && <ChoicesSheet key={sheet.slug} line={sheet} closing={open?.closing ?? false} onClose={close} onClosed={closed} />}
    </section>
  );
}
