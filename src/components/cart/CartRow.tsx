import Link from "next/link";
import { Dessert, dessertShapes } from "@/components/desserts/Dessert";
import { Price } from "@/components/ui/Price";
import { dessertHref } from "@/lib/address";
import { changeQuantity } from "@/lib/cart";
import { detailsOf, keyOf, MOST, type CartItem } from "@/lib/order";

const round =
  "dip inline-grid size-12 shrink-0 cursor-pointer place-items-center rounded-full text-(--btn-line) shadow-[inset_0_0_0_2px_var(--btn-line)] disabled:cursor-default disabled:opacity-40";

type Props = {
  item: CartItem;
  onLeave: () => void;
  /** The row is about to go, along with the button that was just pressed. */
  onRemove: () => void;
};

export function CartRow({ item, onLeave, onRemove }: Props) {
  const { name, chocolate, size, extras, total } = detailsOf(item);
  const key = keyOf(item);
  const [width, height] = dessertShapes[item.slug];
  const unit = Math.min(74 / width, 84 / height);
  const choices = [chocolate, size, ...extras].filter(Boolean).join(", ");
  return (
    <li data-rise className="grid grid-cols-[5rem_minmax(0,1fr)] items-end gap-x-3.5 sm:grid-cols-[5.75rem_minmax(0,1fr)] sm:gap-x-4 border-b-2 border-cream pt-6">
      {/* On pink, because a dark cone would vanish against the cart. */}
      <div aria-hidden="true" className="flex h-24 items-end justify-center self-end bg-pink">
        <Dessert
          dessert={item.slug}
          chocolate={item.chocolate}
          extras={item.extras}
          className="block [&_.land]:animate-none"
          style={{ width: width * unit, height: height * unit }}
        />
      </div>
      <div className="pb-4">
        <h3 className="headline text-pink [--size:1.6rem] sm:[--size:1.75rem]">
          <Link
            href={dessertHref(item.slug, item.chocolate, item.size)}
            onClick={onLeave}
            className="decoration-[0.06em] underline-offset-[0.12em] hover:underline"
          >
            {name}
          </Link>
        </h3>
        <p className="mt-1 text-lg leading-snug">{choices}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label={`How many: ${name}, ${choices}`} className="flex items-center gap-1">
            <button
              type="button"
              className={round}
              aria-label={item.quantity === 1 ? `Remove ${name}, ${choices}` : `One less ${name}`}
              onClick={() => {
                if (item.quantity === 1) onRemove();
                changeQuantity(key, item.quantity - 1);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
                <path d={item.quantity === 1 ? "M6 6L18 18M18 6L6 18" : "M5 12H19"} stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </button>
            <span role="status" className="w-8 text-center text-2xl sm:w-10 leading-none font-extrabold tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              className={round}
              aria-label={`One more ${name}`}
              disabled={item.quantity >= MOST}
              onClick={() => changeQuantity(key, item.quantity + 1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <Price amount={total} className="ml-auto text-2xl sm:text-3xl" />
        </div>
      </div>
    </li>
  );
}
