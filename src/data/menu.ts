/**
 * The full ChocoBerry Hub menu, transcribed from the five printed menus.
 *
 * This is the only place product names and prices live. To change a price,
 * change it here. `npm test` compares every price with the printed menus.
 *
 * Prices are whole rupees. Never add an item that is not on a printed menu.
 */

export type Chocolate = "milk" | "dark" | "white" | "double" | "triple";

export type SizeId = "regular" | "large";

export type Size = { id: SizeId; label: string; servings: string };

export type Price = number | Record<SizeId, number>;

export type Variant = {
  chocolate: Chocolate;
  /** Name as printed, when it differs from the plain chocolate name. */
  printedName?: string;
  /** Description as printed. Only the Brownie Bowl menu has these. */
  description?: string;
  price: Price;
};

export type Kind = "brownie" | "strawberry" | "fruit";

export type Extra = { name: string; price: number };

export type ProductLine = {
  slug: string;
  name: string;
  kind: Kind;
  /** What it is, from the names and pictures on the printed menus. */
  about: string;
  sizes?: Size[];
  variants: Variant[];
  extras: Extra[];
};

export const chocolateNames: Record<Chocolate, string> = {
  milk: "Milk Chocolate",
  dark: "Dark Chocolate",
  white: "White Chocolate",
  double: "Double Chocolate",
  triple: "Triple Chocolate",
};

export const chocolates = Object.keys(chocolateNames) as Chocolate[];

/** Double is always milk and dark: confirmed by the owner, 27 December 2026. */
const inWords: Record<Chocolate, string> = {
  milk: "milk chocolate",
  dark: "dark chocolate",
  white: "white chocolate",
  double: "milk & dark chocolate",
  triple: "milk, dark & white chocolate",
};

const strawberryMenuExtras: Extra[] = [
  { name: "Strawberries", price: 10 },
  { name: "Choco chips", price: 10 },
];

export const menu: ProductLine[] = [
  {
    slug: "brownie-bowl",
    name: "Brownie Bowl",
    kind: "brownie",
    about: "Fudgy brownie pieces topped with {chocolate} & choco chips.",
    sizes: [
      { id: "regular", label: "Regular", servings: "1 serving" },
      { id: "large", label: "Large", servings: "2-3 servings" },
    ],
    variants: [
      {
        chocolate: "milk",
        description:
          "Fudgy brownie pieces topped with smooth milk chocolate & choco chips.",
        price: { regular: 180, large: 280 },
      },
      {
        chocolate: "dark",
        description:
          "Fudgy brownie pieces topped with rich dark chocolate & choco chips.",
        price: { regular: 180, large: 280 },
      },
      {
        chocolate: "white",
        description:
          "Fudgy brownie pieces topped with creamy white chocolate & choco chips.",
        price: { regular: 190, large: 290 },
      },
      {
        chocolate: "double",
        description:
          "Fudgy brownie pieces topped with milk & dark chocolate & choco chips.",
        price: { regular: 220, large: 320 },
      },
      {
        chocolate: "triple",
        description:
          "Fudgy brownie pieces with 3 layers of milk, dark & white chocolate, topped with choco chips, chocolate chunks, brownie bites, crushed nuts & more.",
        price: { regular: 230, large: 330 },
      },
    ],
    extras: [
      { name: "Choco chips", price: 10 },
      { name: "Gems", price: 10 },
      { name: "Strawberry Delight", price: 50 },
    ],
  },
  {
    slug: "brownie-waffle-cone",
    name: "Brownie Waffle Cone",
    kind: "brownie",
    about: "Brownie in a waffle cone, covered in {chocolate}.",
    variants: [
      { chocolate: "milk", price: 100 },
      { chocolate: "dark", price: 100 },
      { chocolate: "white", price: 110 },
      { chocolate: "double", price: 130 },
      { chocolate: "triple", price: 140 },
    ],
    extras: [{ name: "Strawberry Delight", price: 10 }],
  },
  {
    slug: "brownie-waffle-bowl",
    name: "Brownie Waffle Bowl",
    kind: "brownie",
    about: "Brownie in a waffle bowl, covered in {chocolate}.",
    variants: [
      { chocolate: "milk", price: 170 },
      { chocolate: "dark", price: 170 },
      { chocolate: "white", price: 180 },
      { chocolate: "double", price: 200 },
      { chocolate: "triple", price: 210 },
    ],
    extras: [{ name: "Strawberry Delight", price: 50 }],
  },
  {
    slug: "strawberry-cone",
    name: "Strawberry Cone",
    kind: "strawberry",
    about: "Fresh strawberries in a waffle cone, covered in {chocolate}.",
    variants: [
      // Listed as "Chocolate Strawberry Cone", pictured as "Milk Chocolate".
      // Owner to confirm.
      { chocolate: "milk", price: 100 },
      { chocolate: "dark", price: 100 },
      // White is 10 more on the other cones and bowls, but this is right:
      // confirmed by the owner, 27 December 2026.
      { chocolate: "white", price: 100 },
      { chocolate: "double", price: 120 },
      { chocolate: "triple", price: 130 },
    ],
    extras: strawberryMenuExtras,
  },
  {
    slug: "strawberry-bowl",
    name: "Strawberry Bowl",
    kind: "strawberry",
    about: "Fresh strawberries in a waffle bowl, covered in {chocolate}.",
    variants: [
      { chocolate: "milk", price: 170 },
      { chocolate: "dark", price: 170 },
      { chocolate: "white", price: 180 },
      { chocolate: "double", price: 190 },
      { chocolate: "triple", price: 200 },
    ],
    extras: strawberryMenuExtras,
  },
  {
    slug: "strawberry-in-glass",
    name: "Strawberry in Glass",
    kind: "strawberry",
    about: "Layers of fresh strawberries and {chocolate}, with a whole strawberry on top.",
    variants: [
      { chocolate: "milk", price: 170 },
      { chocolate: "dark", printedName: "Dark Fantasy", price: 170 },
      { chocolate: "white", printedName: "White Burst", price: 180 },
    ],
    extras: [],
  },
  {
    slug: "strawberry-in-plate",
    name: "Strawberry in Plate",
    kind: "strawberry",
    about: "Fresh strawberries on a plate, covered in {chocolate}.",
    variants: [
      { chocolate: "double", price: 200 },
      { chocolate: "triple", price: 220 },
    ],
    extras: [],
  },
  {
    slug: "fruit-dish-platter",
    name: "Fruit Dish Platter",
    kind: "fruit",
    about: "Fresh banana, kiwi, strawberry and pineapple, covered in {chocolate}.",
    variants: [
      { chocolate: "milk", price: 300 },
      { chocolate: "dark", price: 300 },
      { chocolate: "white", price: 300 },
      { chocolate: "double", price: 320 },
      { chocolate: "triple", price: 350 },
    ],
    extras: [],
  },
];

export function findLine(slug: string): ProductLine {
  const line = menu.find((item) => item.slug === slug);
  if (!line) throw new Error(`No product line called "${slug}"`);
  return line;
}

/** One price, given a size. Lines without sizes ignore the size. */
export function priceOf(variant: Variant, size: SizeId = "regular"): number {
  return typeof variant.price === "number" ? variant.price : variant.price[size];
}

/** The printed description where there is one, otherwise what it is. */
export function describe(line: ProductLine, variant: Variant): string {
  return variant.description ?? line.about.replace("{chocolate}", inWords[variant.chocolate]);
}

export const nameOf = (variant: Variant) => variant.printedName ?? chocolateNames[variant.chocolate];

/**
 * What a dessert is shown in until someone chooses: the first on its printed
 * menu, Milk wherever it comes in Milk. It is always the "from" price.
 */
export const firstChocolate = (line: ProductLine) => line.variants[0].chocolate;

/** The lowest price in a line, and whether anything costs more. */
export function startingPrice(line: ProductLine) {
  const prices = line.variants.flatMap(({ price }) =>
    typeof price === "number" ? [price] : Object.values(price),
  );
  const from = Math.min(...prices);
  return { from, varies: Math.max(...prices) > from };
}

export function totalOf(variant: Variant, size: SizeId, extras: Extra[]): number {
  return priceOf(variant, size) + extras.reduce((sum, extra) => sum + extra.price, 0);
}
