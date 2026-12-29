import type { ChocolateOption } from "@/lib/store-types";

const builtinLayers: Record<string, string[]> = {
  milk: ["var(--color-coat-milk)"],
  dark: ["var(--color-coat-dark)"],
  white: ["var(--color-coat-white)"],
  double: ["var(--color-coat-milk)", "var(--color-coat-dark)"],
  triple: ["var(--color-coat-white)", "var(--color-coat-milk)", "var(--color-coat-dark)"],
};

/**
 * A round cut-through of the chocolate, one band for each kind in it. Plain
 * shapes, because a two-tone gradient stalls the first frame it is drawn.
 */
export function Coat({
  of,
  option,
  colorPrimary,
  colorSecondary,
  className,
}: {
  of: string;
  option?: ChocolateOption;
  colorPrimary?: string | null;
  colorSecondary?: string | null;
  className?: string;
}) {
  const fills: string[] = option
    ? [option.colorPrimary, option.colorSecondary, option.colorTertiary].filter((c): c is string => Boolean(c))
    : colorPrimary
      ? [colorPrimary, colorSecondary].filter((c): c is string => Boolean(c))
      : builtinLayers[of] ?? ["var(--color-coat-milk)"];

  return (
    <svg viewBox="-1 -1 2 2" className={className}>
      {fills.map((fill, i) => {
        const y = (2 * i) / fills.length - 1;
        const x = Math.sqrt(Math.max(0, 1 - y * y)).toFixed(4);
        return i === 0 ? (
          <circle key={`${fill}-${i}`} r="1" fill={fill} />
        ) : (
          <path key={`${fill}-${i}`} fill={fill} d={`M-${x} ${y.toFixed(4)}A1 1 0 ${y < 0 ? 1 : 0} 0 ${x} ${y.toFixed(4)}Z`} />
        );
      })}
    </svg>
  );
}
