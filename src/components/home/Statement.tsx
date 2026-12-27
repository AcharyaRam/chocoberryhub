"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useEffect, useRef } from "react";
import { MeltEdge } from "@/components/ui/MeltEdge";

const words = "Because every bite is a little piece of happiness.".split(" ");

/** What the melt arrives at: the owners' own line, on nothing but chocolate. */
export function Statement() {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = ref.current;
    if (!heading || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.from("[data-word]", {
        yPercent: 70,
        opacity: 0,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: { trigger: heading, start: "top 88%", end: "top 30%", scrub: 0.6 },
      });
    }, heading);
    return () => context.revert();
  }, []);

  return (
    <section
      data-ground="chocolate"
      className="relative flex min-h-svh items-center bg-chocolate py-28 motion-reduce:pt-72 [[data-simple=true]+&]:pt-72"
    >
      <div className="hidden motion-reduce:block [[data-simple=true]+*_&]:block">
        <MeltEdge color="var(--color-pink)" gloss="var(--color-cream)" drop={190} seed={33} />
      </div>
      <h2
        ref={ref}
        className="headline gutter relative max-w-[15ch] text-pink [--size:clamp(2.4rem,12.3vw,7rem)] md:[--size:clamp(4rem,9.4vw,12rem)]"
      >
        {words.map((word, i) => (
          <Fragment key={i}>
            <span data-word className="inline-block">
              {word}
            </span>{" "}
          </Fragment>
        ))}
      </h2>
    </section>
  );
}
