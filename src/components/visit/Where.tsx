"use client";

import { Call, Instagram } from "@/components/brand/Icons";
import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { buildCallUrl, spokenPhoneNumber } from "@/lib/store-types";
import css from "./visit.module.css";

/** The address, as large as it matters, and who to ring from the road. */
export function Where() {
  const { settings } = useStoreData();
  const parts = settings.address.split(", ");
  return (
    <section data-ground="pink" className={css.where}>
      <div>
        <h2 className="sr-only">Where we are</h2>
        <address>
          {parts.map((part, i) => (
            <span key={`${part}-${i}`}>
              {part}
              {i < parts.length - 1 && ","}
            </span>
          ))}
        </address>
        <ButtonLink href={settings.mapsUrl} target="_blank" rel="noopener" className={css.directions}>
          Get directions
        </ButtonLink>
      </div>
      <div className={css.contact}>
        <h2>Lost? Call us.</h2>
        <ul>
          {settings.makers.map(({ name, phone }) => (
            <li key={`${name}-${phone}`}>
              <a href={buildCallUrl(phone)}>
                <Call className={css.icon} />
                <span>
                  {name} <span className={css.whole}>{spokenPhoneNumber(phone)}</span>
                </span>
              </a>
            </li>
          ))}
          <li>
            <a href={settings.instagramUrl} target="_blank" rel="noopener">
              <Instagram className={css.icon} />
              Instagram
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
