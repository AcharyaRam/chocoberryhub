import type { Chocolate } from "@/data/menu";

const layers: Record<Chocolate, string[]> = {
  milk: ["milk"],
  dark: ["dark"],
  white: ["white"],
  double: ["milk", "dark"],
  triple: ["white", "milk", "dark"],
};

/**
 * A round cut-through of the chocolate, one band for each kind in it. Plain
 * shapes, because a two-tone gradient stalls the first frame it is drawn.
 */
export function Coat({ of, className }: { of: Chocolate; className?: string }) {
  const kinds = layers[of];
  return (
    <svg viewBox="-1 -1 2 2" className={className}>
      {kinds.map((kind, i) => {
        const y = (2 * i) / kinds.length - 1;
        const x = Math.sqrt(1 - y * y).toFixed(4);
        const fill = `var(--color-coat-${kind})`;
        return i === 0 ? (
          <circle key={kind} r="1" fill={fill} />
        ) : (
          <path key={kind} fill={fill} d={`M-${x} ${y.toFixed(4)}A1 1 0 ${y < 0 ? 1 : 0} 0 ${x} ${y.toFixed(4)}Z`} />
        );
      })}
    </svg>
  );
}
