"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { AddToCart } from "@/components/cart/AddToCart";
import { Dessert, dessertShapes, wears } from "@/components/desserts/Dessert";
import { Travelling } from "@/components/desserts/Travelling";
import { ChocolatePicker } from "@/components/ui/ChocolatePicker";
import { Price } from "@/components/ui/Price";
import { SizePicker } from "@/components/ui/SizePicker";
import {
  describe,
  nameOf,
  totalOf,
  type Chocolate,
  type ProductLine,
  type SizeId,
} from "@/data/menu";
import { dessertHref, rememberInAddress } from "@/lib/address";
import { ExtrasPicker } from "./ExtrasPicker";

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

  const variant = line.variants.find((item) => item.chocolate === chocolate) ?? line.variants[0];
  const extras = line.extras.filter(({ name }) => added.includes(name));
  const total = totalOf(variant, size, extras);
  const chosen = [
    nameOf(variant),
    line.sizes?.find(({ id }) => id === size)?.label,
    ...extras.map(({ name }) => name),
  ].filter(Boolean);

  const [width, height] = dessertShapes[line.slug];
  const drawing = (
    <div>
      <Dessert
        dessert={line.slug}
        chocolate={chocolate}
        over={over}
        extras={added}
        className="block"
        style={{ width: `calc(${width} * var(--unit))`, height: `calc(${height} * var(--unit))` }}
      />
    </div>
  );

  return (
    <section
      data-ground="pink"
      className="relative bg-pink [--bar:6.5rem] [--unit:min(80vw/540,34svh/544)] beside:[--unit:min(46vw/540,(100svh-14rem)/560)]"
    >
      <div className="gutter grid gap-x-[5vw] pt-24 beside:min-h-[calc(100svh-var(--bar))] beside:grid-cols-[1.1fr_1fr] beside:grid-rows-[auto_1fr] beside:pt-26">
        <div className="beside:col-start-2">
          <h1 className="headline text-berry [--size:clamp(2.7rem,12.4vw,6rem)] beside:[--size:min(5vw,11.5svh)]">
            {line.name}
          </h1>
          <p className="mt-3 max-w-[34rem] text-xl leading-snug text-pretty sm:text-2xl sm:leading-snug">
            {describe(line, variant)}
          </p>
        </div>
        <div className="flex justify-center pt-8 beside:sticky beside:top-0 beside:col-start-1 beside:row-span-2 beside:row-start-1 beside:-mt-26 beside:h-[calc(100svh-var(--bar))] beside:items-end">
          {still ? drawing : <Travelling slug={line.slug}>{drawing}</Travelling>}
        </div>
        {/* On a phone the dessert stands on this line. Beside it, on the bar. */}
        <div className="-mx-[clamp(1.25rem,3.2vw,4rem)] border-t-2 border-chocolate px-[clamp(1.25rem,3.2vw,4rem)] pt-2 pb-10 beside:col-start-2 beside:mx-0 beside:border-0 beside:px-0 beside:pt-4">
          <ChocolatePicker
            line={line}
            value={chocolate}
            size={size}
            compact
            onChange={(next) => {
              setChocolate({ chocolate: next, over: chocolate });
              rememberInAddress({ chocolate: next });
            }}
          />
          {line.sizes && (
            <div className="mt-6">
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
      <div
        data-ground="chocolate"
        className="sticky bottom-0 z-10 border-t-10 border-coat-milk bg-chocolate text-cream"
      >
        <div className="gutter flex min-h-[calc(var(--bar)-0.625rem)] items-center justify-between gap-5">
          <p role="status" className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-1.5">
            <span key={total} className="arrive">
              <Price amount={total} className="text-[2.6rem] text-pink sm:text-6xl" />
            </span>
            <span className="line-clamp-2 text-base leading-tight font-medium sm:text-xl">
              {chosen.join(", ")}
            </span>
          </p>
          <AddToCart
            choice={{ slug: line.slug, chocolate, size: line.sizes && size, extras: [...added] }}
            className="shrink-0"
          />
        </div>
      </div>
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
