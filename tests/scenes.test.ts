import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { grounds, scenes } from "../src/components/product/scenes.ts";
import { chocolates, menu } from "../src/data/menu.ts";

const read = (file: string) => readFileSync(`src/components/${file}`, "utf8");

/** Handwriting printed on each dessert's own menu, read from docs/menus by eye. */
const printed: Record<string, string> = {
  "brownie-bowl": "Pure Chocolate. Pure Happiness.",
  "strawberry-cone": "Real Strawberries Real Happiness",
  "strawberry-bowl": "Fresh Strawberries + Rich Chocolate = Pure Bliss",
  "strawberry-in-glass": "Layers of Freshness, Richness & Happiness",
  "strawberry-in-plate": "More Strawberries More Happiness",
  "fruit-dish-platter": "A Perfect Blend of Fruits & Chocolate",
};
const plain = (text: string) => text.toLowerCase().replace(/[^a-z&+=]+/g, " ").trim();

test("every dessert has a scene, and its big name is its name", () => {
  assert.deepEqual(Object.keys(scenes), menu.map(({ slug }) => slug));
  for (const { slug, name } of menu) assert.equal(scenes[slug].name.join(" "), name);
});

test("the handwritten lines are the ones printed on that dessert's menu", () => {
  for (const { slug } of menu) assert.equal(plain(scenes[slug].line?.join(" ") ?? ""), plain(printed[slug] ?? ""), slug);
});

test("arrows only name what the description names", () => {
  for (const line of menu) {
    const said = plain([line.about, ...line.variants.map(({ description }) => description ?? "")].join(" "));
    assert.ok(scenes[line.slug].notes.length > 0, line.slug);
    for (const { text } of scenes[line.slug].notes) assert.ok(said.includes(plain(text)), `${line.slug} does not mention ${text}`);
  }
});

test("each chocolate has a page colour of its own", () => {
  assert.equal(new Set(chocolates.map((id) => grounds[id])).size, chocolates.length);
});

test("a picture of another chocolate always says so", () => {
  const code = read("product/pictures.ts");
  const own = Object.fromEntries(
    [...code.matchAll(/^ {2}"([a-z-]+)": \{([^}]*)\}/gm)].map(([, slug, inside]) => [slug, [...inside.matchAll(/(\w+):/g)].map(([, id]) => id)]),
  );
  // The three brownie desserts have no Double or Triple: the menu pictures Gems the owner has yet to confirm.
  const missing = menu.flatMap(({ slug, variants }) => variants.filter(({ chocolate }) => own[slug] && !own[slug].includes(chocolate)).map(({ chocolate }) => `${slug} ${chocolate}`));
  assert.deepEqual(missing, ["brownie-bowl", "brownie-waffle-cone", "brownie-waffle-bowl"].flatMap((slug) => [`${slug} double`, `${slug} triple`]));
  assert.ok(!own["fruit-dish-platter"], "the platter has one picture for all five, and does not claim a chocolate");
  assert.match(read("product/Product.tsx"), /picture\.shownOptionKey !== variant\?\.optionKey && shownOption &&[\s\S]*`\$\{shownOption\.name\} shown`/);
  assert.match(read("menu/MenuBoard.tsx"), /shownOptionKey !== activeOption && shownOption &&[\s\S]*`\$\{shownOption\.name\} shown`/);
  for (const [, file] of code.matchAll(/"\.\/pictures\/([a-z-]+\.webp)"/g)) assert.ok(existsSync(`src/components/product/pictures/${file}`), file);
});

test("the menu, dessert pages and cart hold no prices of their own", () => {
  for (const file of ["menu/MenuBoard.tsx", "product/Product.tsx", "product/CoatRow.tsx", "product/NextDessert.tsx", "product/scenes.ts", "cart/CartRow.tsx", "cart/CartPanel.tsx"]) {
    assert.doesNotMatch(read(file), /₹\s?\d/, file);
  }
});

test("going from a chocolate a dessert does not come in never breaks the menu", () => {
  // Milk to Double on the menu: Strawberry in Plate has no milk to pour over.
  assert.match(read("product/Poured.tsx"), /before && product\.variants\.some\(\(item\) => item\.isEnabled && item\.optionKey === before\)/);
});
