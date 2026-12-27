"use client";

import { useRef, useState } from "react";
import { AddButton, Button } from "@/components/ui/Button";
import { ChocolatePicker } from "@/components/ui/ChocolatePicker";
import { DippedStrawberry } from "@/components/ui/DippedStrawberry";
import { Price } from "@/components/ui/Price";
import { SizePicker } from "@/components/ui/SizePicker";
import { chocolateNames, findLine, priceOf, type Chocolate, type SizeId } from "@/data/menu";

const bowl = findLine("strawberry-bowl");
const brownie = findLine("brownie-bowl");
const tripleBrownie = brownie.variants[4];

/** Prices, sizes and chocolate choice, with real items from the menu. */
export function PriceBoard() {
  const [chocolate, setChocolate] = useState<Chocolate>("triple");
  const [size, setSize] = useState<SizeId>("regular");
  const berry = useRef<HTMLDivElement>(null);
  const chosen = bowl.variants.find((v) => v.chocolate === chocolate) ?? bowl.variants[0];

  /** The strawberry ducks under and comes back up in its new chocolate. */
  function dipInto(next: Chocolate) {
    setChocolate(next);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    berry.current?.animate(
      [{}, { translate: "0 9%", rotate: "4deg", offset: 0.35 }, {}],
      { duration: 750, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }

  return (
    <>
      <div className="grid items-center gap-x-[6vw] gap-y-10 lg:grid-cols-[5fr_6fr]">
        <div className="relative mx-auto w-full max-w-110 lg:max-w-none">
          <div ref={berry} className="w-[78%] lg:w-[80%]">
            <DippedStrawberry chocolate={chocolate} className="w-full rotate-10" />
          </div>
          <Price
            amount={priceOf(chosen)}
            className="absolute right-0 bottom-0 text-[clamp(4rem,7vw,7.5rem)]"
          />
        </div>
        <div>
          <h3 className="headline mb-5 text-berry [--size:clamp(2rem,9.6vw,4.5rem)] lg:[--size:clamp(2.6rem,4.6vw,5rem)]">
            {bowl.name}
          </h3>
          <ChocolatePicker line={bowl} value={chocolate} onChange={dipInto} />
          <Button className="mt-8 w-full sm:w-auto">Add to cart</Button>
        </div>
      </div>

      <div className="mt-20 grid items-end gap-x-[6vw] gap-y-8 lg:mt-28 lg:grid-cols-[5fr_6fr]">
        <div>
          <h3 className="headline text-berry [--size:clamp(2rem,9.6vw,4.5rem)] lg:[--size:clamp(2.6rem,4.6vw,5rem)]">
            {brownie.name}
          </h3>
          <p className="mt-3 max-w-[46ch] text-xl leading-snug">
            <strong className="block text-2xl font-extrabold">
              {chocolateNames[tripleBrownie.chocolate]}
            </strong>
            {tripleBrownie.description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-7">
          <SizePicker line={brownie} value={size} onChange={setSize} />
          <div className="flex items-center gap-6">
            <Price
              amount={priceOf(tripleBrownie, size)}
              className="text-[clamp(3.5rem,5.4vw,5.5rem)]"
            />
            <AddButton label={`Add ${chocolateNames[tripleBrownie.chocolate]} ${brownie.name} to cart`} />
          </div>
        </div>
      </div>
    </>
  );
}
