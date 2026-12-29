/** The brand colours, in the order and proportion they are used. */
export type BrandColour = {
  id: "pink" | "vanilla" | "berry" | "chocolate" | "cream" | "wafer";
  name: string;
  hex: string;
  use: string;
  /** Colours that may be used for text on top of this one. */
  text: { on: BrandColour["id"]; size: "any" | "headline" }[];
};

export const palette: BrandColour[] = [
  {
    id: "pink",
    name: "Strawberry milk",
    hex: "#f9b3bf",
    use: "The menu, the footer and small touches. Berry headlines, chocolate reading text.",
    text: [
      { on: "chocolate", size: "any" },
      { on: "berry", size: "headline" },
    ],
  },
  {
    id: "vanilla",
    name: "Vanilla",
    hex: "#ffe9a8",
    use: "The opening of the home page, where the red strawberry has to stand out.",
    text: [
      { on: "chocolate", size: "any" },
      { on: "berry", size: "any" },
    ],
  },
  {
    id: "berry",
    name: "Berry",
    hex: "#ce1126",
    use: "Headlines, main buttons and the loudest moments.",
    text: [{ on: "cream", size: "any" }],
  },
  {
    id: "chocolate",
    name: "Chocolate",
    hex: "#4e1a06",
    use: "Reading text, and whole sections once the page turns to night.",
    text: [
      { on: "pink", size: "any" },
      { on: "cream", size: "any" },
    ],
  },
  {
    id: "cream",
    name: "Cream",
    hex: "#fbf1e0",
    use: "A quiet background for longer reading.",
    text: [
      { on: "chocolate", size: "any" },
      { on: "berry", size: "any" },
    ],
  },
  {
    id: "wafer",
    name: "Wafer",
    hex: "#f8d8a8",
    use: "Small touches only: seeds, crumbs, cones.",
    text: [{ on: "chocolate", size: "any" }],
  },
];
