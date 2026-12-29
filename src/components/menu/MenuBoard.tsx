"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";
import { Heart, Underline } from "@/components/brand/Doodles";
import { Travelling } from "@/components/desserts/Travelling";
import { pictureOf } from "@/components/product/pictures";
import { Poured } from "@/components/product/Poured";
import { ChoicesSheet } from "@/components/range/ChoicesSheet";
import { placeholder } from "@/components/range/pictures";
import { Coat } from "@/components/ui/Coat";
import { Price } from "@/components/ui/Price";
import {
  chocolateNames,
  chocolates,
  firstChocolate,
  menu,
  nameOf,
  priceOf,
  type Chocolate,
  type ProductLine,
  type SizeId,
} from "@/data/menu";
import { dessertHref, rememberInAddress } from "@/lib/address";
import css from "./menu.module.css";

type PricesProps = { line: ProductLine; size?: SizeId; chosen?: Chocolate };

/** Milk first, dark second and so on, in the same place for every dessert. */
function Prices({ line, size, chosen }: PricesProps) {
  return (
    <ul className={css.prices}>
      {line.variants.map((variant) => {
        const { chocolate } = variant;
        const label = variant.printedName ?? chocolateNames[chocolate].replace(" Chocolate", "");
        return (
          <li key={chocolate} style={{ gridColumn: chocolates.indexOf(chocolate) + 1 }}>
            <Link href={dessertHref(line.slug, chocolate, size)} data-chosen={chosen === chocolate}>
              <span aria-hidden="true" className={css.dot}>
                <span className={css.ring} />
                <span className={css.gap} />
                <Coat of={chocolate} className={css.coat} />
              </span>
              <span className={css.kind}>
                <span className="sr-only">{line.name}, </span>
                {label}
                <span className="sr-only">
                  {nameOf(variant).slice(label.length)}
                  {size && `, ${size}`},{" "}
                </span>
              </span>
              <Price amount={priceOf(variant, size)} className={css.amount} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

type SheetProps = { line: ProductLine; chosen?: Chocolate; before?: Chocolate; still?: boolean; first: boolean; onAdd: () => void };

/** One dessert, on a sheet of its own, with every price it has. */
function Sheet({ line, chosen, before, still, first, onAdd }: SheetProps) {
  const chocolate = chosen ?? firstChocolate(line);
  const { chocolate: shown } = pictureOf(line.slug, chocolate);
  const picture = (
    <span className={css.lean}>
      <Poured slug={line.slug} chocolate={chocolate} before={before ?? (chosen && firstChocolate(line))} lazy={!first} silent />
    </span>
  );
  return (
    <li className={css.sheet} data-line={line.slug} data-kind={line.kind}>
      <div className={css.paper} />
      <Link href={dessertHref(line.slug, chosen)} tabIndex={-1} aria-hidden="true" className={css.picture}>
        {still ? picture : <Travelling slug={line.slug}>{picture}</Travelling>}
      </Link>
      <div className={css.words}>
        <h2>
          <Link href={dessertHref(line.slug, chosen)}>{line.name}</Link>
        </h2>
        {line.extras.length > 0 && (
          <p className={css.extras}>
            <b>Extras: </b>
            {line.extras.map(({ name, price }, i) => (
              <span key={name}>
                {i > 0 && ", "}
                {name}&nbsp;₹{price}
              </span>
            ))}
          </p>
        )}
        {placeholder && (
          <p className={css.tape}>
            <b>Placeholder</b> {shown && shown !== chocolate ? `${chocolateNames[shown]} shown` : "picture"}
          </p>
        )}
      </div>
      <div className={css.table}>
        {line.sizes ? (
          line.sizes.map((size) => (
            <div key={size.id}>
              <p className={css.size}>
                <b>{size.label},</b> {size.servings}
              </p>
              <Prices line={line} size={size.id} chosen={chosen} />
            </div>
          ))
        ) : (
          <Prices line={line} chosen={chosen} />
        )}
      </div>
      <button type="button" className={`dip ${css.plus}`} aria-haspopup="dialog" aria-label={`Add ${line.name}: choose a chocolate`} onClick={onAdd}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  );
}

type BoardProps = {
  chocolate?: Chocolate;
  /** The filter in the address, while this page is the one showing. */
  arrived?: string;
  still?: boolean;
};

function Board({ chocolate, arrived, still }: BoardProps) {
  const [{ chosen, before }, setChoice] = useState<{ chosen?: Chocolate; before?: Chocolate }>({ chosen: chocolate });
  // As in Product: a link here wins over a filter left from last time.
  const [seen, setSeen] = useState(arrived);
  if (arrived && arrived !== seen) {
    setSeen(arrived);
    if (chocolate !== chosen) setChoice({ chosen: chocolate });
  }
  const lines = menu.filter((line) => !chosen || line.variants.some((variant) => variant.chocolate === chosen));

  const choose = (next?: Chocolate) => {
    setChoice({ chosen: next, before: chosen });
    rememberInAddress({ chocolate: next });
  };

  const [adding, setAdding] = useState<{ line: ProductLine; closing?: boolean } | null>(null);
  const close = useCallback(() => setAdding((now) => now && { ...now, closing: true }), []);
  const closed = useCallback(() => setAdding((now) => (now?.closing ? null : now)), []);

  return (
    <>
      <fieldset className={css.filter}>
        <legend className="sr-only">Chocolate</legend>
        <div>
          {[undefined, ...chocolates].map((id) => (
            <label key={id ?? "any"}>
              <input type="radio" name="chocolate" checked={chosen === id} onChange={() => choose(id)} />
              <span aria-hidden="true" className={css.dot}>
                <span className={css.ring} />
                <span className={css.gap} />
                {id ? (
                  <Coat of={id} className={css.coat} />
                ) : (
                  <svg viewBox="0 0 24 24" className={css.coat}>
                    <circle cx="12" cy="12" r="12" fill="var(--color-cream)" />
                    <path fill="var(--color-berry)" d="M12 18.6C9 16.3 5.3 13.6 5.3 10.1C5.3 7.8 7 6.4 8.8 6.4C10.2 6.4 11.4 7.2 12 8.5C12.6 7.2 13.8 6.4 15.2 6.4C17 6.4 18.7 7.8 18.7 10.1C18.7 13.6 15 16.3 12 18.6Z" />
                  </svg>
                )}
              </span>
              <span>
                {id ? chocolateNames[id].replace(" Chocolate", "") : "Any"}
                <span className="sr-only"> chocolate</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="sr-only">
        {lines.length} {lines.length === 1 ? "dessert" : "desserts"}
      </p>
      <ul className={css.sheets}>
        {lines.map((line, i) => (
          <Sheet
            key={line.slug}
            line={line}
            chosen={chosen}
            before={before}
            still={still}
            first={i === 0}
            onAdd={() => setAdding({ line })}
          />
        ))}
      </ul>
      {adding && (
        <ChoicesSheet key={adding.line.slug} line={adding.line} closing={adding.closing ?? false} onClose={close} onClosed={closed} />
      )}
    </>
  );
}

function BoardFromAddress() {
  const query = useSearchParams();
  const showing = usePathname() === "/desserts";
  const chocolate = chocolates.find((id) => id === query.get("chocolate"));
  return (
    <Board chocolate={chocolate} arrived={showing ? String(chocolate) : undefined} />
  );
}

/** The whole menu. Choosing a chocolate pours it over every dessert at once. */
export function MenuBoard() {
  return (
    <section data-ground="pink" className={css.board}>
      <header className={css.head}>
        <h1>
          <span>Eight desserts,</span> <span>five chocolates.</span>
        </h1>
        <p className={css.note}>
          Real strawberries,
          <br />
          real happiness
          <Underline className={css.noteLine} order={1} />
          <Heart className={css.noteHeart} order={2} />
        </p>
      </header>
      <Suspense fallback={<Board still />}>
        <BoardFromAddress />
      </Suspense>
    </section>
  );
}
