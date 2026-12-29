"use client";

import Link from "next/link";
import { Call, Clock, Instagram, Place } from "@/components/brand/Icons";
import { useStoreData } from "@/components/layout/StoreProvider";
import { places } from "@/data/places";
import { buildCallUrl, spokenPhoneNumber } from "@/lib/store-types";
import { DippedName } from "./DippedName";
import css from "./ending.module.css";
import { Shore } from "./Shore";

/** The end of the page: the curve with the game, three short columns, and the name taking its own dip. */
export function Ending() {
  const { settings } = useStoreData();
  const [building, ...area] = settings.address.split(", ");
  return (
    <footer data-ground="pink" className={css.ending}>
      <Shore />
      <div className={css.columns}>
        <nav aria-label="Explore" className={css.column}>
          <h2 className={css.head}>Explore</h2>
          <ul>
            {places.map(({ name, href }) => (
              <li key={href}>
                <Link href={href}>{name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={css.column}>
          <h2 className={css.head}>Follow</h2>
          <ul>
            <li>
              <a href={settings.instagramUrl} target="_blank" rel="noopener">
                <Instagram className={css.icon} />
                Instagram
              </a>
            </li>
          </ul>
        </div>
        <div className={css.column}>
          <h2 className={css.head}>Contact</h2>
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
              <a href={settings.mapsUrl} target="_blank" rel="noopener">
                <Place className={css.icon} />
                <span>
                  {building}
                  {area.length > 0 && (
                    <>
                      , <span className={css.whole}>{area.join(", ")}</span>
                    </>
                  )}
                </span>
              </a>
            </li>
            <li>
              <p>
                <Clock className={css.icon} />
                {settings.hoursLabel}
              </p>
            </li>
            {settings.fssai && (
              <li>
                <p>FSSAI {settings.fssai}</p>
              </li>
            )}
          </ul>
        </div>
      </div>
      <DippedName />
    </footer>
  );
}
