import { useId, type SVGProps } from "react";
import type { Chocolate } from "@/data/menu";

const milk = "var(--color-coat-milk)";
const dark = "var(--color-coat-dark)";
const white = "var(--color-coat-white)";

/** Chocolate colours from the highest layer to the tip. */
const coats: Record<Chocolate, [string, string, string]> = {
  milk: [milk, milk, milk],
  dark: [dark, dark, dark],
  white: [white, white, white],
  double: [milk, milk, dark],
  triple: [white, milk, dark],
};

/** The lighter tone each chocolate shines with. */
const shine: Record<string, string> = {
  [milk]: "var(--color-shine-milk)",
  [dark]: "var(--color-shine-dark)",
  [white]: "var(--color-shine-white)",
};

const BODY =
  "M200 92C244 58 338 62 366 138C396 226 300 398 214 442C205 447 195 447 186 442C100 398 4 226 34 138C62 62 156 58 200 92Z";

/** Everything below each wavy line belongs to that layer. */
const LAYERS = [
  "M-20 236C30 206 70 262 122 244C176 226 204 270 258 246C312 222 344 262 420 226V480H-20Z",
  "M-20 306C40 326 84 288 134 306C184 324 226 292 270 312C320 334 360 296 420 310V480H-20Z",
  "M-20 372C50 356 104 386 160 370C214 354 250 388 300 372C340 360 370 376 420 366V480H-20Z",
];

/** Half the berry's width at a given height, to keep seeds inside it. */
function halfWidth(y: number) {
  const t = (y - 92) / 350;
  return 168 * Math.sqrt(Math.max(0, 1 - Math.max(0, t - 0.16) ** 1.35 * 1.22)) * (t < 0.1 ? 0.92 : 1);
}

const SEEDS = [128, 166, 204, 242].flatMap((y, row) => {
  const reach = halfWidth(y) - 26;
  const count = row % 2 ? 6 : 5;
  return Array.from({ length: count }, (_, i) => {
    const across = (i / (count - 1)) * 2 - 1;
    return {
      x: 200 + Math.sin(across * 1.25) * reach * 1.04,
      y: y + (1 - across * across) * 14,
      turn: across * -24,
      squash: 1 - Math.abs(across) * 0.4,
    };
  });
});

const LEAVES = [
  [-8, 1],
  [34, 0.92],
  [82, 0.72],
  [146, 0.92],
  [188, 1],
  [228, 0.7],
  [-48, 0.7],
];

type Props = SVGProps<SVGSVGElement> & {
  /** `null` leaves it fresh. */
  chocolate?: Chocolate | null;
};

/**
 * Flat drawing of a dipped strawberry. It stands in for photography on the
 * style board and changes colour with the chosen chocolate.
 */
export function DippedStrawberry({ chocolate = "dark", ...svg }: Props) {
  const id = useId();
  return (
    <svg viewBox="0 0 400 480" aria-hidden="true" {...svg}>
      <defs>
        <clipPath id={`${id}body`}>
          <path d={BODY} />
        </clipPath>
        {LAYERS.map((d, i) => (
          <clipPath key={i} id={`${id}layer${i}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>

      <path d={BODY} fill="var(--color-berry)" />
      <g clipPath={`url(#${id}body)`}>
        <path
          d="M330 60C372 190 300 340 190 460H420V60Z"
          fill="var(--color-berry-deep)"
        />
        {SEEDS.map((seed, i) => (
          <g
            key={i}
            transform={`translate(${seed.x.toFixed(1)} ${seed.y.toFixed(1)}) rotate(${seed.turn.toFixed(1)}) scale(${seed.squash.toFixed(2)} 1)`}
          >
            <ellipse rx="8" ry="11.5" cy="-1.5" fill="var(--color-berry-deep)" />
            <ellipse rx="4.6" ry="7.6" fill="var(--color-wafer)" />
          </g>
        ))}
      </g>

      {chocolate && LAYERS.map((_, i) => (
        <g key={i} clipPath={`url(#${id}layer${i})`}>
          <path
            d={BODY}
            strokeWidth="5"
            strokeLinejoin="round"
            className="transition-[fill,stroke] duration-500"
            style={{
              fill: coats[chocolate][i],
              stroke: coats[chocolate][i],
              transitionDelay: `${(2 - i) * 90}ms`,
            }}
          />
          <path
            d="M70 272C84 318 112 362 146 392"
            fill="none"
            strokeWidth="11"
            strokeLinecap="round"
            className="transition-[stroke] duration-500"
            style={{ stroke: shine[coats[chocolate][i]] }}
          />
        </g>
      ))}
      <path
        d="M58 150C64 128 78 114 98 108"
        fill="none"
        stroke="var(--color-pink)"
        strokeWidth="11"
        strokeLinecap="round"
      />

      <g fill="var(--color-leaf)">
        <path
          d="M200 96C198 64 208 40 230 18"
          fill="none"
          stroke="var(--color-leaf)"
          strokeWidth="15"
          strokeLinecap="round"
        />
        {LEAVES.map(([angle, size], i) => (
          <path
            key={i}
            transform={`translate(200 92) rotate(${angle}) scale(${size})`}
            d="M-8 0C10 -34 70 -40 124 4C80 34 24 34 -8 0Z"
          />
        ))}
      </g>
    </svg>
  );
}
