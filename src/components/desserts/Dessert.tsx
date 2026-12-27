import { useId, type ReactNode, type SVGProps } from "react";
import type { Chocolate } from "@/data/menu";
import { LayeredGlass } from "@/components/ui/LayeredGlass";
import {
  Brownie,
  Chips,
  Chunk,
  coatLayers,
  Extras,
  fill,
  Half,
  moundPath,
  Pour,
  strings,
  type Mound,
  type Spot,
} from "./parts";

/**
 * Drawings of the eight desserts, following the pictures on the printed menus.
 * They stand in for photographs. All stand on the bottom edge of their box.
 */

type Art = {
  chocolate: Chocolate;
  over?: Chocolate;
  /** Names of the extras on top, as on the menu. Only for cones and bowls. */
  extras?: readonly string[];
};

function Fruit({ spots, size }: { spots: Spot[]; size: number }) {
  return spots.map((spot, i) =>
    spot.pick > 0.42 ? <Half key={i} spot={spot} size={size} /> : <Chunk key={i} spot={spot} size={size} />,
  );
}

function Brownies({ spots, size }: { spots: Spot[]; size: number }) {
  return spots.map((spot, i) => <Brownie key={i} spot={spot} size={size} />);
}

/** Crossed lines pressed into a wafer. */
function Lattice({ gap = 34, slope = 0.62, box }: { gap?: number; slope?: number; box: [number, number, number, number] }) {
  const [x, y, w, h] = box;
  let d = "";
  for (let i = -Math.ceil((h * slope) / gap); i <= Math.ceil((w + h * slope) / gap); i++) {
    const from = x + i * gap;
    d += `M${from} ${y}l${h * slope} ${h}M${from} ${y}l${-h * slope} ${h}`;
  }
  return <path d={d} stroke="var(--color-shine-milk)" strokeWidth="4" />;
}

const coneMound: Mound = { x: 160, half: 104, base: 196, height: 180, peak: 0.72 };
const coneBrownies = fill(coneMound, 40, 3);
const coneFruit = fill(coneMound, 42, 8);

function Cone({ chocolate, over, extras = [], filling }: Art & { filling: "brownie" | "fruit" }) {
  const id = useId();
  const cone = "M50 176C84 158 122 206 160 206S236 158 270 176L212 420H108Z";
  return (
    <>
      <clipPath id={id}>
        <path d={cone} />
      </clipPath>
      {/* The back of the cone, behind the filling. */}
      <path d="M50 176C90 132 230 132 270 176L230 240H90Z" fill="var(--color-shine-milk)" />
      <clipPath id={`${id}top`}>
        <path d="M52 -20H268V176L240 260H80L52 176Z" />
      </clipPath>
      <g clipPath={`url(#${id}top)`}>
      <path d={moundPath(coneMound)} fill={filling === "fruit" ? "var(--color-berry-deep)" : "var(--color-coat-dark)"} />
      {filling === "fruit" ? <Fruit spots={coneFruit} size={0.62} /> : <Brownies spots={coneBrownies} size={0.74} />}
      <Pour mound={coneMound} chocolate={chocolate} over={over} seed={filling === "fruit" ? 21 : 4} />
      {filling === "brownie" && <Chips mound={coneMound} count={7} seed={6} on={chocolate} />}
      <Extras mound={coneMound} names={extras} />
      </g>
      <path d={cone} fill="var(--color-wafer)" />
      <g clipPath={`url(#${id})`}>
        <Lattice box={[40, 150, 240, 290]} />
        <path d="M282 160L150 330L196 440H290Z" fill="var(--color-wafer)" />
        <g clipPath={`url(#${id}flap)`}>
          <Lattice gap={34} slope={0.5} box={[130, 150, 170, 290]} />
        </g>
        <path d="M282 160L150 330L196 440" fill="none" stroke="var(--color-shine-milk)" strokeWidth="6" />
      </g>
      <clipPath id={`${id}flap`}>
        <path d="M282 160L150 330L196 440H290Z" />
      </clipPath>
      <path d={cone} fill="none" stroke="var(--color-shine-milk)" strokeWidth="6" strokeLinejoin="round" />
      {/* Paper sleeve. */}
      <path d="M78 296C120 316 200 316 242 296L206 520C190 527 130 527 114 520Z" fill="var(--color-chocolate)" />
      <path d="M81 316C122 335 198 335 239 316" fill="none" stroke="var(--color-pink)" strokeWidth="7" />
      <path d="M108 350L126 482" stroke="var(--color-shine-dark)" strokeWidth="9" strokeLinecap="round" />
    </>
  );
}

const bowlMound: Mound = { x: 240, half: 196, base: 178, height: 156 };
const bowlFruit = fill(bowlMound, 62, 12);
const bowlBrownies = fill(bowlMound, 56, 5);

/** A wafer bowl with a fluted rim. */
function WaffleBowl({ chocolate, over, extras = [], filling }: Art & { filling: "brownie" | "fruit" }) {
  const id = useId();
  const flutes = 11;
  const wide = 456 / flutes;
  let rim = "M12 166";
  for (let i = 0; i < flutes; i++) rim += `q${wide / 2} ${i % 2 ? 30 : 26} ${wide} 0`;
  const bowl = `${rim}C452 262 372 330 240 330S28 262 12 166Z`;
  return (
    <>
      <clipPath id={id}>
        <path d={bowl} />
      </clipPath>
      <ellipse cx="240" cy="172" rx="220" ry="40" fill="var(--color-shine-milk)" />
      <path d={moundPath(bowlMound)} fill={filling === "fruit" ? "var(--color-berry-deep)" : "var(--color-coat-dark)"} />
      {filling === "fruit" ? <Fruit spots={bowlFruit} size={0.95} /> : <Brownies spots={bowlBrownies} size={1.02} />}
      <Pour mound={bowlMound} chocolate={chocolate} over={over} seed={filling === "fruit" ? 14 : 31} />
      {filling === "brownie" && <Chips mound={bowlMound} count={11} seed={2} on={chocolate} />}
      <Extras mound={bowlMound} names={extras} />
      <path d={bowl} fill="var(--color-wafer)" />
      <g clipPath={`url(#${id})`}>
        <Lattice gap={41.5} slope={0.7} box={[-20, 160, 520, 180]} />
        <path d="M60 306C160 350 320 350 420 306V350H60Z" fill="var(--color-shine-milk)" />
      </g>
      <path d={bowl} fill="none" stroke="var(--color-shine-milk)" strokeWidth="6" strokeLinejoin="round" />
    </>
  );
}

function BrownieBowl({ chocolate, over, extras = [] }: Art) {
  return (
    <>
      <ellipse cx="240" cy="172" rx="226" ry="44" fill="var(--color-coat-dark)" />
      <path d={moundPath(bowlMound)} fill="var(--color-coat-dark)" />
      <Brownies spots={bowlBrownies} size={1.06} />
      <Pour mound={bowlMound} chocolate={chocolate} over={over} seed={9} />
      <Chips mound={bowlMound} count={13} seed={19} on={chocolate} />
      <Extras mound={bowlMound} names={extras} />
      <path d="M8 166C90 214 390 214 472 166C470 262 396 330 300 330H180C84 330 10 262 8 166Z" fill="var(--color-chocolate)" />
      <path d="M8 166C90 214 390 214 472 166" fill="none" stroke="var(--color-coat-milk)" strokeWidth="13" strokeLinecap="round" />
      <path d="M48 226C62 266 92 292 128 306" fill="none" stroke="var(--color-shine-dark)" strokeWidth="12" strokeLinecap="round" />
    </>
  );
}

const plateMound: Mound = { x: 270, half: 206, base: 146, height: 124 };
const plateFruit = fill(plateMound, 62, 27);

function Plate({ chocolate, over }: Art) {
  const front = Array.from({ length: 6 }, (_, i) => ({ x: 104 + i * 66, y: 158 + (i % 2) * 7, turn: (i - 2.5) * 13, pick: 1 }));
  return (
    <>
      <path d="M66 104H474L534 196H6Z" fill="var(--color-shine-white)" />
      <path d="M92 118H448L488 180H52Z" fill="var(--color-wafer)" />
      <path d={moundPath({ ...plateMound, base: 136 })} fill="var(--color-berry-deep)" />
      <Fruit spots={plateFruit} size={0.95} />
      <Pour mound={plateMound} chocolate={chocolate} over={over} seed={17} />
      {front.map((spot) => (
        <Half key={spot.x} spot={spot} size={0.86} />
      ))}
      <path d="M6 196H534L520 222C518 227 514 230 508 230H32C26 230 22 227 20 222Z" fill="var(--color-cream)" />
      <path d="M6 196H534" stroke="var(--color-wafer)" strokeWidth="6" strokeLinecap="round" />
    </>
  );
}

const BANANA = [[96, 110], [82, 158], [150, 82], [142, 136], [132, 186]];
const KIWI = [[216, 74], [206, 128], [196, 182], [262, 196]];
const BERRIES = [[290, 74], [282, 130], [340, 112], [326, 178]];
const PINEAPPLE = [[376, 78], [398, 126], [438, 104], [388, 178], [440, 152]];

function Platter({ chocolate, over }: Art) {
  const id = useId();
  const drizzle = (which: Chocolate, moving: boolean) => {
    const coats = coatLayers[which];
    const lines = strings(coats.length === 1 ? 4 : 6, 3, { x: 34, y: 28, w: 460, h: 196 });
    return lines.map((d, i) => {
      const colour = coats[i % coats.length];
      return (
        <g key={i}>
          <path d={d} pathLength="1" className={moving ? "trail" : undefined} style={{ animationDelay: `${i * 70}ms` }} fill="none" stroke={`var(--color-coat-${colour})`} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} pathLength="1" className={moving ? "trail" : undefined} style={{ animationDelay: `${i * 70 + 60}ms` }} transform="translate(-2 -4)" fill="none" stroke={`var(--color-shine-${colour})`} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    });
  };
  return (
    <>
      <path d="M10 150C10 60 130 22 265 22S520 60 520 150C520 250 420 322 265 322S10 250 10 150Z" fill="var(--color-chocolate)" />
      <ellipse cx="265" cy="138" rx="240" ry="108" fill="var(--color-coat-dark)" />
      <clipPath id={id}>
        <ellipse cx="265" cy="138" rx="240" ry="108" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {BANANA.map(([x, y]) => (
          <g key={x + y} transform={`translate(${x} ${y})`}>
            <circle r="37" cy="5" fill="var(--color-shine-milk)" />
            <circle r="37" fill="var(--color-wafer)" />
            <circle r="29" fill="var(--color-cream)" />
            <path d="M0 -13V-6M11 6L5 3M-11 6L-5 3" stroke="var(--color-shine-milk)" strokeWidth="4" strokeLinecap="round" />
          </g>
        ))}
        {PINEAPPLE.map(([x, y], i) => (
          <g key={x + y} transform={`translate(${x} ${y}) rotate(${i * 23 - 30})`}>
            <path d="M-34 -22L26 -32L38 20L-24 34Z" fill="var(--color-shine-milk)" />
            <path d="M-34 -26L26 -36L36 12L-24 26Z" fill="var(--color-wafer)" />
            <path d="M-14 -22L-6 18M8 -26L16 12" stroke="var(--color-shine-milk)" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        ))}
        {KIWI.map(([x, y]) => (
          <g key={x + y} transform={`translate(${x} ${y})`}>
            <circle r="37" fill="var(--color-shine-dark)" />
            <circle r="33" fill="var(--color-leaf)" />
            <circle r="12" fill="var(--color-cream)" />
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={i} transform={`rotate(${i * 30})`} cy="-18.5" rx="2.1" ry="4.2" fill="var(--color-coat-dark)" />
            ))}
          </g>
        ))}
        {BERRIES.map(([x, y], i) => (
          <Half key={x + y} spot={{ x, y, turn: i * 31 - 40, pick: 1 }} size={1.12} />
        ))}
        {over && over !== chocolate && <g>{drizzle(over, false)}</g>}
        <g key={chocolate}>{drizzle(chocolate, over !== undefined)}</g>
      </g>
      <ellipse cx="265" cy="138" rx="247" ry="113" fill="none" stroke="var(--color-coat-milk)" strokeWidth="13" />
      <path d="M62 250C100 280 146 296 192 302" fill="none" stroke="var(--color-shine-dark)" strokeWidth="11" strokeLinecap="round" />
    </>
  );
}

type Drawing = { box: [width: number, height: number]; art: (props: Art) => ReactNode };

const drawings: Record<string, Drawing> = {
  "brownie-bowl": { box: [480, 332], art: BrownieBowl },
  "brownie-waffle-cone": { box: [320, 526], art: (props) => <Cone {...props} filling="brownie" /> },
  "brownie-waffle-bowl": { box: [480, 334], art: (props) => <WaffleBowl {...props} filling="brownie" /> },
  "strawberry-cone": { box: [320, 526], art: (props) => <Cone {...props} filling="fruit" /> },
  "strawberry-bowl": { box: [480, 334], art: (props) => <WaffleBowl {...props} filling="fruit" /> },
  "strawberry-in-glass": {
    box: [400, 544],
    art: ({ chocolate }) =>
      chocolate === "double" || chocolate === "triple" ? null : (
        <LayeredGlass chocolate={chocolate} width={400} height={560} />
      ),
  },
  "strawberry-in-plate": { box: [540, 232], art: Plate },
  "fruit-dish-platter": { box: [530, 324], art: Platter },
};

type Props = SVGProps<SVGSVGElement> &
  Art & {
    /** A slug from the menu. */
    dessert: string;
  };

export function Dessert({ dessert, chocolate, over, extras, ...svg }: Props) {
  const drawing = drawings[dessert];
  if (!drawing) throw new Error(`No drawing for "${dessert}"`);
  const { box, art: Drawn } = drawing;
  return (
    <svg viewBox={`0 0 ${box[0]} ${box[1]}`} data-dessert={dessert} aria-hidden="true" overflow="visible" {...svg}>
      <Drawn chocolate={chocolate} over={over} extras={extras} />
    </svg>
  );
}

/** Every dessert that has a drawing, and its shape. */
export const dessertShapes: Record<string, readonly [width: number, height: number]> = Object.fromEntries(
  Object.entries(drawings).map(([slug, { box }]) => [slug, box]),
);

/** What each dessert wears until someone chooses, so neighbours differ. */
export const wears: Record<string, Chocolate> = {
  "brownie-bowl": "white",
  "brownie-waffle-cone": "milk",
  "brownie-waffle-bowl": "dark",
  "strawberry-cone": "white",
  "strawberry-bowl": "milk",
  "strawberry-in-glass": "dark",
  "strawberry-in-plate": "triple",
  "fruit-dish-platter": "dark",
};
