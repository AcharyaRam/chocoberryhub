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

export type Extra = { name: string; price: number };

export type ProductLine = {
  slug: string;
  name: string;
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

const strawberryMenuExtras: Extra[] = [
  { name: "Strawberries", price: 10 },
  { name: "Choco chips", price: 10 },
];

export const menu: ProductLine[] = [
  {
    slug: "brownie-bowl",
    name: "Brownie Bowl",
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
    variants: [
      // Listed as "Chocolate Strawberry Cone", pictured as "Milk Chocolate".
      // Owner to confirm.
      { chocolate: "milk", price: 100 },
      { chocolate: "dark", price: 100 },
      // White is 10 more on the other cones and bowls. Owner to confirm.
      { chocolate: "white", price: 100 },
      { chocolate: "double", price: 120 },
      { chocolate: "triple", price: 130 },
    ],
    extras: strawberryMenuExtras,
  },
  {
    slug: "strawberry-bowl",
    name: "Strawberry Bowl",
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
    variants: [
      { chocolate: "double", price: 200 },
      { chocolate: "triple", price: 220 },
    ],
    extras: [],
  },
  {
    slug: "fruit-dish-platter",
    name: "Fruit Dish Platter",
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
