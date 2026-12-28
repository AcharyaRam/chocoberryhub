import type { StaticImageData } from "next/image";
import type { Chocolate } from "@/data/menu";
import coneLarge from "./pictures/cone.webp";
import coneSmall from "./pictures/cone-small.webp";
import dark from "./pictures/top-dark.webp";
import darkSmall from "./pictures/top-dark-small.webp";
import double from "./pictures/top-double.webp";
import doubleSmall from "./pictures/top-double-small.webp";
import milk from "./pictures/top-milk.webp";
import milkSmall from "./pictures/top-milk-small.webp";
import triple from "./pictures/top-triple.webp";
import tripleSmall from "./pictures/top-triple-small.webp";
import white from "./pictures/top-white.webp";
import whiteSmall from "./pictures/top-white-small.webp";

export type Pair = { large: StaticImageData; small: StaticImageData };

/**
 * PROTOTYPE. Computer-made, and not quite the cone the stall serves. The owner
 * likes this section and wants it kept; their photographs replace the pictures:
 * the same cone in all five chocolates, from one spot, or the pour will jump.
 */

/** The whole cone, with milk chocolate. */
export const cone: Pair = { large: coneLarge, small: coneSmall };

/** Only the top changes with the chocolate, so only the top is fetched again. */
export const tops: Record<Chocolate, Pair> = {
  milk: { large: milk, small: milkSmall },
  dark: { large: dark, small: darkSmall },
  white: { large: white, small: whiteSmall },
  double: { large: double, small: doubleSmall },
  triple: { large: triple, small: tripleSmall },
};
