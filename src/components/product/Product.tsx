"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Heart } from "@/components/brand/Doodles";
import { Blot } from "@/components/brand/Doodles";
import { AddToCart } from "@/components/cart/AddToCart";
import { Travelling } from "@/components/desserts/Travelling";
import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { SizePicker } from "@/components/ui/SizePicker";
import { dessertHref, rememberInAddress } from "@/lib/address";
import { resolveImageUrl, resolveProductVariantPicture } from "@/lib/static-images";
import {
  describeStoreVariant,
  priceOfStoreVariant,
  variantDisplayName,
  type StoreProduct,
} from "@/lib/store-types";
import { CoatRow } from "./CoatRow";
import { ExtrasPicker } from "./ExtrasPicker";
import { Notes } from "./Notes";
import { Poured } from "./Poured";
import { grounds, scenes } from "./scenes";
import css from "./product.module.css";

type Props = {
  product: StoreProduct;
  chocolate?: string;
  startSize?: string;
  /** The choice in the address, while this page is the one showing. */
  arrived?: string;
  still?: boolean;
};

function Builder({ product, chocolate: start, startSize, arrived, still }: Props) {
  const { chocolates } = useStoreData();
  const enabledVariants = product.variants.filter((v) => v.isEnabled);
  const firstOption = enabledVariants[0]?.optionKey ?? product.variants[0]?.optionKey ?? "milk";
  const defaultSize = startSize && product.sizes.some((s) => s.id === startSize)
    ? startSize
    : product.sizes[0]?.id ?? "regular";

  const [{ chocolate, over }, setChocolate] = useState<{ chocolate: string; over?: string }>({
    chocolate: start && enabledVariants.some((v) => v.optionKey === start) ? start : firstOption,
  });
  const [size, setSize] = useState<string>(defaultSize);
  const [added, setAdded] = useState<readonly string[]>([]);

  // Next.js keeps a page you left, choices and all. Coming back through a link
  // to a different chocolate has to win over what was chosen last time.
  const [seen, setSeen] = useState(arrived);
  if (arrived && arrived !== seen) {
    setSeen(arrived);
    const next = start && enabledVariants.some((v) => v.optionKey === start) ? start : firstOption;
    if (next !== chocolate || defaultSize !== size) {
      setChocolate({ chocolate: next });
      setSize(defaultSize);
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

  const variant = enabledVariants.find((item) => item.optionKey === chocolate) ?? enabledVariants[0] ?? product.variants[0];
  const extras = product.extras.filter(({ name }) => added.includes(name));
  const basePrice = variant ? priceOfStoreVariant(variant, size, product.sizes) : 0;
  const total = basePrice + extras.reduce((sum, extra) => sum + extra.price, 0);
  const chosen = [
    variant ? variantDisplayName(variant, chocolates) : "",
    product.sizes.find(({ id }) => id === size)?.label,
    ...extras.map(({ name }) => name),
  ].filter(Boolean);

  const scene = product.scene ?? scenes[product.slug] ?? {
    name: product.name.split(" "),
    notes: [],
  };
  const { name, line: words, notes } = scene;
  const picture = resolveProductVariantPicture(product, variant?.optionKey ?? chocolate);
  const tall = picture.image.height / picture.image.width;
  const groundOf = (key: string) => {
    const ch = chocolates.find((c) => c.id === key);
    if (ch) return ch.ground;
    return grounds[key as keyof typeof grounds] ?? "pink";
  };

  const figure = (
    <div className={css.dessert} data-dessert={product.slug} data-size={size}>
      <Poured slug={product.slug} chocolate={variant?.optionKey ?? chocolate} before={over} />
      {product.extras.map(({ name: extra, imageUrl }, i) => {
        if (!added.includes(extra)) return null;
        const extraImg = resolveImageUrl(
          imageUrl ??
            (extra === "Choco chips"
              ? "static:extra/choco-chips"
              : extra === "Gems"
                ? "static:extra/gems"
                : "static:extra/strawberry"),
        );
        return (
          <span key={extra} className={`land ${css.extra}`} data-place={i}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
            <img src={extraImg.src} width={extraImg.width} height={extraImg.height} alt="" />
          </span>
        );
      })}
    </div>
  );

  const shownOption = picture.shownOptionKey
    ? chocolates.find((c) => c.id === picture.shownOptionKey)
    : undefined;

  return (
    <section
      className={css.scene}
      data-ground={groundOf(variant?.chocolateId ?? variant?.optionKey ?? chocolate)}
      data-dessert-page={product.slug}
    >
      {/* The colour of the page runs down with the chocolate. */}
      {over && over !== chocolate && <div className={css.under} data-ground={groundOf(over)} />}
      <div key={chocolate} className={css.ground} data-pours={over !== undefined && over !== chocolate} />

      <div className={css.stage}>
        <div className={css.show}>
          <h1 className={css.name}>
            {name.map((word, i) => (
              <span key={`${word}-${i}`}>
                {word}
                {i < name.length - 1 && " "}
              </span>
            ))}
          </h1>
          <div className={css.figure}>
            {still ? figure : <Travelling slug={product.slug}>{figure}</Travelling>}
            {notes.length > 0 && <Notes notes={notes} tall={tall} />}
            {picture.shownOptionKey && picture.shownOptionKey !== variant?.optionKey && shownOption && (
              <p className={css.tape}>{`${shownOption.name} shown`}</p>
            )}
          </div>
        </div>

        <div className={css.order}>
          <p className={css.about}>
            {variant ? describeStoreVariant(product, variant, chocolates) : product.about}
          </p>
          {words && (
            <p className={css.line}>
              {words.map((part, i) => (
                <span key={part}>
                  {part} {i === words.length - 1 && <Heart className={css.heart} order={3} />}
                </span>
              ))}
            </p>
          )}
          {!product.isAvailable ? (
            <div className="mt-6 rounded-2xl border-2 border-current p-5">
              <p className="text-xl font-extrabold">Currently unavailable</p>
              <p className="mt-1 text-base">
                This dessert is temporarily unavailable. Check out our other freshly made desserts.
              </p>
              <div className="mt-4">
                <ButtonLink href="/desserts" kind="quiet">
                  See available desserts
                </ButtonLink>
              </div>
            </div>
          ) : (
            <>
              <CoatRow
                product={product}
                value={variant?.optionKey ?? chocolate}
                size={size}
                onChange={(next) => {
                  setChocolate({ chocolate: next, over: chocolate });
                  rememberInAddress({ chocolate: next });
                }}
              />
              {product.sizes.length > 0 && (
                <div className={css.sizes}>
                  <SizePicker
                    line={product}
                    value={size}
                    onChange={(next) => {
                      setSize(next);
                      rememberInAddress({ size: next === product.sizes[0]?.id ? undefined : next });
                    }}
                  />
                </div>
              )}
              <ExtrasPicker line={product} value={added} onChange={setAdded} />
            </>
          )}
        </div>
      </div>

      {product.isAvailable && variant && (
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
            choice={{
              slug: product.slug,
              chocolate: variant.optionKey,
              size: product.sizes.length > 0 ? size : undefined,
              extras: [...added],
            }}
            className="shrink-0"
          />
        </div>
      )}
      {near && (
        <div hidden>
          {enabledVariants.map(({ optionKey }) => (
            // eslint-disable-next-line @next/next/no-img-element -- fetched early, so a change of chocolate never waits
            <img key={optionKey} src={resolveProductVariantPicture(product, optionKey).image.src} alt="" />
          ))}
        </div>
      )}
    </section>
  );
}

function FromAddress({ product }: { product: StoreProduct }) {
  const query = useSearchParams();
  const showing = usePathname() === dessertHref(product.slug);
  const enabledVariants = product.variants.filter((v) => v.isEnabled);
  const chocolate = enabledVariants.find((item) => item.optionKey === query.get("chocolate"))?.optionKey;
  const requestedSize = query.get("size");
  const size =
    product.sizes.length > 0
      ? product.sizes.find((s) => s.id === requestedSize)?.id ?? product.sizes[0].id
      : "regular";

  return (
    <Builder
      product={product}
      chocolate={chocolate}
      startSize={size}
      arrived={showing ? `${chocolate ?? ""} ${size}` : undefined}
    />
  );
}

/** One dessert, made your way: chocolate, size, extras, and the total. */
export function Product({ slug }: { slug: string }) {
  const { products } = useStoreData();
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    return (
      <section data-ground="pink" className="gutter py-32 text-chocolate">
        <h1 className="headline text-berry [--size:clamp(2.4rem,6vw,4.5rem)]">Dessert not found</h1>
        <p className="mt-4 text-xl">This dessert is not currently available.</p>
        <div className="mt-8">
          <ButtonLink href="/desserts">See all desserts</ButtonLink>
        </div>
      </section>
    );
  }
  return (
    <Suspense fallback={<Builder product={product} still />}>
      <FromAddress product={product} />
    </Suspense>
  );
}
