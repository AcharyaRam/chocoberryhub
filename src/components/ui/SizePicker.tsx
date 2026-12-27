"use client";

import type { ProductLine, SizeId } from "@/data/menu";

type Props = {
  line: ProductLine;
  value: SizeId;
  onChange: (size: SizeId) => void;
};

/** Regular or Large. Only the Brownie Bowl has sizes on the printed menu. */
export function SizePicker({ line, value, onChange }: Props) {
  if (!line.sizes) return null;
  return (
    <fieldset className="flex w-full gap-3 sm:w-auto">
      <legend className="sr-only">Size of {line.name}</legend>
      {line.sizes.map((size) => (
        <label
          key={size.id}
          className="flex min-h-16 flex-1 cursor-pointer flex-col justify-center rounded-full px-6 pt-0.5 sm:px-8 leading-tight shadow-[inset_0_0_0_2px_var(--color-chocolate)] transition-colors duration-300 has-checked:bg-chocolate has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-chocolate sm:flex-none"
        >
          <input
            type="radio"
            name={`${line.slug}-size`}
            value={size.id}
            checked={value === size.id}
            onChange={() => onChange(size.id)}
            className="sr-only"
          />
          <span className="text-lg font-bold">{size.label}</span>
          <span className="text-base whitespace-nowrap">{size.servings}</span>
        </label>
      ))}
    </fieldset>
  );
}
