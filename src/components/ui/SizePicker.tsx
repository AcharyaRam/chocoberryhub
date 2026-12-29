"use client";

type SizeItem = { id: string; label: string; servings: string };

type Props<T extends string = string> = {
  line: { slug: string; name: string; sizes?: readonly SizeItem[] };
  value: T;
  onChange: (size: T) => void;
};

/** Size options configured on a dessert (e.g. Regular, Large, or custom sizes). */
export function SizePicker<T extends string = string>({ line, value, onChange }: Props<T>) {
  if (!line.sizes || line.sizes.length === 0) return null;
  return (
    <fieldset className="flex w-full flex-wrap gap-3 sm:w-auto">
      <legend className="sr-only">Size of {line.name}</legend>
      {line.sizes.map((size) => (
        <label
          key={size.id}
          className="flex min-h-16 flex-1 cursor-pointer flex-col justify-center rounded-full px-6 pt-0.5 sm:px-8 leading-tight shadow-[inset_0_0_0_2px_var(--btn-line)] transition-colors duration-300 has-checked:bg-(--dip) has-checked:text-(--dip-text) has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-(--focus) sm:flex-none"
        >
          <input
            type="radio"
            name={`${line.slug}-size`}
            value={size.id}
            checked={value === size.id}
            onChange={() => onChange(size.id as T)}
            className="sr-only"
          />
          <span className="text-lg font-bold">{size.label}</span>
          {size.servings && <span className="text-base whitespace-nowrap">{size.servings}</span>}
        </label>
      ))}
    </fieldset>
  );
}
