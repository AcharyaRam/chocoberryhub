"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Dessert, dessertShapes, wears } from "@/components/desserts/Dessert";
import { Travelling } from "@/components/desserts/Travelling";
import { swatches } from "@/components/ui/ChocolatePicker";
import { Price } from "@/components/ui/Price";
import {
  chocolateNames,
  chocolates,
  menu,
  nameOf,
  priceOf,
  type Chocolate,
  type Kind,
  type ProductLine,
  type SizeId,
} from "@/data/menu";
import { dessertHref, rememberInAddress } from "@/lib/address";

const kinds: { id: Kind | undefined; label: string }[] = [
  { id: undefined, label: "Everything" },
  { id: "brownie", label: "Brownie" },
  { id: "strawberry", label: "Strawberry" },
  { id: "fruit", label: "Fruit" },
];

const columns: Record<Chocolate, string> = {
  milk: "col-start-1",
  dark: "col-start-2",
  white: "col-start-3",
  double: "col-start-4",
  triple: "col-start-5",
};

const pill =
  "flex min-h-12 shrink-0 cursor-pointer items-center gap-2.5 rounded-full px-5 pt-0.5 text-lg leading-none font-bold whitespace-nowrap transition-colors duration-300 has-checked:bg-(--dip) has-checked:text-(--dip-text) has-focus-visible:outline-3 has-focus-visible:-outline-offset-5 has-focus-visible:outline-pink";

/** Milk first, dark second and so on, in the same place for every dessert. */
function Prices({ line, size, chosen }: { line: ProductLine; size?: SizeId; chosen?: Chocolate }) {
  return (
    <ul className="grid grid-cols-5">
      {line.variants.map((variant) => {
        const { chocolate } = variant;
        const amount = priceOf(variant, size);
        const label = variant.printedName ?? chocolateNames[chocolate].replace(" Chocolate", "");
        return (
          <li key={chocolate} className={columns[chocolate]}>
            <Link
              href={dessertHref(line.slug, chocolate, size)}
              className="group/price relative flex h-full flex-col items-center gap-2 py-2 text-center"
            >
              <span aria-hidden="true" className="relative size-7 transition-[scale] duration-300 ease-pour group-hover/price:scale-120 sm:size-8">
                <span className={`absolute -inset-1.5 rounded-full bg-chocolate transition-[scale] duration-300 ease-pour ${chosen === chocolate ? "" : "scale-50"}`} />
                <span className={`absolute -inset-0.75 rounded-full bg-pink transition-[scale] duration-300 ease-pour ${chosen === chocolate ? "" : "scale-50"}`} />
                <span className="absolute inset-0 rounded-full" style={{ background: swatches[chocolate] }} />
              </span>
              <span className={`flex flex-1 items-start text-[0.95rem] leading-tight sm:text-lg sm:leading-tight ${chosen === chocolate ? "font-extrabold" : "font-medium"}`}>
                <span className="sr-only">{line.name}, </span>
                {label}
                <span className="sr-only">
                  {nameOf(variant).slice(label.length)}
                  {size && `, ${size}`},{" "}
                </span>
              </span>
              <Price amount={amount} className="text-[1.35rem] sm:text-3xl shallow:text-[1.35rem]" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

type RowProps = { line: ProductLine; chosen?: Chocolate; before?: Chocolate; still?: boolean };

function Row({ line, chosen, before, still }: RowProps) {
  const [width, height] = dessertShapes[line.slug];
  const drawing = (
    <div className="origin-bottom transition-transform duration-500 ease-pour group-hover/row:scale-105">
      <Dessert
        dessert={line.slug}
        chocolate={chosen ?? wears[line.slug]}
        over={before}
        className="block"
        style={{ width: `calc(${width} * var(--unit))`, height: `calc(${height} * var(--unit))` }}
      />
    </div>
  );
  return (
    <li className="group/row gutter grid grid-cols-[36vw_minmax(0,1fr)] items-end gap-x-5 border-b-2 border-chocolate pt-8 [--unit:min(36vw/540,15rem/526)] beside:grid-cols-[24vw_1fr_minmax(26rem,38vw)] beside:gap-x-[3vw] beside:pt-10 beside:[--unit:min(24vw/540,40svh/526)] shallow:grid-cols-[18vw_1fr_21rem] shallow:[--unit:min(18vw/540,56svh/526)]">
      <Link
        href={dessertHref(line.slug, chosen)}
        tabIndex={-1}
        aria-hidden="true"
        className="flex justify-center self-end"
      >
        {still ? drawing : <Travelling slug={line.slug}>{drawing}</Travelling>}
      </Link>
      <div className="self-center pb-5 beside:pb-10">
        <h2 className="headline text-berry [--size:clamp(1.35rem,7.2vw,3.6rem)] beside:[--size:clamp(1.8rem,3.7vw,5rem)]">
          <Link
            href={dessertHref(line.slug, chosen)}
            className="block decoration-[0.06em] underline-offset-[0.12em] hover:underline"
          >
            {line.name}
          </Link>
        </h2>
        {line.extras.length > 0 && (
          <p className="mt-3 text-base leading-snug sm:text-lg sm:leading-snug">
            <span className="font-extrabold">Extras: </span>
            {line.extras.map(({ name, price }, i) => (
              <span key={name}>
                {i > 0 && ", "}
                {name}&nbsp;₹{price}
              </span>
            ))}
          </p>
        )}
      </div>
      <div className="col-span-2 -mx-2 grid gap-4 border-t-2 border-chocolate py-4 beside:col-span-1 beside:mx-0 beside:self-center beside:border-0 beside:pt-0 beside:pb-10">
        {line.sizes ? (
          line.sizes.map((size) => (
            <div key={size.id}>
              <p className="px-2 pb-1 text-base leading-snug sm:text-lg">
                <span className="font-extrabold">{size.label},</span> {size.servings}
              </p>
              <Prices line={line} size={size.id} chosen={chosen} />
            </div>
          ))
        ) : (
          <Prices line={line} chosen={chosen} />
        )}
      </div>
    </li>
  );
}

type BoardProps = {
  chocolate?: Chocolate;
  kind?: Kind;
  /** The filters in the address, while this page is the one showing. */
  arrived?: string;
  still?: boolean;
};

function Board({ chocolate, kind, arrived, still }: BoardProps) {
  const [choice, setChoice] = useState<{ chosen?: Chocolate; before?: Chocolate; kind?: Kind }>({
    chosen: chocolate,
    kind,
  });
  // As in Product: a link here wins over filters left from last time.
  const [seen, setSeen] = useState(arrived);
  if (arrived && arrived !== seen) {
    setSeen(arrived);
    if (chocolate !== choice.chosen || kind !== choice.kind) setChoice({ chosen: chocolate, kind });
  }
  const { chosen, before } = choice;
  const lines = menu.filter(
    (line) =>
      (!choice.kind || line.kind === choice.kind) &&
      (!chosen || line.variants.some((variant) => variant.chocolate === chosen)),
  );

  const choose = (next: Pick<typeof choice, "chosen" | "kind">) => {
    setChoice({ ...next, before: next.chosen === chosen ? undefined : chosen });
    rememberInAddress({ chocolate: next.chosen, kind: next.kind });
  };

  const options = [undefined, ...chocolates];
  return (
    <>
      <fieldset className="relative z-21 mt-7 -mb-1 flex flex-wrap gap-x-0 gap-y-1 sm:gap-1 px-[calc(clamp(1.25rem,3.2vw,4rem)-0.25rem)]">
        <legend className="sr-only">Show</legend>
        {kinds.map(({ id, label }) => (
          <label key={label} className={`${pill} max-sm:px-2.5 max-sm:text-base`}>
            <input
              type="radio"
              name="kind"
              checked={choice.kind === id}
              onChange={() => choose({ chosen, kind: id })}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <fieldset className="sticky top-(--bar-room) z-20 mt-6 min-w-0 border-y-2 border-chocolate bg-pink before:absolute before:inset-x-0 before:bottom-full before:h-(--bar-room) before:bg-pink shallow:static shallow:before:hidden">
        <legend className="sr-only">Chocolate</legend>
        {/* relative, or the hidden inputs escape the scroller and widen the page. */}
        <div className="relative flex gap-1 overflow-x-auto overscroll-x-contain px-[calc(clamp(1.25rem,3.2vw,4rem)-0.25rem)] py-2 [scrollbar-width:none]">
          {options.map((id) => (
            <label key={id ?? "any"} className={pill}>
              <input
                type="radio"
                name="chocolate"
                checked={chosen === id}
                onChange={(event) => {
                  choose({ chosen: id, kind: choice.kind });
                  event.target.parentElement?.scrollIntoView({ block: "nearest", inline: "center" });
                }}
                className="sr-only"
              />
              {id && (
                <span aria-hidden="true" className="size-6 rounded-full bg-cream p-0.5">
                  <span className="block size-full rounded-full" style={{ background: swatches[id] }} />
                </span>
              )}
              {id ? chocolateNames[id].replace(" Chocolate", "") : "Any chocolate"}
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className="sr-only">
        {lines.length} {lines.length === 1 ? "dessert" : "desserts"}
      </p>
      {lines.length > 0 ? (
        <ul>
          {lines.map((line) => (
            <Row key={line.slug} line={line} chosen={chosen} before={before} still={still} />
          ))}
        </ul>
      ) : null}
    </>
  );
}

function BoardFromAddress() {
  const query = useSearchParams();
  const showing = usePathname() === "/menu";
  const chocolate = chocolates.find((id) => id === query.get("chocolate"));
  const kind = kinds.find(({ id }) => id && id === query.get("kind"))?.id;
  return (
    <Board
      chocolate={chocolate}
      kind={kind}
      arrived={showing ? `${chocolate} ${kind}` : undefined}
    />
  );
}

/** The whole menu. Choosing a chocolate pours it over every dessert at once. */
export function MenuBoard() {
  return (
    <Suspense fallback={<Board still />}>
      <BoardFromAddress />
    </Suspense>
  );
}
