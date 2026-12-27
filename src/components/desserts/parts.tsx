import type { Chocolate } from "@/data/menu";
import { random } from "@/components/ui/drips";

/** The pieces every dessert drawing is assembled from. */

const TAU = Math.PI * 2;
const n = (value: number) => value.toFixed(1);

/** A mound of filling: centre, half width, base line, height, and how pointed. */
export type Mound = { x: number; half: number; base: number; height: number; peak?: number };

function moundTop({ base, height, peak = 0.5 }: Mound, across: number) {
  return base - height * Math.max(0, 1 - Math.abs(across) ** (1 / peak)) ** (peak === 0.5 ? 0.5 : 0.9);
}

export function moundPath(mound: Mound, grow = 0) {
  const steps = 48;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const across = (i / steps) * 2 - 1;
    d += `${i ? "L" : "M"}${n(mound.x + across * (mound.half + grow))} ${n(moundTop(mound, across) - grow)}`;
  }
  return `${d}V${n(mound.base + 40)}H${n(mound.x - mound.half - grow)}Z`;
}

export type Spot = { x: number; y: number; turn: number; pick: number };

/** Evenly packed places inside a mound, back to front. */
export function fill(mound: Mound, gap: number, seed: number): Spot[] {
  const next = random(seed);
  const spots: Spot[] = [];
  const rows = Math.ceil(mound.height / (gap * 0.62));
  for (let row = 0; row <= rows; row++) {
    const y = mound.base - mound.height * (1 - row / rows) * 0.93 + gap * 0.2;
    let reach = 0;
    for (let i = 0; i <= 60; i++) {
      if (moundTop(mound, i / 60) < y - gap * 0.18) reach = (i / 60) * mound.half;
    }
    const count = Math.max(1, Math.round((reach * 2) / gap));
    for (let i = 0; i < count; i++) {
      const across = count === 1 ? 0 : (i + (row % 2 ? 0.5 : 0.15)) / (count - 0.35) - 0.5;
      spots.push({
        x: mound.x + across * reach * 1.96 + (next() - 0.5) * gap * 0.2,
        y: y + (next() - 0.5) * gap * 0.16,
        turn: (next() - 0.5) * 90,
        pick: next(),
      });
    }
  }
  return spots;
}

const at = ({ x, y, turn }: Spot, size = 1) =>
  `translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${size.toFixed(2)})`;

/** A cut strawberry, about 60 wide. */
export function Half({ spot, size = 1 }: { spot: Spot; size?: number }) {
  return (
    <g transform={at(spot, size)}>
      <path d="M0 -40C20 -51 36 -32 29 -6C23 16 10 32 0 39C-10 32 -23 16 -29 -6C-36 -32 -20 -51 0 -40Z" fill="var(--color-berry)" />
      <path d="M0 -29C13 -38 24 -24 19 -5C15 11 7 21 0 27C-7 21 -15 11 -19 -5C-24 -24 -13 -38 0 -29Z" fill="var(--color-pink)" />
      <path d="M0 -21C5 -14 5 4 0 12C-5 4 -5 -14 0 -21Z" fill="var(--color-berry)" />
      <path d="M-9 -20L-14 -25M-11 -6L-18 -6M-8 7L-13 11M9 -20L14 -25M11 -6L18 -6M8 7L13 11" stroke="var(--color-cream)" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  );
}

/** The outside of a strawberry piece. */
export function Chunk({ spot, size = 1 }: { spot: Spot; size?: number }) {
  return (
    <g transform={at(spot, size)}>
      <path d="M-24 -22C-8 -36 18 -34 27 -16C33 4 20 28 2 34C-18 30 -34 0 -24 -22Z" fill="var(--color-berry)" />
      <path d="M27 -16C33 4 20 28 2 34C16 18 22 0 27 -16Z" fill="var(--color-berry-deep)" />
      {[[-12, -14], [6, -18], [-8, 6], [9, 2], [1, 20]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="2.4" ry="3.9" fill="var(--color-wafer)" />
      ))}
    </g>
  );
}

/** A brownie cube seen from slightly above. */
export function Brownie({ spot, size = 1 }: { spot: Spot; size?: number }) {
  return (
    <g transform={at({ ...spot, turn: spot.turn * 0.35 }, size)}>
      <path d="M0 -26L27 -13V14L0 28L-27 14V-13Z" fill="var(--color-chocolate)" />
      <path d="M0 0L27 -13V14L0 28Z" fill="var(--color-coat-dark)" />
      <path d="M0 -26L27 -13L0 0L-27 -13Z" fill="var(--color-shine-dark)" />
      <path d="M-9 -14L-2 -17M4 -10L10 -13" stroke="var(--color-shine-milk)" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

type Coat = "milk" | "dark" | "white";

/** Outermost first. Each one ends a little higher than the one beneath. */
const layers: Record<Chocolate, Coat[]> = {
  milk: ["milk"],
  dark: ["dark"],
  white: ["white"],
  double: ["milk", "dark"],
  triple: ["white", "milk", "dark"],
};

export const isDouble = (chocolate: Chocolate) => layers[chocolate].length > 1;

/** Chocolate poured over a mound, ending in round drips. */
function sauce(mound: Mound, share: number, seed: number) {
  const next = random(seed);
  const drips: { x: number; r: number; length: number }[] = [];
  let x = mound.x - mound.half * 0.96;
  while (x < mound.x + mound.half * 0.94) {
    const r = mound.half * (0.052 + next() * 0.035);
    drips.push({ x: x + r, r, length: mound.height * (0.12 + next() * 0.4) });
    x += r * 2 + mound.half * (0.03 + next() * 0.07);
  }
  const steps = 170;
  const top: string[] = [];
  const bottom: string[] = [];
  const shines: { x: number; y1: number; y2: number; r: number }[] = [];
  const crest = (px: number) =>
    moundTop(mound, Math.max(-1, Math.min(1, (px - mound.x) / (mound.half * 1.03))));
  const thick = mound.height * 0.3 * share;
  const edge = (px: number) => {
    const across = (px - mound.x) / (mound.half * 1.03);
    const from = crest(px);
    // Pools on top, thin at the sides.
    const rest = from + thick * (1 - across * across * 0.5);
    let to = rest;
    for (const drip of drips) {
      const u = Math.abs(px - drip.x) / drip.r;
      if (u < 1) {
        const tip = crest(drip.x) + thick + drip.length * share;
        to = Math.max(to, tip - drip.r * (1 - Math.sqrt(1 - u * u)));
      } else if (u < 1.5) {
        const t = (u - 1) / 0.5;
        to = Math.max(to, rest + drip.r * 0.55 * (1 - Math.sqrt(1 - (1 - t) ** 2)));
      }
    }
    return { from, to };
  };
  for (let i = 0; i <= steps; i++) {
    const px = mound.x + ((i / steps) * 2 - 1) * mound.half * 1.03;
    const { from, to } = edge(px);
    // Lumpy, because there are pieces underneath.
    top.push(`${n(px)} ${n(from - 7 - 5 * Math.abs(Math.sin(i * 0.13 + seed)))}`);
    bottom.unshift(`${n(px)} ${n(to)}`);
  }
  for (const drip of drips) {
    if (drip.length < mound.height * 0.26) continue;
    const { to } = edge(drip.x);
    shines.push({ x: drip.x - drip.r * 0.36, y1: Math.min(to - drip.r * 1.3, to - drip.length * share * 0.7), y2: to - drip.r * 0.95, r: drip.r });
  }
  // One long shine over the crown, where the light falls.
  let crown = "";
  for (let i = 0; i <= 14; i++) {
    const across = -0.72 + i * 0.034;
    crown += `${i ? "L" : "M"}${n(mound.x + across * mound.half)} ${n(moundTop(mound, across) + mound.height * 0.075)}`;
  }
  return { d: `M${top.join("L")}L${bottom.join("L")}Z`, shines, crown };
}

type PourProps = {
  mound: Mound;
  chocolate: Chocolate;
  /** What it was before. The new chocolate runs down over it. */
  over?: Chocolate;
  seed?: number;
};

export function Pour({ mound, chocolate, over, seed = 5 }: PourProps) {
  const coat = (which: Chocolate, moving: boolean) =>
    [...layers[which]].reverse().map((colour, i) => {
      const { d, shines, crown } = sauce(mound, [1, 0.72, 0.45][i], seed + i * 7);
      return (
        <g key={i} className={moving ? "pour" : undefined} style={{ animationDelay: `${i * 130}ms` }}>
          <path d={d} fill={`var(--color-coat-${colour})`} strokeLinejoin="round" />
          {i === layers[which].length - 1 && (
            <path d={crown} fill="none" stroke={`var(--color-shine-${colour})`} strokeWidth={mound.height * 0.05} strokeLinecap="round" />
          )}
          {shines.map((shine) => (
            <path
              key={shine.x}
              d={`M${n(shine.x)} ${n(shine.y1)}V${n(shine.y2)}`}
              stroke={`var(--color-shine-${colour})`}
              strokeWidth={shine.r * 0.34}
              strokeLinecap="round"
            />
          ))}
        </g>
      );
    });
  return (
    <>
      {over && over !== chocolate && <g>{coat(over, false)}</g>}
      <g key={chocolate}>{coat(chocolate, over !== undefined)}</g>
    </>
  );
}

/** Choco chips scattered over the chocolate. */
export function Chips({ mound, count, seed, on }: { mound: Mound; count: number; seed: number; on: Chocolate }) {
  const light = layers[on][0] === "dark";
  const next = random(seed);
  return Array.from({ length: count }, (_, i) => {
    const across = ((i + 0.5) / count) * 1.5 - 0.75 + (next() - 0.5) * 0.08;
    const y = moundTop(mound, across) + mound.height * (i % 2 ? 0.02 : 0.2) * (1 - across * across * 0.5) - 4;
    return (
      <path
        key={i}
        transform={`translate(${n(mound.x + across * mound.half)} ${n(y)}) rotate(${n(across * 40)})`}
        d="M0 -11C3 -5 10 -1 10 4C10 9 5 10 0 10S-10 9 -10 4C-10 -1 -3 -5 0 -11Z"
        fill={light ? "var(--color-coat-milk)" : "var(--color-coat-dark)"}
        stroke={light ? "var(--color-shine-milk)" : "var(--color-shine-dark)"}
        strokeWidth="2.5"
      />
    );
  });
}

const GEMS = ["berry", "leaf", "cream", "pink", "wafer"];

/** Extras scattered over the front of a mound. They land when added. */
export function Extras({ mound, names }: { mound: Mound; names: readonly string[] }) {
  // Strawberries underneath, so the small things stay in view.
  const order = [...names].sort((a, b) => Number(b.startsWith("Straw")) - Number(a.startsWith("Straw")));
  return order.map((name, kind) => {
    const berries = name.startsWith("Strawberr");
    const count = berries ? 6 : 13;
    const next = random(name.length * 13);
    return (
      <g key={name}>
        {Array.from({ length: count }, (_, i) => {
          const across = (((i * 0.618 + 0.3) % 1) * 2 - 1) * 0.74;
          const depth = berries ? 0.1 + ((i * 0.38) % 1) * 0.5 : 0.08 + next() * 0.6;
          const x = mound.x + across * mound.half;
          const y = moundTop(mound, across) + mound.height * depth * (1 - across * across * 0.6);
          const size = mound.half / 196;
          return (
            <g key={i} className="land" style={{ animationDelay: `${i * 32}ms` }}>
              {berries ? (
                <Half spot={{ x, y, turn: across * 50 + (next() - 0.5) * 70, pick: 1 }} size={(0.44 + size * 0.34) * (0.85 + next() * 0.3)} />
              ) : name === "Gems" ? (
                <g transform={`translate(${n(x)} ${n(y)}) rotate(${n(next() * 60 - 30)})`}>
                  <ellipse rx="12.5" ry="10" fill={`var(--color-${GEMS[(i + kind) % GEMS.length]})`} stroke="var(--color-coat-dark)" strokeWidth="2" />
                  <path d="M-6 -4Q-2 -7 3 -6" fill="none" stroke="var(--color-shine-white)" strokeWidth="2.5" strokeLinecap="round" />
                </g>
              ) : (
                <path
                  transform={`translate(${n(x)} ${n(y)}) rotate(${n(across * 40)})`}
                  d="M0 -13C4 -6 12 -1 12 5C12 11 6 12 0 12S-12 11 -12 5C-12 -1 -4 -6 0 -13Z"
                  fill="var(--color-coat-dark)"
                  stroke="var(--color-shine-milk)"
                  strokeWidth="2.5"
                />
              )}
            </g>
          );
        })}
      </g>
    );
  });
}

/** Wavy strings of chocolate, for the platter. */
export function strings(count: number, seed: number, box: { x: number; y: number; w: number; h: number }) {
  const next = random(seed);
  return Array.from({ length: count }, (_, i) => {
    const y = box.y + ((i + 0.5) / count) * box.h;
    const phase = next() * TAU;
    let d = "";
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const px = box.x + t * box.w;
      const py = y + Math.sin(t * TAU * 2.2 + phase) * box.h * 0.055 + (t - 0.5) * box.h * 0.32;
      d += `${s ? "L" : "M"}${n(px)} ${n(py)}`;
    }
    return d;
  });
}

export const coatLayers = layers;
