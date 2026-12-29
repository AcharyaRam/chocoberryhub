import { useStoreData } from "@/components/layout/StoreProvider";
import { Coat } from "@/components/ui/Coat";
import { Price } from "@/components/ui/Price";
import {
  priceOfStoreVariant,
  variantDisplayName,
  variantShortName,
  type StoreProduct,
} from "@/lib/store-types";
import css from "./product.module.css";

type Props = {
  product: StoreProduct;
  value: string;
  size: string;
  onChange: (optionKey: string) => void;
};

/** Every chocolate/option side by side, each with its price. */
export function CoatRow({ product, value, size, onChange }: Props) {
  const { chocolates } = useStoreData();
  const variants = product.variants.filter((v) => v.isEnabled);

  return (
    <fieldset className={css.pick}>
      <legend>Pick your chocolate</legend>
      <div className={css.coats}>
        {variants.map((variant) => {
          const full = variantDisplayName(variant, chocolates);
          const short = variantShortName(variant, chocolates);
          const option = chocolates.find((c) => c.id === variant.chocolateId || c.id === variant.optionKey);
          return (
            <label key={variant.optionKey}>
              <input
                type="radio"
                name={product.slug}
                value={variant.optionKey}
                checked={value === variant.optionKey}
                onChange={() => onChange(variant.optionKey)}
              />
              <span aria-hidden="true" className={css.dot}>
                <span className={css.ring} />
                <span className={css.gap} />
                <Coat
                  of={variant.optionKey}
                  option={option}
                  colorPrimary={variant.colorPrimary}
                  colorSecondary={variant.colorSecondary}
                  className={css.coat}
                />
              </span>
              <span className={css.short}>
                {short}
                {full.length > short.length && <span className="sr-only">{full.slice(short.length)} </span>}
              </span>
              <Price amount={priceOfStoreVariant(variant, size, product.sizes)} className={css.each} />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
