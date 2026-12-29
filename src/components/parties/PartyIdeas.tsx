"use client";

import Link from "next/link";
import { useStoreData } from "@/components/layout/StoreProvider";
import { dessertHref } from "@/lib/address";
import { resolveProductCardImage } from "@/lib/static-images";
import { startingPriceOfProduct } from "@/lib/store-types";
import css from "./parties.module.css";

/** What there is to choose from, at a glance. */
export function PartyIdeas() {
  const { products, content } = useStoreData();
  const available = products.filter((p) => p.isAvailable);
  const parts = (content.partiesIdeasHeading || "Pick from all eight.").trim().split(/\s+/);
  const splitAt = Math.min(2, Math.max(1, parts.length - 1));
  const firstHalf = parts.slice(0, splitAt).join(" ");
  const secondHalf = parts.slice(splitAt).join(" ");

  return (
    <section data-ground="chocolate" className={css.ideas}>
      <h2>
        <span>{firstHalf}</span> {secondHalf && <span>{secondHalf}</span>}
      </h2>
      <ul>
        {available.map((line) => {
          const image = resolveProductCardImage(line);
          const { from, varies } = startingPriceOfProduct(line);
          return (
            <li key={line.slug} data-line={line.slug}>
              <Link href={dessertHref(line.slug)}>
                <span className={css.picture}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
                  <img loading="lazy" decoding="async" src={image.src} width={image.width} height={image.height} alt="" />
                </span>
                <span className={css.name}>{line.name}</span>
                <span className={css.price}>
                  {varies && "from "}₹{from}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
