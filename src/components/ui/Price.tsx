import type { CSSProperties } from "react";

/*
 * The figures are set 12.4% wider than the rest of the text. The font can do
 * that itself, but its widths more than double the download and held back the
 * first picture on slow phones. Widened here, they look the same. The margins
 * make the room that a widened letter does not take by itself.
 */
const wide = "origin-left scale-x-[1.124]";

/** A price in rupees. Size it with a text class; the rupee sign follows. */
export function Price({ amount, className = "" }: { amount: number; className?: string }) {
  return (
    <span className={`inline-flex items-start font-extrabold tabular-nums ${className}`}>
      <span className={`mt-[0.08em] mr-[0.142em] text-[0.6em] leading-none ${wide}`}>₹</span>
      <span
        className={`mr-[calc(var(--figures)*0.0715em)] leading-[0.8] tracking-[-0.027em] ${wide}`}
        style={{ "--figures": String(amount).length } as CSSProperties}
      >
        {amount}
      </span>
    </span>
  );
}
