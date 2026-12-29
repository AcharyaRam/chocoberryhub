import type { CSSProperties } from "react";
import css from "./pure.module.css";

type Path = { path: string; end: readonly [x: number, y: number] };
type Pour = { kind: "milk" | "dark" | "white"; wide: Path; tall: Path };

/** Three chocolates, poured behind the words. One set for each screen shape. */
const pours: Pour[] = [
  {
    kind: "milk",
    wide: { path: "M214 -300L214 -60C250 90 96 150 118 300S420 420 372 566S196 640 208 726", end: [208, 726] },
    tall: { path: "M70 -250L70 -50C96 90 20 150 44 280S330 380 300 520S72 580 76 692", end: [76, 692] },
  },
  {
    kind: "dark",
    wide: { path: "M716 -300L716 -60C690 60 846 110 800 232S520 300 556 452S800 590 744 750", end: [744, 750] },
    tall: { path: "M206 -250L206 -50C190 60 262 120 226 236S70 330 110 452S216 590 196 706", end: [196, 706] },
  },
  {
    kind: "white",
    wide: { path: "M1238 -300L1238 -60C1204 70 1350 150 1304 290S1010 366 1066 520S1256 620 1236 726", end: [1236, 726] },
    tall: { path: "M330 -250L330 -50C310 70 372 170 336 300S120 400 176 540S326 590 316 692", end: [316, 692] },
  },
];

function Ribbons({ shape, box }: { shape: "wide" | "tall"; box: string }) {
  return (
    <svg viewBox={box} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`${css.ribbons} ${css[shape]}`}>
      {pours.map(({ kind, [shape]: { path, end } }, i) => (
        <g key={kind} className={css[kind]} style={{ "--turn": i } as CSSProperties}>
          <path d={path} pathLength={1} className={css.body} />
          <path d={path} pathLength={1} className={css.light} />
          <path d={path} pathLength={1} className={css.shine} />
          {/* It gathers into a drop where it stops. */}
          <g className={css.drop} style={{ transformOrigin: `${end[0]}px ${end[1]}px` }}>
            <circle cx={end[0]} cy={end[1]} r="1" className={css.round} />
            <circle cx={end[0]} cy={end[1]} r="1" className={css.glow} />
            <circle cx={end[0]} cy={end[1]} r="1" className={css.glint} />
          </g>
          <text x={end[0]} y={end[1]} className={css.name}>
            {kind}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * The line printed on the Brownie Bowl menu, on the chocolate the strawberry went
 * into. The words never change; the three chocolates are poured behind them, as far
 * as the visitor has scrolled (`--pour`).
 */
export function PureLine() {
  return (
    <div data-name="pure" data-rides="chocolate" data-ground="chocolate" className={css.pure}>
      <Ribbons shape="wide" box="0 0 1440 900" />
      <Ribbons shape="tall" box="0 0 390 844" />
      <h2 className={css.words}>
        <span>
          <span>Pure</span> <span>Chocolate.</span>
        </span>{" "}
        <span>
          <span>Pure</span> <span>Happiness.</span>
        </span>
      </h2>
    </div>
  );
}
