import type { StaticImageData } from "next/image";
import { pictures as onTiles } from "@/components/range/pictures";
import type { Chocolate } from "@/data/menu";
import brownieBowlDark from "./pictures/brownie-bowl-dark.webp";
import brownieBowlMilk from "./pictures/brownie-bowl-milk.webp";
import brownieWaffleBowlMilk from "./pictures/brownie-waffle-bowl-milk.webp";
import brownieWaffleBowlWhite from "./pictures/brownie-waffle-bowl-white.webp";
import brownieWaffleConeDark from "./pictures/brownie-waffle-cone-dark.webp";
import brownieWaffleConeWhite from "./pictures/brownie-waffle-cone-white.webp";
import chocoChips from "./pictures/choco-chips.webp";
import gems from "./pictures/gems.webp";
import strawberryBowlDark from "./pictures/strawberry-bowl-dark.webp";
import strawberryBowlDouble from "./pictures/strawberry-bowl-double.webp";
import strawberryBowlTriple from "./pictures/strawberry-bowl-triple.webp";
import strawberryBowlWhite from "./pictures/strawberry-bowl-white.webp";
import strawberryConeDark from "./pictures/strawberry-cone-dark.webp";
import strawberryConeDouble from "./pictures/strawberry-cone-double.webp";
import strawberryConeMilk from "./pictures/strawberry-cone-milk.webp";
import strawberryConeTriple from "./pictures/strawberry-cone-triple.webp";
import strawberryConeWhite from "./pictures/strawberry-cone-white.webp";
import strawberryInGlassMilk from "./pictures/strawberry-in-glass-milk.webp";
import strawberryInGlassWhite from "./pictures/strawberry-in-glass-white.webp";
import strawberryInPlateDouble from "./pictures/strawberry-in-plate-double.webp";
import strawberry from "@/components/opening/pictures/berry-small.webp";

/**
 * PROTOTYPE. Cut from the printed menus by tools/studio/menu-pictures.mjs, with
 * the computer-made Strawberry Cone from cone-stickers.mjs. They hold the place
 * of the owner's photographs, and the pages say so. All pictures of a dessert
 * are the same size, standing in the same place, so one can pour over another.
 */
const pictures: Record<string, Partial<Record<Chocolate, StaticImageData>>> = {
  "brownie-bowl": { milk: brownieBowlMilk, dark: brownieBowlDark, white: onTiles["brownie-bowl"].image },
  "brownie-waffle-cone": {
    milk: onTiles["brownie-waffle-cone"].image,
    dark: brownieWaffleConeDark,
    white: brownieWaffleConeWhite,
  },
  "brownie-waffle-bowl": {
    milk: brownieWaffleBowlMilk,
    dark: onTiles["brownie-waffle-bowl"].image,
    white: brownieWaffleBowlWhite,
  },
  "strawberry-cone": {
    milk: strawberryConeMilk,
    dark: strawberryConeDark,
    white: strawberryConeWhite,
    double: strawberryConeDouble,
    triple: strawberryConeTriple,
  },
  "strawberry-bowl": {
    milk: onTiles["strawberry-bowl"].image,
    dark: strawberryBowlDark,
    white: strawberryBowlWhite,
    double: strawberryBowlDouble,
    triple: strawberryBowlTriple,
  },
  "strawberry-in-glass": {
    milk: strawberryInGlassMilk,
    dark: onTiles["strawberry-in-glass"].image,
    white: strawberryInGlassWhite,
  },
  "strawberry-in-plate": { double: strawberryInPlateDouble, triple: onTiles["strawberry-in-plate"].image },
};

/**
 * Shown in place of a missing picture, and labelled with what it is. The menu
 * pictures Double and Triple brownie desserts full of Gems, which its words do
 * not mention, so those wait for the owner's answer.
 */
const standIn: Partial<Record<Chocolate, Chocolate>> = { double: "dark", triple: "white" };

export type Shown = {
  image: StaticImageData;
  /** The chocolate in the picture. Unset where the menu does not say. */
  chocolate?: Chocolate;
};

export function pictureOf(slug: string, wanted: Chocolate): Shown {
  const own = pictures[slug];
  // The platter: one picture on its menu, for all five.
  if (!own) return { image: onTiles[slug].image };
  const chocolate = own[wanted] ? wanted : (standIn[wanted] ?? wanted);
  const image = own[chocolate];
  if (!image) throw new Error(`No picture of ${slug} in ${wanted}`);
  return { image, chocolate };
}

/** Small ones, for the extras that have been added. */
export const extraPictures: Record<string, StaticImageData> = {
  "Choco chips": chocoChips,
  Gems: gems,
  Strawberries: strawberry,
  "Strawberry Delight": strawberry,
};
