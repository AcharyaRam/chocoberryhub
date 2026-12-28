"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Blot, Burst, Heart, Underline } from "@/components/brand/Doodles";
import { swatches } from "@/components/ui/ChocolatePicker";
import { chocolateNames, menu, startingPrice, type ProductLine } from "@/data/menu";
import { dessertHref } from "@/lib/address";
import { holdScroll } from "@/lib/scroll";
import { onOpening } from "@/components/opening/intro";
import { pictures, placeholder } from "./pictures";
import { QuickAdd } from "./QuickAdd";
import css from "./range.module.css";
import { warmSections } from "./warm";

/** Room for the choices inside the tile itself. Otherwise they come up from below. */
const ROOMY = "(min-aspect-ratio: 5/4) and (min-width: 1000px) and (min-height: 561px)";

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
      <div className={css.paper} />
      <div className={css.face} inert={inTile}>
        <div className={css.picture}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
          <img
            // Before src: a copy made by warmSections would otherwise fetch it at once.
            loading="lazy"
            decoding="async"
            src={image.src}
            width={image.width}
            height={image.height}
            alt={`${line.name}${shown ? ` in ${chocolateNames[shown].toLowerCase()}` : ""}, as pictured on the printed menu`}
          />
        </div>
        {placeholder && (
          <p className={css.tape}>
            <b>Placeholder</b> {shown ? `${chocolateNames[shown]} shown` : "Menu picture"}
          </p>
        )}
        <div className={css.words}>
          <h3>
            <Link href={dessertHref(line.slug)}>{line.name}</Link>
          </h3>
          <p className={css.price}>
            <Blot>
              {varies && <small>from</small>} ₹{from}
            </Blot>
          </p>
          <p className={css.dots}>
            <span className="sr-only">
              Comes in {line.variants.length} chocolates
            </span>
            {line.variants.map(({ chocolate }) => (
              <span key={chocolate} aria-hidden="true" style={{ background: swatches[chocolate] }} />
            ))}
          </p>
        </div>
        <button
          ref={plus}
          type="button"
          className={`dip ${css.plus}`}
          aria-label={`Add ${line.name}: choose a chocolate`}
          aria-expanded={isOpen}
          onClick={onOpen}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          </svg>
        </button>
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

/** The same choices for phones and tablets, up from the bottom of the screen. */
function Sheet({ line, closing, onClose, onClosed }: { line: ProductLine; closing: boolean; onClose: () => void; onClosed: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const release = holdScroll();
    window.addEventListener("popstate", onClose);
    return () => {
      window.removeEventListener("popstate", onClose);
      release();
      dialog.close();
    };
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-ground="pink"
      data-lenis-prevent=""
      data-closing={closing}
      className={css.sheet}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget.firstElementChild && closing) onClosed();
      }}
    >
      <div>
        <QuickAdd line={line} titleId={titleId} onClose={onClose} />
      </div>
    </dialog>
  );
}

/** All eight desserts, laid out on the chocolate like pages from the menu. */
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

  // Each dessert is set down as its tile comes into view.
  useEffect(() => {
    const section = root.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const tiles = gsap.utils.toArray<HTMLElement>("[data-line]");
      tiles.forEach((tile) => (tile.dataset.waiting = "true"));
      ScrollTrigger.batch(tiles, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          batch.forEach((tile, i) => {
            (tile as HTMLElement).style.setProperty("--wait", `${i * 0.09}s`);
            delete (tile as HTMLElement).dataset.waiting;
          }),
      });
    }, section);
    return () => {
      context.revert();
      section.querySelectorAll<HTMLElement>("[data-waiting]").forEach((tile) => delete tile.dataset.waiting);
    };
  }, []);

  // Once the opening is ready, get these sections ready too.
  useEffect(() => {
    let wanted = true;
    let begun = false;
    const stop = onOpening((amount) => {
      const section = root.current;
      if (amount < 1 || begun || !section || document.documentElement.dataset.light) return;
      begun = true;
      const below: Element[] = [];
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

  const sheet = open?.how === "sheet" ? menu.find((line) => line.slug === open.slug) : undefined;

  return (
    <section ref={root} id="desserts" data-ground="chocolate" className={css.desserts}>
      <header className={css.head}>
        <h2>
          <span>Our eight</span> <span>desserts.</span>
        </h2>
        <p className={css.note}>
          More strawberries,
          <br />
          more happiness
          <Underline className={css.noteLine} order={1} />
          <Heart className={css.noteHeart} order={2} />
          <Burst className={css.noteBurst} order={3} />
        </p>
      </header>
      <ul className={css.grid}>
        {menu.map((line) => (
          <Tile
            key={line.slug}
            line={line}
            open={open?.slug === line.slug ? open : null}
            onOpen={() => setOpen({ slug: line.slug, how: window.matchMedia(ROOMY).matches ? "tile" : "sheet" })}
            onClose={close}
            onClosed={closed}
          />
        ))}
      </ul>
      {placeholder && (
        <p className={css.honest}>
          These pictures are placeholders cut from our printed menus, not photographs. Photographs of the real desserts will replace them.
        </p>
      )}
      <p className={css.every}>
        <Heart className={css.everyHeart} order={1} />
        <span>Because every bite is</span> <span>a little piece of happiness.</span>
      </p>
      {sheet && <Sheet key={sheet.slug} line={sheet} closing={open?.closing ?? false} onClose={close} onClosed={closed} />}
    </section>
  );
}
