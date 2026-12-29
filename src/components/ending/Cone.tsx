"use client";

import { useStoreData } from "@/components/layout/StoreProvider";
import { ConeShow } from "./ConeShow";
import css from "./ending.module.css";

/**
 * The Strawberry Cone showcase below the featured desserts.
 */
export function Cone() {
  const { content, products } = useStoreData();
  const coneProduct = products.find((p) => p.slug === "strawberry-cone");
  if (!content.coneEnabled || (coneProduct && !coneProduct.isAvailable)) return null;

  return (
    <div id="pick" className={css.cone}>
      <ConeShow />
    </div>
  );
}
