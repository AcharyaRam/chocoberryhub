"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AddToCart } from "@/components/cart/AddToCart";
import { Blot, Heart } from "@/components/brand/Doodles";
import { wears } from "@/components/desserts/Dessert";
import { Travelling } from "@/components/desserts/Travelling";
import { placeholder } from "@/components/range/pictures";
import { Price } from "@/components/ui/Price";
import { SizePicker } from "@/components/ui/SizePicker";
import {
  chocolateNames,
  describe,
  nameOf,
  totalOf,
  type Chocolate,
  type ProductLine,
  type SizeId,
} from "@/data/menu";
import { dessertHref, rememberInAddress } from "@/lib/address";
import { CoatRow } from "./CoatRow";
import { ExtrasPicker } from "./ExtrasPicker";
import { Notes } from "./Notes";
import { extraPictures, pictureOf } from "./pictures";
import { Poured } from "./Poured";
import { grounds, scenes } from "./scenes";
import css from "./product.module.css";

type Props = {
  line: ProductLine;
  chocolate?: Chocolate;
  startSize?: SizeId;
  /** The choice in the address, while this page is the one showing. */
  arrived?: string;
  still?: boolean;
};

function Builder({ line, chocolate: start, startSize = "regular", arrived, still }: Props) {
  const [{ chocolate, over }, setChocolate] = useState<{ chocolate: Chocolate; over?: Chocolate }>({
    chocolate: start ?? wears[line.slug],
  });
  const [size, setSize] = useState<SizeId>(startSize);
  const [added, setAdded] = useState<readonly string[]>([]);

  // Next.js keeps a page you left, choices and all. Coming back through a link
  // to a different chocolate has to win over what was chosen last time.
  const [seen, setSeen] = useState(arrived);
  if (arrived && arrived !== seen) {
    setSeen(arrived);
    const next = start ?? wears[line.slug];
    if (next !== chocolate || startSize !== size) {
      setChocolate({ chocolate: next });
      setSize(startSize);
      setAdded([]);
    }
  }

  // The other chocolates arrive once the page has settled.
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (still) return;
    const timer = window.setTimeout(() => setNear(true), 1200);
    return () => window.clearTimeout(timer);
  }, [still]);

  const variant = line.variants.find((item) => item.chocolate === chocolate) ?? line.variants[0];
  const extras = line.extras.filter(({ name }) => added.includes(name));
  const total = totalOf(variant, size, extras);
  const chosen = [
    nameOf(variant),
    line.sizes?.find(({ id }) => id === size)?.label,
    ...extras.map(({ name }) => name),
  ].filter(Boolean);

  const { name, line: words, notes } = scenes[line.slug];
  const picture = pictureOf(line.slug, chocolate);
  const tall = picture.image.height / picture.image.width;
  const figure = (
    <div className={css.dessert} data-dessert={line.slug} data-size={size}>
      <Poured slug={line.slug} chocolate={chocolate} before={over} />
      {line.extras.map(({ name: extra }, i) =>
        added.includes(extra) ? (
          <span key={extra} className={`land ${css.extra}`} data-place={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
            <img src={extraPictures[extra].src} width={extraPictures[extra].width} height={extraPictures[extra].height} alt="" />
          </span>
        ) : null,
      )}
    </div>
  );

  return (
    <section className={css.scene} data-ground={grounds[chocolate]} data-dessert-page={line.slug}>
      {/* The colour of the page runs down with the chocolate. */}
      {over && over !== chocolate && <div className={css.under} data-ground={grounds[over]} />}
      <div key={chocolate} className={css.ground} data-pours={over !== undefined && over !== chocolate} />

      <div className={css.stage}>
        <div className={css.show}>
          <h1 className={css.name}>
            {name.map((word, i) => (
              <span key={word}>
                {word}
                {i < name.length - 1 && " "}
              </span>
            ))}
          </h1>
          <div className={css.figure}>
            {still ? figure : <Travelling slug={line.slug}>{figure}</Travelling>}
            <Notes notes={notes} tall={tall} />
            {placeholder && (
              <p className={css.tape}>
                <b>Placeholder</b>{" "}
                {picture.chocolate && picture.chocolate !== chocolate ? `${chocolateNames[picture.chocolate]} shown` : "picture"}
              </p>
            )}
          </div>
        </div>

        <div className={css.order}>
          <p className={css.about}>{describe(line, variant)}</p>
          {words && (
            <p className={css.line}>
              {words.map((part, i) => (
                <span key={part}>
                  {part} {i === words.length - 1 && <Heart className={css.heart} order={3} />}
                </span>
              ))}
            </p>
          )}
          <CoatRow
            line={line}
            value={chocolate}
            size={size}
            onChange={(next) => {
              setChocolate({ chocolate: next, over: chocolate });
              rememberInAddress({ chocolate: next });
            }}
          />
          {line.sizes && (
            <div className={css.sizes}>
              <SizePicker
                line={line}
                value={size}
                onChange={(next) => {
                  setSize(next);
                  rememberInAddress({ size: next === "large" ? next : undefined });
                }}
              />
            </div>
          )}
          <ExtrasPicker line={line} value={added} onChange={setAdded} />
        </div>
      </div>

      <div data-ground="chocolate" className={css.bar}>
        <p role="status">
          <span key={total} className={css.total}>
            <Blot>
              <Price amount={total} />
            </Blot>
          </span>
          <span className={css.chosen}>{chosen.join(", ")}</span>
        </p>
        <AddToCart
          choice={{ slug: line.slug, chocolate, size: line.sizes && size, extras: [...added] }}
          className="shrink-0"
        />
      </div>
      {near && (
        <div hidden>
          {line.variants.map(({ chocolate: each }) => (
            // eslint-disable-next-line @next/next/no-img-element -- fetched early, so a change of chocolate never waits
            <img key={each} src={pictureOf(line.slug, each).image.src} alt="" />
          ))}
        </div>
      )}
    </section>
  );
}

function FromAddress({ line }: { line: ProductLine }) {
  const query = useSearchParams();
  const showing = usePathname() === dessertHref(line.slug);
  const chocolate = line.variants.find((item) => item.chocolate === query.get("chocolate"))?.chocolate;
  const size = line.sizes && query.get("size") === "large" ? "large" : "regular";
  return (
    <Builder
      line={line}
      chocolate={chocolate}
      startSize={size}
      arrived={showing ? `${chocolate} ${size}` : undefined}
    />
  );
}

/** One dessert, made your way: chocolate, size, extras, and the total. */
export function Product({ line }: { line: ProductLine }) {
  return (
    <Suspense fallback={<Builder line={line} still />}>
      <FromAddress line={line} />
    </Suspense>
  );
}
