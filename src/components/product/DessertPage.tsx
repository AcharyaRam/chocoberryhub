import type { Metadata } from "next";
import { sharing } from "@/lib/sharing";
import { OpenTonight } from "@/components/visit/OpenTonight";
import { findLine, menu, startingPrice } from "@/data/menu";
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
 * Each dessert has its own folder in src/app/(site)/desserts, not one shared
 * [dessert] route. A fixed page is fetched whole before it is tapped, so it
 * opens at once and the drawing can travel into it.
 */
export function DessertPage({ slug }: { slug: string }) {
  const index = menu.findIndex((line) => line.slug === slug);
  return (
    <main>
      <Product line={findLine(slug)} />
      <NextDessert line={menu[(index + 1) % menu.length]} />
      <OpenTonight />
    </main>
  );
}
