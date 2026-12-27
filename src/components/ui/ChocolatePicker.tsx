"use client";

import {
  chocolateNames,
  priceOf,
  type Chocolate,
  type ProductLine,
  type SizeId,
} from "@/data/menu";
import { Price } from "./Price";

/** The same colours the drawing uses, as a small cut-through of the dip. */
const swatches: Record<Chocolate, string> = {
  milk: "var(--color-coat-milk)",
  dark: "var(--color-coat-dark)",
  white: "var(--color-coat-white)",
  double:
    "linear-gradient(var(--color-coat-milk) 50%, var(--color-coat-dark) 50%)",
  triple:
    "linear-gradient(var(--color-coat-white) 33.3%, var(--color-coat-milk) 33.3% 66.6%, var(--color-coat-dark) 66.6%)",
};

type Props = {
  line: ProductLine;
  value: Chocolate;
  size?: SizeId;
  onChange: (chocolate: Chocolate) => void;
};

/** Choose a chocolate. Every price stays visible, so nothing is hidden. */
export function ChocolatePicker({ line, value, size, onChange }: Props) {
  return (
    <fieldset>
      <legend className="sr-only">Chocolate for {line.name}</legend>
      {line.variants.map((variant) => (
        <label
          key={variant.chocolate}
          className="group flex min-h-16 cursor-pointer items-center gap-4 border-b-2 border-chocolate py-2 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-chocolate sm:min-h-19"
        >
          <input
            type="radio"
            name={line.slug}
            value={variant.chocolate}
            checked={value === variant.chocolate}
            onChange={() => onChange(variant.chocolate)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className="size-8 shrink-0 rounded-full ring-chocolate transition-[scale,box-shadow] duration-300 ease-pour group-hover:scale-110 group-has-checked:scale-115 group-has-checked:ring-3 group-has-checked:ring-offset-3 group-has-checked:ring-offset-pink"
            style={{ background: swatches[variant.chocolate] }}
          />
          <span className="flex-1 text-xl leading-tight font-medium transition-[translate] duration-300 ease-pour group-has-checked:translate-x-1.5 group-has-checked:font-extrabold sm:text-2xl">
            {variant.printedName ?? chocolateNames[variant.chocolate]}
          </span>
          <Price amount={priceOf(variant, size)} className="text-2xl sm:text-3xl" />
        </label>
      ))}
    </fieldset>
  );
}
