"use client";

import { Arrow } from "@/components/brand/Doodles";
import { useNight } from "@/lib/useNight";
import css from "./visit.module.css";
import { NightBar } from "./NightBar";

/** Whether the stall is open at this very minute, and how much of the night is left. */
export function OpenNow() {
  const { night, headline, detail } = useNight();
  return (
    <section data-ground="chocolate" data-open={night?.open ?? false} className={css.now}>
      <h1 data-waiting={!night || undefined}>{headline}</h1>
      <p className={css.detail}>{detail}</p>
      <div className={css.bar}>
        <NightBar elapsed={night?.open ? night.elapsed : 0} />
        <p className={css.barNote}>
          a piece gone every hour
          <Arrow className={css.barArrow} order={1} />
        </p>
      </div>
    </section>
  );
}
