import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { findLine, menu, nameOf, startingPrice } from "../src/data/menu.ts";
import { add, detailsOf, orderMessage, totalOfCart, type CartItem, type Choice } from "../src/lib/order.ts";

const read = (file: string) => readFileSync(`src/components/range/${file}`, "utf8");

/** Read again from docs/menus for Phase C, by eye, not from menu.ts. */
const tiles: [name: string, from: number, chocolates: string][] = [
  ["Brownie Bowl", 180, "Milk Chocolate, Dark Chocolate, White Chocolate, Double Chocolate, Triple Chocolate"],
  ["Brownie Waffle Cone", 100, "Milk Chocolate, Dark Chocolate, White Chocolate, Double Chocolate, Triple Chocolate"],
  ["Brownie Waffle Bowl", 170, "Milk Chocolate, Dark Chocolate, White Chocolate, Double Chocolate, Triple Chocolate"],
  ["Strawberry Cone", 100, "Milk Chocolate, Dark Chocolate, White Chocolate, Double Chocolate, Triple Chocolate"],
  ["Strawberry Bowl", 170, "Milk Chocolate, Dark Chocolate, White Chocolate, Double Chocolate, Triple Chocolate"],
  ["Strawberry in Glass", 170, "Milk Chocolate, Dark Fantasy, White Burst"],
  ["Strawberry in Plate", 200, "Double Chocolate, Triple Chocolate"],
  ["Fruit Dish Platter", 300, "Milk Chocolate, Dark Chocolate, White Chocolate, Double Chocolate, Triple Chocolate"],
];

test("the eight tiles show the names, starting prices and chocolates on the printed menus", () => {
  assert.deepEqual(
    menu.map((line) => [line.name, startingPrice(line).from, line.variants.map(nameOf).join(", ")]),
    tiles,
  );
});

test("only the Brownie Bowl comes in sizes, as printed", () => {
  assert.deepEqual(menu.filter((line) => line.sizes).map((line) => line.name), ["Brownie Bowl"]);
  assert.deepEqual(
    menu[0].sizes?.map(({ label, servings }) => `${label}, ${servings}`),
    ["Regular, 1 serving", "Large, 2-3 servings"],
  );
});

test("adding every choice from the tiles comes to the printed prices", () => {
  let cart: CartItem[] = [];
  for (const line of menu) {
    for (const { chocolate } of line.variants) {
      // Exactly what QuickAdd puts in the cart, once for each size.
      const sizes = line.sizes ? (["regular", "large"] as const) : [undefined];
      for (const size of sizes) cart = add(cart, { slug: line.slug, chocolate, size, extras: [] } satisfies Choice);
    }
  }
  assert.equal(cart.length, 40);
  // Added up by hand, menu by menu.
  const byDessert = menu.map((line) =>
    cart.filter(({ slug }) => slug === line.slug).reduce((sum, item) => sum + detailsOf(item).total, 0),
  );
  assert.deepEqual(byDessert, [2500, 580, 930, 550, 910, 520, 420, 1570]);
  assert.equal(totalOfCart(cart), 7980);
  const message = orderMessage(cart);
  assert.match(message, /1 x Brownie Bowl, Triple Chocolate, Large: ₹330/);
  assert.match(message, /1 x Strawberry in Glass, Dark Fantasy: ₹170/);
});

test("the tiles hold no prices and no ordering of their own", () => {
  const prices = menu.flatMap((line) => line.variants.flatMap(({ price }) => Object.values(typeof price === "number" ? { price } : price)));
  for (const file of ["DessertGrid.tsx", "QuickAdd.tsx"]) {
    const code = read(file);
    assert.doesNotMatch(code, /₹\s?\d/, `${file} has a price written in it`);
    for (const price of prices) assert.doesNotMatch(code, new RegExp(`\\b${price}\\b`), `${file} has the price ${price} written in it`);
    assert.doesNotMatch(code, /wa\.me|whatsapp|localStorage/i, `${file} orders by itself`);
  }
  assert.match(read("QuickAdd.tsx"), /import \{ addToCart, useCart \} from "@\/lib\/cart"/);
});

test("every dessert has a picture, labelled as a placeholder until the photographs arrive", () => {
  const code = read("pictures.ts");
  for (const { slug, variants } of menu) {
    assert.ok(existsSync(`src/components/range/pictures/${slug}.webp`), `${slug} has no picture`);
    const shown = code.match(new RegExp(`"${slug}": \\{[^}]*?(?:shown: "(\\w+)")? \\}`))?.[1];
    if (slug === "fruit-dish-platter") assert.equal(shown, undefined, "the menu does not say which chocolate");
    else assert.ok(variants.some(({ chocolate }) => chocolate === shown), `${slug} shows a chocolate it does not come in`);
  }
  if (code.includes("PROTOTYPE")) assert.match(code, /placeholder = true/);
});

test("the glass of the opening lands in the middle box, and every dessert keeps its price and quick add", () => {
  const code = read("DessertGrid.tsx");
  assert.match(code, /LANDS = "strawberry-in-glass"/);
  assert.equal(findLine("strawberry-in-glass").name, "Strawberry in Glass");
  assert.match(code, /tiles\.splice\(1, 0,/, "second of three to a row is the middle");
  assert.match(code, /tiles\.map\(\(line\) => \(\s*<Tile/);
  assert.match(code, /css\.price/);
  assert.match(code, /choose a chocolate/);
  const css = read("range.module.css");
  assert.match(css, /repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(css, /data-line="strawberry-in-glass"\] \{\s*order: -1;/, "first where there is one box to a row");
});

test("no dessert is ever seen outside its box, and the ninth box leads to every price", () => {
  assert.match(read("range.module.css").match(/\n\.picture \{([^}]*)\}/)?.[1] ?? "", /overflow: hidden;/);
  assert.equal(menu.length % 3, 2, "three to a row leaves one box to fill");
  assert.match(read("DessertGrid.tsx"), /css\.last\}>\s*<Link href="\/desserts">/);
});

test("the sentence above the desserts says only what is on the printed menus", () => {
  const code = read("Statement.tsx");
  const words = code.slice(code.indexOf("<h2")).replace(/\{" "\}|<[^>]*>/g, " ");
  // "Fresh strawberries … covered in …", "Rich Chocolate" and "More strawberries, more happiness". Midnight is within 10 PM to 3 AM.
  for (const said of [/Fresh strawberries,/, /covered in rich/, /chocolate,/, /for midnight cravings\./, /More strawberries,\s+more happiness/]) assert.match(words, said);
  // The three on the turning block are plain chocolates the stall sells.
  const kinds = code.match(/kinds = \[([^\]]*)\]/)?.[1].match(/\w+/g) ?? [];
  assert.deepEqual(kinds, ["milk", "dark", "white"]);
  for (const kind of kinds) assert.ok(menu.some(({ variants }) => variants.some(({ chocolate }) => chocolate === kind)), kind);
  // It covers the glass, and turns with the scrolling, never by a clock.
  const css = read("statement.module.css");
  assert.match(css, /margin-top: -100svh;/);
  assert.doesNotMatch(css + code, /@keyframes|animation:|setInterval|setTimeout/);
});

test("the thread behind the mouse is only for a mouse, and never in the way", () => {
  const code = readFileSync("src/components/layout/Ribbon.tsx", "utf8");
  assert.match(code, /\(hover: hover\) and \(pointer: fine\) and \(prefers-reduced-motion: no-preference\)/);
  assert.match(code, /pointerType !== "mouse"/);
  assert.match(code, /pointer-events:none/);
  assert.match(code, /aria-hidden/);
});
