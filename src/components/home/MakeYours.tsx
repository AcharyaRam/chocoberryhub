"use client";

import { useRef, useState } from "react";
import { menu, type Chocolate, type SizeId } from "@/data/menu";
import { PickChocolate } from "./PickChocolate";

/** Holds the choice for "Pick your chocolate", which can show any dessert. */
export function MakeYours() {
  const heading = useRef<HTMLHeadingElement>(null);
  const [choice, setChoice] = useState<{ slug: string; chocolate: Chocolate; over?: Chocolate }>({
    slug: "strawberry-bowl",
    chocolate: "triple",
  });
  const [size, setSize] = useState<SizeId>("regular");
  const index = menu.findIndex((line) => line.slug === choice.slug);

  return (
    <PickChocolate
      line={menu[index]}
      chocolate={choice.chocolate}
      over={choice.over}
      size={size}
      headingRef={heading}
      onChocolate={(chocolate) => setChoice({ ...choice, chocolate, over: choice.chocolate })}
      onSize={setSize}
      onStep={(by) => {
        const line = menu[(index + by + menu.length) % menu.length];
        const same = line.variants.find((variant) => variant.chocolate === choice.chocolate);
        setChoice({ slug: line.slug, chocolate: (same ?? line.variants[0]).chocolate });
      }}
    />
  );
}
