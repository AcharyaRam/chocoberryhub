"use client";

import { useRef, useState } from "react";
import { PickChocolate } from "@/components/home/PickChocolate";
import { menu, type Chocolate, type SizeId } from "@/data/menu";

/**
 * The existing "Pick your chocolate" section, unchanged. On the current home
 * page the sideways counter holds its choice; here nothing else does, so this
 * keeps it until Phase D rebuilds the section.
 */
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
