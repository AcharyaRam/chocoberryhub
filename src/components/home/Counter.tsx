"use client";

import { useRef, useState } from "react";
import { menu, type Chocolate, type SizeId } from "@/data/menu";
import { glideTo } from "@/lib/scroll";
import { PickChocolate } from "./PickChocolate";
import { Range } from "./Range";

type Choice = { slug: string; chocolate: Chocolate; over?: Chocolate };

/** The range and the chocolate switcher share one choice. */
export function Counter() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [choice, setChoice] = useState<Choice>({ slug: "strawberry-bowl", chocolate: "triple" });
  const [size, setSize] = useState<SizeId>("regular");
  const index = menu.findIndex((line) => line.slug === choice.slug);

  const pick = (slug: string, chocolate: Chocolate) => {
    setChoice({ slug, chocolate });
    const heading = headingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    const top = heading.getBoundingClientRect().top + window.scrollY;
    glideTo(top - Math.min(84, window.innerHeight * 0.09), 1.4);
  };

  const step = (by: 1 | -1) => {
    const line = menu[(index + by + menu.length) % menu.length];
    // Keep the same chocolate when this dessert comes in it.
    const same = line.variants.find((variant) => variant.chocolate === choice.chocolate);
    setChoice({ slug: line.slug, chocolate: (same ?? line.variants[0]).chocolate });
  };

  return (
    <>
      <Range onPick={pick} />
      <PickChocolate
        line={menu[index]}
        chocolate={choice.chocolate}
        over={choice.over}
        size={size}
        headingRef={headingRef}
        onChocolate={(chocolate) => setChoice({ ...choice, chocolate, over: choice.chocolate })}
        onSize={setSize}
        onStep={step}
      />
    </>
  );
}
