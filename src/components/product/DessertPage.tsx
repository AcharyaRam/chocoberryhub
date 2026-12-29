import type { Metadata } from "next";
import { OpenTonight } from "@/components/visit/OpenTonight";
import { findLine, startingPrice } from "@/data/menu";
import { sharing } from "@/lib/sharing";
import { NextDessert } from "./NextDessert";
import { Product } from "./Product";

export function dessertMetadata(slug: string): Metadata {
  const line = findLine(slug);
  const { from, varies } = startingPrice(line);
  return {
    title: line.name,
    ...sharing(
      `${line.name} | ChocoBerry Hub`,
      `${line.about.replace("{chocolate}", "chocolate")} ${varies ? "From " : ""}₹${from}.`,
      `/desserts/${slug}`,
    ),
  };
}

/**
 * Each dessert has its own folder in src/app/(site)/desserts, and [slug] serves
 * any newly created desserts added from the Admin Panel.
 */
export function DessertPage({ slug }: { slug: string }) {
  return (
    <main>
      <Product slug={slug} />
      <NextDessert currentSlug={slug} />
      <OpenTonight />
    </main>
  );
}
