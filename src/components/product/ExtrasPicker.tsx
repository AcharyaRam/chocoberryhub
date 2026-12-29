import type { ProductExtraConfig } from "@/lib/store-types";

type Props = {
  line: { extras: readonly Pick<ProductExtraConfig, "name" | "price">[] };
  /** Names of the extras that are on. */
  value: readonly string[];
  onChange: (names: readonly string[]) => void;
};

/** Only the extras assigned to this dessert. */
export function ExtrasPicker({ line, value, onChange }: Props) {
  if (line.extras.length === 0) return null;
  return (
    <fieldset className="mt-6">
      <legend className="pb-2.5 text-xl leading-none font-extrabold">Add extras</legend>
      <div className="flex flex-wrap gap-2 sm:gap-2.5">
        {line.extras.map(({ name, price }) => (
          <label
            key={name}
            className="group flex min-h-13 cursor-pointer items-center gap-2.5 rounded-full px-4 pt-0.5 sm:px-5 text-lg leading-none font-bold shadow-[inset_0_0_0_2px_var(--btn-line)] transition-colors duration-300 has-checked:bg-(--dip) has-checked:text-(--dip-text) has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-(--focus)"
          >
            <input
              type="checkbox"
              checked={value.includes(name)}
              onChange={(event) =>
                onChange(event.target.checked ? [...value, name] : value.filter((item) => item !== name))
              }
              className="sr-only"
            />
            <svg viewBox="0 0 16 16" aria-hidden="true" className="-mt-0.5 size-4">
              <path d="M2 8H14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M8 2V14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="origin-center transition-[scale] duration-300 ease-pour group-has-checked:scale-y-0" />
            </svg>
            {name}
            <span className="font-medium">₹{price}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
