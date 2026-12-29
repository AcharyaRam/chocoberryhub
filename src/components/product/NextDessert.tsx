"use client";

import Link from "next/link";
import { Arrow, Blot } from "@/components/brand/Doodles";
import { Travelling } from "@/components/desserts/Travelling";
import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import { dessertHref } from "@/lib/address";
import { startingPriceOfProduct } from "@/lib/store-types";
import { Poured } from "./Poured";
import { scenes } from "./scenes";
import css from "./next.module.css";

/** The way on. The whole sheet is the link, and the dessert grows into its page. */
export function NextDessert({ currentSlug }: { currentSlug: string }) {
  const { products } = useStoreData();
  if (products.length === 0) return null;
  const index = products.findIndex((p) => p.slug === currentSlug);
  const next = products[(index + 1) % products.length];
  if (!next || next.slug === currentSlug) return null;

  const { from, varies } = startingPriceOfProduct(next);
  const firstOption = next.variants.find((v) => v.isEnabled)?.optionKey ?? next.variants[0]?.optionKey ?? "milk";
  const parts = next.scene?.name ?? scenes[next.slug]?.name ?? next.name.split(" ");

  return (
    <section data-ground="chocolate" className={css.next}>
      <Link href={dessertHref(next.slug)} className={css.sheet} data-line={next.slug}>
        <span className={css.paper} />
        <span className={css.picture}>
          <Travelling slug={next.slug}>
            <span className={css.lean}>
              <Poured slug={next.slug} chocolate={firstOption} lazy silent />
            </span>
          </Travelling>
        </span>
        <span className={css.words}>
          <span className={css.after}>
            Next
            <Arrow className={css.arrow} order={0} />
          </span>
          <span className={css.name}>
            {parts.map((part, i, all) => (
              <span key={`${part}-${i}`}>
                {part}
                {i < all.length - 1 && " "}
              </span>
            ))}
          </span>
          <span className={css.price}>
            <Blot>
              {varies && <small>from</small>} ₹{from}
            </Blot>
          </span>
        </span>
      </Link>
      <ButtonLink kind="quiet" href="/desserts">
        See all desserts
      </ButtonLink>
    </section>
  );
}
