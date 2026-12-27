"use client";

import type { RefObject } from "react";
import { AddToCart } from "@/components/cart/AddToCart";
import { Dessert, dessertShapes } from "@/components/desserts/Dessert";
import { Travelling } from "@/components/desserts/Travelling";
import { ButtonLink } from "@/components/ui/Button";
import { ChocolatePicker } from "@/components/ui/ChocolatePicker";
import { MeltEdge } from "@/components/ui/MeltEdge";
import { Price } from "@/components/ui/Price";
import { SizePicker } from "@/components/ui/SizePicker";
import { priceOf, type Chocolate, type ProductLine, type SizeId } from "@/data/menu";
import { dessertHref } from "@/lib/address";

type Props = {
  line: ProductLine;
  chocolate: Chocolate;
  /** The chocolate before this one, which the new one runs down over. */
  over?: Chocolate;
  size: SizeId;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onChocolate: (chocolate: Chocolate) => void;
  onSize: (size: SizeId) => void;
  onStep: (by: 1 | -1) => void;
};

function Arrow({ label, flip, onClick }: { label: string; flip?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="dip inline-grid size-14 shrink-0 cursor-pointer place-items-center rounded-full bg-(--btn) text-(--btn-text)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-6 ${flip ? "-scale-x-100" : ""}`}>
        <path d="M4 12H19M12.5 5L19.5 12L12.5 19" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/** One dessert, large. Choosing a chocolate pours it, and the price follows. */
export function PickChocolate({
  line,
  chocolate,
  over,
  size,
  headingRef,
  onChocolate,
  onSize,
  onStep,
}: Props) {
  const [width, height] = dessertShapes[line.slug];
  const variant = line.variants.find((item) => item.chocolate === chocolate) ?? line.variants[0];
  return (
    <section
      id="pick"
      data-ground="pink"
      className="relative bg-pink pt-44 pb-24 [--unit:min(88vw/540,36svh/544)] sm:pt-56 beside:[--unit:min(45vw/540,58svh/544)]"
    >
      <MeltEdge color="var(--color-chocolate)" gloss="var(--color-coat-milk)" drop={125} seed={41} />
      <div className="gutter relative grid items-start gap-x-[5vw] gap-y-8 beside:grid-cols-[1.1fr_1fr] beside:grid-rows-[auto_1fr]">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="headline text-berry outline-none [--size:clamp(2.6rem,12vw,6rem)] beside:col-start-2 beside:[--size:min(6.6vw,12svh)]"
        >
          Pick your chocolate.
        </h2>
        <div className="beside:col-start-1 beside:row-span-2 beside:row-start-1 beside:self-center">
          <div className="flex h-[calc(560*var(--unit))] items-end justify-center">
            <div key={line.slug} className="arrive relative">
              {/* Its shadow on the table. */}
              <div aria-hidden="true" className="absolute inset-x-[4%] -bottom-[calc(14*var(--unit))] h-[calc(34*var(--unit))] rounded-[50%] bg-berry-deep opacity-25" />
              <Travelling slug={line.slug}>
                <div className="relative">
                  <Dessert
                    dessert={line.slug}
                    chocolate={chocolate}
                    over={over}
                    className="block"
                    style={{
                      width: `calc(${width} * var(--unit))`,
                      height: `calc(${height} * var(--unit))`,
                    }}
                  />
                </div>
              </Travelling>
            </div>
          </div>
          <div className="mt-10 flex items-center justify-between gap-4">
            <Arrow label="Previous dessert" flip onClick={() => onStep(-1)} />
            <p key={priceOf(variant, size)} className="arrive">
              <Price
                amount={priceOf(variant, size)}
                className="text-[clamp(4.2rem,min(20vw,15svh),8.5rem)]"
              />
            </p>
            <Arrow label="Next dessert" onClick={() => onStep(1)} />
          </div>
        </div>
        <div className="beside:col-start-2">
          <h3
            aria-live="polite"
            className="headline mb-5 text-berry [--size:clamp(2rem,8.6vw,3.4rem)] beside:[--size:clamp(2rem,4vw,5rem)]"
          >
            {line.name}
          </h3>
          <ChocolatePicker line={line} name="pick" value={chocolate} size={size} onChange={onChocolate} />
          {line.sizes && (
            <div className="mt-7">
              <SizePicker line={line} value={size} onChange={onSize} />
            </div>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            <AddToCart
              choice={{ slug: line.slug, chocolate, size: line.sizes && size, extras: [] }}
            />
            <ButtonLink kind="quiet" href={dessertHref(line.slug, chocolate, line.sizes && size)}>
              {line.extras.length > 0 ? "Choose extras" : "Take a closer look"}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
