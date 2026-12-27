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
export const swatches: Record<Chocolate, string> = {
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
  /** Set when the same dessert has two pickers on one page. */
  name?: string;
  onChange: (chocolate: Chocolate) => void;
  /** Tighter rows, for when the dessert shares the screen. */
  compact?: boolean;
};

/** Choose a chocolate. Every price stays visible, so nothing is hidden. */
export function ChocolatePicker({ line, value, size, name = line.slug, onChange, compact }: Props) {
  return (
    <fieldset>
      <legend className="sr-only">Chocolate for {line.name}</legend>
      {line.variants.map((variant) => (
        <label
          key={variant.chocolate}
          className={`group flex cursor-pointer items-center gap-4 border-b-2 border-chocolate has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-chocolate ${compact ? "min-h-13 py-1" : "min-h-16 py-2 sm:min-h-19"}`}
        >
          <input
            type="radio"
            name={name}
            value={variant.chocolate}
            checked={value === variant.chocolate}
            onChange={() => onChange(variant.chocolate)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className="relative size-8 shrink-0 transition-[scale] duration-300 ease-pour group-hover:scale-110 group-has-checked:scale-115"
          >
            {/* Plain circles: a box-shadow ring stalls the first frame it is drawn. */}
            <span className="absolute -inset-1.5 scale-50 rounded-full bg-chocolate transition-[scale] duration-300 ease-pour group-has-checked:scale-100" />
            <span className="absolute -inset-0.75 scale-50 rounded-full bg-pink transition-[scale] duration-300 ease-pour group-has-checked:scale-100" />
            <span
              className="absolute inset-0 rounded-full"
              style={{ background: swatches[variant.chocolate] }}
            />
          </span>
          <span className="flex-1 text-xl leading-tight font-medium transition-[translate] duration-300 ease-pour group-has-checked:translate-x-1.5 group-has-checked:font-extrabold sm:text-2xl">
            {variant.printedName ?? chocolateNames[variant.chocolate]}
          </span>
          <Price amount={priceOf(variant, size)} className="text-2xl sm:text-3xl" />
        </label>
      ))}
    </fieldset>
  );
}
