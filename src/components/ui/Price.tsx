/** A price in rupees. Size it with a text class; the rupee sign follows. */
export function Price({ amount, className = "" }: { amount: number; className?: string }) {
  return (
    <span
      className={`inline-flex items-start font-extrabold tabular-nums [font-stretch:112%] ${className}`}
    >
      <span className="mt-[0.08em] mr-[0.06em] text-[0.6em] leading-none">₹</span>
      <span className="leading-[0.8] tracking-[-0.03em]">{amount}</span>
    </span>
  );
}
