import { useId, type SVGProps } from "react";
import type { Chocolate } from "@/data/menu";
import { DippedStrawberry } from "./DippedStrawberry";
import { random } from "./drips";

type Coat = Extract<Chocolate, "milk" | "dark" | "white">;

const CUP = "M48 196H352L312 520C310 532 302 538 290 538H110C98 538 90 532 88 520Z";

/** Where each band of chocolate cream sits, from the bottom up. */
const BANDS = [
  { top: 478, bottom: 540 },
  { top: 346, bottom: 398 },
  { top: 200, bottom: 268 },
];

/** Rows of cut strawberries between the bands. */
const ROWS = [
  { y: 436, xs: [112, 170, 230, 288] },
  { y: 306, xs: [98, 166, 234, 302] },
];

/** Chocolate pieces heaped on top. */
const next = random(11);
/** Tilted squares, as a few plain paths: many small rectangles are slow to draw first. */
const HEAP: { d: string; plain: boolean }[] = [];
for (let i = 0; i < 84; i++) {
  const across = ((i * 0.618) % 1) * 2 - 1;
  const heap = 1 - across * across;
  const x = 200 + across * 142;
  const y = 206 - heap * 74 * next() ** 0.8;
  const reach = (17 + ((i * 7) % 5) * 2) / Math.SQRT2;
  const corners = [0, 1, 2, 3].map((corner) => {
    const angle = ((((i * 47) % 90) + 45 + corner * 90) * Math.PI) / 180;
    return `${(x + Math.cos(angle) * reach).toFixed(1)} ${(y + Math.sin(angle) * reach).toFixed(1)}`;
  });
  const d = `M${corners.join("L")}Z`;
  const plain = i % 3 !== 0;
  const last = HEAP.at(-1);
  if (last?.plain === plain) last.d += d;
  else HEAP.push({ d, plain });
}

/** A band with a softly uneven lower edge. */
function band(top: number, bottom: number) {
  return `M0 ${top}C70 ${top - 8} 130 ${top + 8} 200 ${top}S330 ${top - 6} 400 ${top}V${bottom}C340 ${bottom + 14} 310 ${bottom - 8} 250 ${bottom + 4}S130 ${bottom + 14} 90 ${bottom}S30 ${bottom - 6} 0 ${bottom}Z`;
}

type Props = SVGProps<SVGSVGElement> & { chocolate: Coat };

/** Flat drawing of the Strawberry in Glass, for devices that cannot show 3D. */
export function LayeredGlass({ chocolate, ...svg }: Props) {
  const id = useId();
  const cream = `var(--color-coat-${chocolate})`;
  const piece = `var(--color-shine-${chocolate})`;
  return (
    <svg viewBox="0 0 400 560" aria-hidden="true" {...svg}>
      <defs>
        <clipPath id={id}>
          <path d={CUP} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d={CUP} fill="var(--color-cream)" />
        {ROWS.map((row) =>
          row.xs.map((x) => (
            <g key={x + row.y} transform={`translate(${x} ${row.y})`}>
              <path d="M0 -46C22 -58 38 -36 30 -8C24 16 10 34 0 42C-10 34 -24 16 -30 -8C-38 -36 -22 -58 0 -46Z" fill="var(--color-berry)" />
              <path d="M0 -30C12 -38 20 -24 16 -6C12 8 6 18 0 24C-6 18 -12 8 -16 -6C-20 -24 -12 -38 0 -30Z" fill="var(--color-pink)" />
              <path d="M0 -16V8" stroke="var(--color-berry)" strokeWidth="6" strokeLinecap="round" />
            </g>
          )),
        )}
        {BANDS.map(({ top, bottom }) => (
          <path key={top} d={band(top, bottom)} className="transition-[fill] duration-500" style={{ fill: cream }} />
        ))}
      </g>
      {/* Before the pieces, so it nestles into them. */}
      <DippedStrawberry chocolate={null} x={138} y={16} width={124} height={149} />
      {HEAP.map(({ d, plain }, i) => (
        <path
          key={i}
          d={d}
          className="transition-[fill] duration-500"
          style={{ fill: plain ? cream : piece }}
        />
      ))}
      <path d={CUP} fill="none" stroke="var(--color-cream)" strokeWidth="9" strokeLinejoin="round" />
      <path d="M80 236L104 470" stroke="var(--color-cream)" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}
