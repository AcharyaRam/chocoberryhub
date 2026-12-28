import { chocolateNames, findLine, type Chocolate } from "@/data/menu";
import { pictureOf } from "./pictures";
import css from "./poured.module.css";

type Props = {
  slug: string;
  chocolate: Chocolate;
  /** What it was in before. The new picture runs down over it. */
  before?: Chocolate;
  lazy?: boolean;
  /** Beside its own name in words. */
  silent?: boolean;
};

/** A dessert in one chocolate. Another chocolate pours down over the last. */
export function Poured({ slug, chocolate, before, lazy, silent }: Props) {
  const now = pictureOf(slug, chocolate);
  const line = findLine(slug);
  // The menu goes from any chocolate to any other, and not every dessert has both.
  const old = before && line.variants.some((item) => item.chocolate === before) ? pictureOf(slug, before) : undefined;
  const pours = old && old.image !== now.image;
  const alt = `${line.name}${now.chocolate ? ` in ${chocolateNames[now.chocolate].toLowerCase()}` : ""}`;
  return (
    <span className={css.poured} style={{ aspectRatio: `${now.image.width} / ${now.image.height}` }}>
      {/* eslint-disable @next/next/no-img-element -- already the right size and format */}
      {pours && (
        <img key={`under-${before}-${chocolate}`} src={old.image.src} alt="" data-pour="under" width={old.image.width} height={old.image.height} />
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
