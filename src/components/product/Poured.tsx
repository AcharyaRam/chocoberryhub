import { useStoreData } from "@/components/layout/StoreProvider";
import { resolveProductVariantPicture } from "@/lib/static-images";
import { variantDisplayName } from "@/lib/store-types";
import css from "./poured.module.css";

type Props = {
  slug: string;
  chocolate: string;
  /** What it was in before. The new picture runs down over it. */
  before?: string;
  lazy?: boolean;
  /** Beside its own name in words. */
  silent?: boolean;
};

/** A dessert in one chocolate. Another chocolate pours down over the last. */
export function Poured({ slug, chocolate, before, lazy, silent }: Props) {
  const { products, chocolates } = useStoreData();
  const product = products.find((p) => p.slug === slug);
  if (!product) return null;

  const now = resolveProductVariantPicture(product, chocolate);
  const old =
    before && product.variants.some((item) => item.isEnabled && item.optionKey === before)
      ? resolveProductVariantPicture(product, before)
      : undefined;
  const pours = Boolean(old && old.image.src !== now.image.src);
  const shownVariant = now.shownOptionKey
    ? product.variants.find((v) => v.optionKey === now.shownOptionKey)
    : undefined;
  const shownName = shownVariant
    ? variantDisplayName(shownVariant, chocolates).toLowerCase()
    : now.shownOptionKey;
  const alt = `${product.name}${shownName ? ` in ${shownName}` : ""}`;

  return (
    <span className={css.poured} style={{ aspectRatio: `${now.image.width} / ${now.image.height}` }}>
      {/* eslint-disable @next/next/no-img-element -- already the right size and format */}
      {pours && old && (
        <img
          key={`under-${before}-${chocolate}`}
          src={old.image.src}
          alt=""
          data-pour="under"
          width={old.image.width}
          height={old.image.height}
        />
      )}
      <img
        key={now.image.src}
        // Before src, or it would be fetched at once.
        loading={lazy ? "lazy" : undefined}
        decoding="async"
        src={now.image.src}
        alt={silent ? "" : alt}
        data-pour={pours ? "over" : undefined}
        width={now.image.width}
        height={now.image.height}
      />
      {/* eslint-enable @next/next/no-img-element */}
    </span>
  );
}
