import type { Chocolate } from "@/data/menu";

type Point = readonly [x: number, y: number];

/** Where a word stands, and where its arrow lands, in percent of the picture. */
type Place = { from: Point; to: Point; bow: number; side: "left" | "right" | "above" };

/** A handwritten word pointing at what it names. Upright screens may need it elsewhere, or have no room. */
export type Note = Place & { text: string; upright?: Place | false };

export type Scene = {
  /** The name, broken where it reads best. */
  name: readonly string[];
  /** A line printed on this dessert's own menu. The brownie waffle menu has none. */
  line?: readonly string[];
  /** Only parts named in the description. */
  notes: readonly Note[];
};

/** The colour of the page, by chocolate. Each is a `data-ground`. */
export const grounds: Record<Chocolate, "pink" | "cream" | "chocolate" | "wafer" | "berry"> = {
  milk: "pink",
  dark: "cream",
  white: "chocolate",
  double: "wafer",
  triple: "berry",
};

export const scenes: Record<string, Scene> = {
  "brownie-bowl": {
    name: ["Brownie", "Bowl"],
    line: ["Pure chocolate.", "Pure happiness."],
    notes: [
      { text: "fudgy brownie", from: [88, 3], to: [80, 26], bow: -5, side: "above" },
      { text: "choco chips", from: [-1, 30], to: [13, 42], bow: -6, side: "left", upright: false },
    ],
  },
  "brownie-waffle-cone": {
    name: ["Brownie", "Waffle", "Cone"],
    notes: [
      {
        text: "brownie",
        from: [116, 12],
        to: [92, 23],
        bow: 7,
        side: "above",
        upright: { from: [-20, 53], to: [9, 35], bow: 9, side: "left" },
      },
      { text: "waffle cone", from: [-22, 74], to: [20, 57], bow: 9, side: "left" },
    ],
  },
  "brownie-waffle-bowl": {
    name: ["Brownie", "Waffle Bowl"],
    notes: [
      { text: "brownie", from: [90, 6], to: [80, 38], bow: -6, side: "above" },
      { text: "waffle bowl", from: [-1, 30], to: [7, 52], bow: -7, side: "left", upright: false },
    ],
  },
  "strawberry-cone": {
    name: ["Strawberry", "Cone"],
    line: ["Real strawberries,", "real happiness"],
    notes: [
      { text: "fresh strawberries", from: [-22, 47], to: [12, 30], bow: 9, side: "left" },
      { text: "waffle cone", from: [-22, 68], to: [20, 55], bow: 9, side: "left" },
    ],
  },
  "strawberry-bowl": {
    name: ["Strawberry", "Bowl"],
    line: ["Fresh strawberries", "+ rich chocolate", "= pure bliss"],
    notes: [
      { text: "fresh strawberries", from: [88, 5], to: [84, 34], bow: -6, side: "above" },
      { text: "waffle bowl", from: [-1, 28], to: [7, 48], bow: -7, side: "left", upright: false },
    ],
  },
  "strawberry-in-glass": {
    name: ["Strawberry", "in Glass"],
    line: ["Layers of freshness,", "richness & happiness"],
    notes: [
      {
        text: "whole\nstrawberry",
        from: [-14, 28],
        to: [37, 11],
        bow: -10,
        side: "left",
        upright: { from: [-14, 24], to: [36, 10], bow: -12, side: "left" },
      },
      { text: "layers", from: [-14, 62], to: [8, 47], bow: 7, side: "left" },
    ],
  },
  "strawberry-in-plate": {
    name: ["Strawberry", "in Plate"],
    line: ["More strawberries,", "more happiness"],
    notes: [
      { text: "fresh strawberries", from: [84, 4], to: [79, 40], bow: -5, side: "above" },
    ],
  },
  "fruit-dish-platter": {
    name: ["Fruit Dish", "Platter"],
    line: ["A perfect blend of", "fruits & chocolate"],
    notes: [
      { text: "pineapple", from: [90, 4], to: [85, 24], bow: -5, side: "above" },
      { text: "banana", from: [-1, 26], to: [8, 42], bow: -6, side: "left", upright: false },
    ],
  },
};
