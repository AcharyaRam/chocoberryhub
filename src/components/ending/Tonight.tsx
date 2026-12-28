"use client";

import { Arrow } from "@/components/brand/Doodles";
import { NightBar } from "@/components/home/NightBar";
import { ButtonLink } from "@/components/ui/Button";
import { MeltEdge } from "@/components/ui/MeltEdge";
import { directionsUrl, stall } from "@/data/stall";
import { useNight } from "@/lib/useNight";
import css from "./ending.module.css";

/** Whether the stall is open at this very minute, how much of the night is left, and where. */
export function Tonight() {
  const { night, headline, detail } = useNight();
  return (
    <section id="visit" data-ground="chocolate" data-open={night?.open ?? false} className={css.tonight}>
      <MeltEdge color="var(--color-berry)" gloss="var(--color-pink)" drop={170} seed={77} />
      <h2>{headline}</h2>
      <p className={css.detail}>{detail}</p>
      <div className={css.where}>
        <div className={css.bar}>
          <NightBar elapsed={night?.open ? night.elapsed : 0} />
          <p className={css.barNote}>
            a piece gone every hour
            <Arrow className={css.barArrow} order={1} />
          </p>
        </div>
        <div className={css.address}>
          <address>
            {stall.address.split(", ").map((part, i, all) => (
              <span key={part}>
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
