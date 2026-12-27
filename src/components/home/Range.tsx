"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type FocusEvent } from "react";
import { Dessert, dessertShapes } from "@/components/desserts/Dessert";
import { swatches } from "@/components/ui/ChocolatePicker";
import { MeltEdge } from "@/components/ui/MeltEdge";
import { Price } from "@/components/ui/Price";
import { menu, priceOf, type Chocolate } from "@/data/menu";

/** What each dessert wears on the counter, chosen so neighbours differ. */
const wears: Record<string, Chocolate> = {
  "brownie-bowl": "white",
  "brownie-waffle-cone": "milk",
  "brownie-waffle-bowl": "dark",
  "strawberry-cone": "white",
  "strawberry-bowl": "milk",
  "strawberry-in-glass": "dark",
  "strawberry-in-plate": "triple",
  "fruit-dish-platter": "dark",
};

const WIDE = "(min-aspect-ratio: 5/4) and (min-height: 561px) and (prefers-reduced-motion: no-preference)";

type Props = { onPick: (slug: string, chocolate: Chocolate) => void };

/**
 * All eight desserts on one long counter. On wide screens scrolling walks you
 * along it. On phones, and with animations off, you swipe it yourself.
 */
export function Range({ onPick }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const rail = railRef.current;
    if (!track || !rail) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add(WIDE, () => {
      const lean = gsap.quickTo(rail, "--lean", { duration: 0.6, ease: "power3.out" });
      const walk = (self: ScrollTrigger) => {
        gsap.set(rail, { x: -self.progress * Math.max(0, rail.scrollWidth - window.innerWidth) });
        lean(gsap.utils.clamp(-7, 7, self.getVelocity() / 420));
      };
      const trigger = ScrollTrigger.create({
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        onUpdate: walk,
        onRefresh: walk,
      });
      const settle = () => lean(0);
      ScrollTrigger.addEventListener("scrollEnd", settle);
      return () => {
        ScrollTrigger.removeEventListener("scrollEnd", settle);
        trigger.kill();
        gsap.set(rail, { clearProps: "x,--lean" });
      };
    });
    return () => media.revert();
  }, []);

  /** Tabbing along the counter walks it too. */
  const follow = (event: FocusEvent<HTMLButtonElement>) => {
    const track = trackRef.current;
    const rail = railRef.current;
    if (!track || !rail || !event.target.matches(":focus-visible")) return;
    if (!window.matchMedia(WIDE).matches) return;
    const item = event.target.parentElement as HTMLElement;
    const travel = rail.scrollWidth - window.innerWidth;
    const wanted = item.offsetLeft + item.offsetWidth / 2 - window.innerWidth / 2;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const room = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (gsap.utils.clamp(0, travel, wanted) / travel) * room });
  };

  return (
    <section
      id="range"
      data-ground="pink"
      aria-label="The desserts"
      className="relative bg-pink pt-32 [--front:12.5rem] [--slot:min(76vw,24rem)] [--unit:min(40svh/544,22rem/544,var(--slot)*0.94/540)] sm:pt-40 beside:[--slot:min(30vw,54svh)] beside:[--unit:min(46svh/544,var(--slot)*0.88/540)] shallow:[--slot:16rem]"
    >
      <MeltEdge
        color="var(--color-chocolate)"
        gloss="var(--color-coat-milk)"
        drop={150}
        shape="corners"
        seed={18}
      />
      <div
        ref={trackRef}
        className="counter:h-[calc(100svh+8*var(--slot)+2*clamp(1.25rem,3.2vw,4rem)-100vw)]"
      >
        <div className="flex flex-col overflow-clip counter:sticky counter:top-0 counter:h-svh">
          <h2 className="headline gutter pt-6 pb-10 text-berry [--size:clamp(2.3rem,10.4vw,5.5rem)] beside:pt-[7svh] beside:[--size:min(6.8vw,11.5svh)]">
            <span className="block beside:inline">Brownies.</span>{" "}
            <span className="block beside:inline">Chocolates.</span>{" "}
            <span className="block">Pure happiness.</span>
          </h2>
          <div className="relative mt-auto">
            {/* The counter itself, one unbroken front. */}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-(--front) border-t-10 border-coat-milk bg-chocolate" />
            <div className="snap-x snap-mandatory scroll-px-5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] pointer-fine:[scrollbar-color:var(--color-pink)_var(--color-chocolate)] pointer-fine:[scrollbar-width:auto] counter:snap-none counter:overflow-visible">
              <ul ref={railRef} className="gutter relative flex w-max items-end">
                {menu.map((line) => {
                  const [width, height] = dessertShapes[line.slug];
                  const from = Math.min(...line.variants.map((variant) => priceOf(variant)));
                  return (
                    <li key={line.slug} className="w-(--slot) shrink-0 snap-start">
                      <button
                        type="button"
                        onFocus={follow}
                        onClick={() => onPick(line.slug, wears[line.slug])}
                        className="group block w-full cursor-pointer text-left -outline-offset-3 focus-visible:outline-cream"
                      >
                        <span className="flex h-[calc(544*var(--unit))] items-end justify-center">
                          <span className="block origin-bottom rotate-[calc(var(--lean,0)*1deg)] will-change-transform">
                            <Dessert
                              dessert={line.slug}
                              chocolate={wears[line.slug]}
                              className="block origin-bottom transition-transform duration-500 ease-pour group-hover:-translate-y-3 group-hover:scale-104 group-focus-visible:-translate-y-3"
                              style={{
                                width: `calc(${width} * var(--unit))`,
                                height: `calc(${height} * var(--unit))`,
                              }}
                            />
                          </span>
                        </span>
                        <span className="flex h-(--front) flex-col justify-between px-2 pt-8 pb-6 sm:px-3 text-cream">
                          <span className="headline block text-pink [--size:clamp(1.7rem,calc(var(--slot)*0.1),3.4rem)]">
                            {line.name}
                          </span>
                          <span className="flex items-end justify-between gap-3">
                            <span className="flex items-baseline gap-2 text-lg leading-none font-medium">
                              {line.variants.some((variant) => priceOf(variant) !== from) || line.sizes ? "From" : ""}
                              <Price amount={from} className="text-3xl" />
                            </span>
                            <span aria-hidden="true" className="flex gap-1 sm:gap-1.5 shallow:gap-1">
                              {line.variants.map(({ chocolate }) => (
                                <span
                                  key={chocolate}
                                  className="size-4.5 rounded-full sm:size-5.5 shallow:size-4.5 bg-cream p-[2px]"
                                >
                                  <span className="block size-full rounded-full" style={{ background: swatches[chocolate] }} />
                                </span>
                              ))}
                            </span>
                          </span>
                          <span className="sr-only">
                            Choose from {line.variants.length} chocolates
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
