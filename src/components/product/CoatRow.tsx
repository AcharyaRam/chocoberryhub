import { Coat } from "@/components/ui/Coat";
import { Price } from "@/components/ui/Price";
import { chocolateNames, nameOf, priceOf, type Chocolate, type ProductLine, type SizeId } from "@/data/menu";
import css from "./product.module.css";

type Props = {
  line: ProductLine;
  value: Chocolate;
  size: SizeId;
  onChange: (chocolate: Chocolate) => void;
};

/** Every chocolate side by side, each with its price. */
export function CoatRow({ line, value, size, onChange }: Props) {
  return (
    <fieldset className={css.pick}>
      <legend>Pick your chocolate</legend>
      <div className={css.coats}>
        {line.variants.map((variant) => {
          const full = nameOf(variant);
          const short = variant.printedName ?? chocolateNames[variant.chocolate].replace(" Chocolate", "");
          return (
            <label key={variant.chocolate}>
              <input
                type="radio"
                name={line.slug}
                value={variant.chocolate}
                checked={value === variant.chocolate}
                onChange={() => onChange(variant.chocolate)}
              />
              <span aria-hidden="true" className={css.dot}>
                <span className={css.ring} />
                <span className={css.gap} />
                <Coat of={variant.chocolate} className={css.coat} />
              </span>
              <span className={css.short}>
                {short}
                <span className="sr-only">{full.slice(short.length)} </span>
              </span>
              <Price amount={priceOf(variant, size)} className={css.each} />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
