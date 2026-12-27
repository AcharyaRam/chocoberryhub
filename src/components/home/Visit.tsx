"use client";

import { ButtonLink } from "@/components/ui/Button";
import { MeltEdge } from "@/components/ui/MeltEdge";
import { directionsUrl, stall } from "@/data/stall";
import { useNight } from "@/lib/useNight";
import { NightBar } from "./NightBar";

/** Address, hours, and whether the stall is open at this very minute. */
export function Visit() {
  const { night, headline, detail } = useNight();
  return (
    <section
      id="visit"
      data-ground="chocolate"
      data-open={night?.open ?? false}
      className="relative bg-chocolate pt-52 pb-28 text-cream sm:pt-64 sm:pb-40"
    >
      <MeltEdge color="var(--color-berry)" gloss="var(--color-pink)" drop={200} seed={77} />
      <div className="gutter relative">
        <h2 className="headline text-pink [--size:clamp(2.7rem,12.6vw,6rem)] beside:[--size:clamp(3.4rem,10.4vw,14rem)]">
          {headline}
        </h2>
        <p className="mt-4 text-2xl leading-tight font-medium sm:text-4xl">{detail}</p>
        <div className="mt-12 sm:mt-16">
          <NightBar elapsed={night?.open ? night.elapsed : 0} />
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-8 sm:mt-20 beside:flex-row beside:items-end">
          <address className="text-[clamp(1.7rem,4.2vw,4.2rem)] leading-[1.08] font-extrabold tracking-[-0.02em] not-italic">
            {stall.address.split(", ").map((part, i, all) => (
              <span key={part} className="block">
                {part}
                {i < all.length - 1 && ","}
              </span>
            ))}
          </address>
          <ButtonLink href={directionsUrl} target="_blank" rel="noopener">
            Get directions
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
