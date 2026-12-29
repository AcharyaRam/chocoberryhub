"use client";

import { ButtonLink } from "@/components/ui/Button";
import { directionsUrl, stall } from "@/data/stall";
import { useNight } from "@/lib/useNight";

/** Ends a page with the one thing to know next: are they open. */
export function OpenTonight() {
  const { headline, detail } = useNight();
  return (
    <section data-ground="chocolate" className="relative bg-chocolate pt-24 pb-24 text-cream sm:pt-32 sm:pb-32">
      <div className="gutter relative flex flex-col items-start justify-between gap-8 beside:flex-row beside:items-end">
        <div>
          <h2 className="headline text-pink [--size:clamp(2.6rem,12vw,6rem)] beside:[--size:clamp(3rem,7.6vw,10rem)]">
            {headline}
          </h2>
          <p className="mt-4 text-pretty text-xl leading-snug font-medium sm:text-3xl sm:leading-snug">
            {detail} <span className="block">{stall.address}</span>
          </p>
        </div>
        <ButtonLink href={directionsUrl} target="_blank" rel="noopener">
          Get directions
        </ButtonLink>
      </div>
    </section>
  );
}
