"use client";

import { useNight } from "@/lib/useNight";
import css from "./opening.module.css";

/** Open or not, by Vadodara time. The wording is the site's own. */
export function OpenSign() {
  const { night, headline, detail } = useNight();
  const [until, rest] = detail.split(/(?<=\.) /);
  return (
    <p className={css.open} data-open={Boolean(night?.open)}>
      <strong>{headline}</strong> <span>{until}</span> {rest && <span className={css.openRest}>{rest}</span>}
    </p>
  );
}
