"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useMemo, useState } from "react";
import { Heart, Underline } from "@/components/brand/Doodles";
import { Travelling } from "@/components/desserts/Travelling";
import { useStoreData } from "@/components/layout/StoreProvider";
import { Poured } from "@/components/product/Poured";
import { ChoicesSheet } from "@/components/range/ChoicesSheet";
import { Coat } from "@/components/ui/Coat";
import { Price } from "@/components/ui/Price";
import { dessertHref, rememberInAddress } from "@/lib/address";
import { resolveProductVariantPicture } from "@/lib/static-images";
import {
  priceOfStoreVariant,
  variantDisplayName,
  variantShortName,
  type ChocolateOption,
  type StoreProduct,
} from "@/lib/store-types";
import css from "./menu.module.css";

type PricesProps = {
  line: StoreProduct;
  size?: string;
  chosen?: string;
  chocolates: readonly ChocolateOption[];
};

function Prices({ line, size, chosen, chocolates }: PricesProps) {
  const enabled = line.variants.filter((v) => v.isEnabled);
  return (
    <ul className={css.prices}>
      {enabled.map((variant) => {
        const key = variant.optionKey;
        const label = variantShortName(variant, chocolates);
        const full = variantDisplayName(variant, chocolates);
        const option = chocolates.find((c) => c.id === variant.chocolateId || c.id === key);
        const col = chocolates.findIndex((c) => c.id === variant.chocolateId || c.id === key);
        return (
          <li key={key} style={col >= 0 ? { gridColumn: col + 1 } : undefined}>
            <Link href={dessertHref(line.slug, key, size)} data-chosen={chosen === key}>
              <span aria-hidden="true" className={css.dot}>
                <span className={css.ring} />
                <span className={css.gap} />
                <Coat
                  of={key}
                  option={option}
                  colorPrimary={variant.colorPrimary}
                  colorSecondary={variant.colorSecondary}
                  className={css.coat}
                />
              </span>
              <span className={css.kind}>
                <span className="sr-only">{line.name}, </span>
                {label}
                <span className="sr-only">
                  {full.slice(label.length)}
                  {size && `, ${size}`},{" "}
                </span>
              </span>
              <Price amount={priceOfStoreVariant(variant, size, line.sizes)} className={css.amount} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

type SheetProps = {
  line: StoreProduct;
  chocolates: readonly ChocolateOption[];
  chosen?: string;
  before?: string;
  still?: boolean;
  first: boolean;
  onAdd: () => void;
};

/** One dessert, on a sheet of its own, with every price it has. */
function Sheet({ line, chocolates, chosen, before, still, first, onAdd }: SheetProps) {
  const enabled = line.variants.filter((v) => v.isEnabled);
  const firstOption = enabled[0]?.optionKey ?? "milk";
  const activeOption = chosen && enabled.some((v) => v.optionKey === chosen) ? chosen : firstOption;
  const { shownOptionKey } = resolveProductVariantPicture(line, activeOption);
  const shownOption = shownOptionKey ? chocolates.find((c) => c.id === shownOptionKey) : undefined;
  const picture = (
    <span className={css.lean}>
      <Poured
        slug={line.slug}
        chocolate={activeOption}
        before={before ?? (chosen && firstOption)}
        lazy={!first}
        silent
      />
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
        {shownOptionKey && shownOptionKey !== activeOption && shownOption && (
          <p className={css.tape}>{`${shownOption.name} shown`}</p>
        )}
      </div>
      <div className={css.table}>
        {line.sizes.length > 0 ? (
          line.sizes.map((size) => (
            <div key={size.id}>
              <p className={css.size}>
                <b>{size.label},</b> {size.servings}
              </p>
              <Prices line={line} size={size.id} chosen={chosen} chocolates={chocolates} />
            </div>
          ))
        ) : (
          <Prices line={line} chosen={chosen} chocolates={chocolates} />
        )}
      </div>
      <button
        type="button"
        className={`dip ${css.plus}`}
        aria-haspopup="dialog"
        aria-label={`Add ${line.name}: choose a chocolate`}
        onClick={onAdd}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  );
}

type BoardProps = {
  chocolate?: string;
  /** The filter in the address, while this page is the one showing. */
  arrived?: string;
  still?: boolean;
};

function Board({ chocolate, arrived, still }: BoardProps) {
  const { products, chocolates } = useStoreData();
  const [{ chosen, before }, setChoice] = useState<{ chosen?: string; before?: string }>({ chosen: chocolate });
  // As in Product: a link here wins over a filter left from last time.
  const [seen, setSeen] = useState(arrived);
  if (arrived && arrived !== seen) {
    setSeen(arrived);
    if (chocolate !== chosen) setChoice({ chosen: chocolate });
  }

  const availableProducts = useMemo(() => products.filter((p) => p.isAvailable), [products]);
  const filterOptions = useMemo(() => {
    const usedIds = new Set(
      availableProducts.flatMap((p) => p.variants.filter((v) => v.isEnabled).map((v) => v.chocolateId ?? v.optionKey)),
    );
    return chocolates.filter((c) => c.isActive && usedIds.has(c.id));
  }, [availableProducts, chocolates]);

  const lines = availableProducts.filter(
    (line) => !chosen || line.variants.some((variant) => variant.isEnabled && (variant.chocolateId === chosen || variant.optionKey === chosen)),
  );

  const choose = (next?: string) => {
    setChoice({ chosen: next, before: chosen });
    rememberInAddress({ chocolate: next });
  };

  const [adding, setAdding] = useState<{ line: StoreProduct; closing?: boolean } | null>(null);
  const close = useCallback(() => setAdding((now) => now && { ...now, closing: true }), []);
  const closed = useCallback(() => setAdding((now) => (now?.closing ? null : now)), []);

  return (
    <>
      <fieldset className={css.filter}>
        <legend className="sr-only">Chocolate</legend>
        <div>
          {[undefined, ...filterOptions.map((c) => c.id)].map((id) => {
            const opt = id ? filterOptions.find((c) => c.id === id) : undefined;
            return (
              <label key={id ?? "any"}>
                <input type="radio" name="chocolate" checked={chosen === id} onChange={() => choose(id)} />
                <span aria-hidden="true" className={css.dot}>
                  <span className={css.ring} />
                  <span className={css.gap} />
                  {id && opt ? (
                    <Coat of={id} option={opt} className={css.coat} />
                  ) : (
                    <svg viewBox="0 0 24 24" className={css.coat}>
                      <circle cx="12" cy="12" r="12" fill="var(--color-cream)" />
                      <path fill="var(--color-berry)" d="M12 18.6C9 16.3 5.3 13.6 5.3 10.1C5.3 7.8 7 6.4 8.8 6.4C10.2 6.4 11.4 7.2 12 8.5C12.6 7.2 13.8 6.4 15.2 6.4C17 6.4 18.7 7.8 18.7 10.1C18.7 13.6 15 16.3 12 18.6Z" />
                    </svg>
                  )}
                </span>
                <span>
                  {opt ? opt.shortName : "Any"}
                  <span className="sr-only"> chocolate</span>
                </span>
              </label>
            );
          })}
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
            chocolates={chocolates}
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
  const { chocolates } = useStoreData();
  const query = useSearchParams();
  const showing = usePathname() === "/desserts";
  const param = query.get("chocolate");
  const chocolate = chocolates.find((c) => c.id === param)?.id;
  return <Board chocolate={chocolate} arrived={showing ? String(chocolate) : undefined} />;
}

/** The whole menu. Choosing a chocolate pours it over every dessert at once. */
export function MenuBoard() {
  const { products, chocolates } = useStoreData();
  const availableCount = products.filter((p) => p.isAvailable).length;
  const activeChocCount = chocolates.filter((c) => c.isActive).length;

  return (
    <section data-ground="pink" className={css.board}>
      <header className={css.head}>
        <h1>
          <span>{availableCount === 8 ? "Eight" : availableCount} desserts,</span>{" "}
          <span>{activeChocCount === 5 ? "five" : activeChocCount} chocolates.</span>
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
