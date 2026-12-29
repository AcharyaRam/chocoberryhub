"use client";

import { Arrow } from "@/components/brand/Doodles";
import { useStoreData } from "@/components/layout/StoreProvider";
import { resolveImageUrl } from "@/lib/static-images";
import { PartyForm } from "./PartyForm";
import css from "./parties.module.css";

export function PartiesHero() {
  const { content, products } = useStoreData();
  const platterProduct = products.find((p) => p.slug === "fruit-dish-platter");
  const image = resolveImageUrl(
    content.partiesImageUrl || platterProduct?.imageUrl || "static:range/fruit-dish-platter",
  );
  const words = (content.partiesHeading || "Planning a party?").trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : "";
  const leading = words.join(" ");

  return (
    <section data-ground="berry" className={css.ask}>
      <div>
        <h1>
          <span>{leading || "Planning"}</span> {lastWord && <span>{lastWord}</span>}
        </h1>
        <p className={css.note}>
          {content.partiesNote || "Party orders accepted"}
          <Arrow order={1} />
        </p>
        <div className={css.platter}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
          <img
            loading="lazy"
            decoding="async"
            src={image.src}
            width={image.width}
            height={image.height}
            alt="A Fruit Dish Platter for parties"
          />
        </div>
      </div>
      <PartyForm />
    </section>
  );
}
