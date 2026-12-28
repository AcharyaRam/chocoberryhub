import type { StaticImageData } from "next/image";
import type { Chocolate } from "@/data/menu";
import brownieBowl from "./pictures/brownie-bowl.webp";
import brownieWaffleBowl from "./pictures/brownie-waffle-bowl.webp";
import brownieWaffleCone from "./pictures/brownie-waffle-cone.webp";
import fruitDishPlatter from "./pictures/fruit-dish-platter.webp";
import strawberryBowl from "./pictures/strawberry-bowl.webp";
import strawberryCone from "./pictures/strawberry-cone.webp";
import strawberryInGlass from "./pictures/strawberry-in-glass.webp";
import strawberryInPlate from "./pictures/strawberry-in-plate.webp";

type Picture = {
  image: StaticImageData;
  /** The chocolate it is labelled with on the menu. The platter's is not. */
  shown?: Chocolate;
};

/**
 * PROTOTYPE. Cut from the printed menus by tools/studio/menu-pictures.mjs, to
 * hold the place of the owner's photographs. Every tile says so. To replace
 * one: put the photograph here, and set `placeholder` to false once all eight
 * are real.
 */
export const placeholder = true;

export const pictures: Record<string, Picture> = {
  "brownie-bowl": { image: brownieBowl, shown: "white" },
  "brownie-waffle-cone": { image: brownieWaffleCone, shown: "milk" },
  "brownie-waffle-bowl": { image: brownieWaffleBowl, shown: "dark" },
  "strawberry-cone": { image: strawberryCone, shown: "white" },
  "strawberry-bowl": { image: strawberryBowl, shown: "milk" },
  "strawberry-in-glass": { image: strawberryInGlass, shown: "dark" },
  "strawberry-in-plate": { image: strawberryInPlate, shown: "triple" },
  "fruit-dish-platter": { image: fruitDishPlatter },
};
