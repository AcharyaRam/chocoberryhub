import assert from "node:assert/strict";
import { test } from "node:test";
import { menu } from "../src/data/menu.ts";

/**
 * Typed separately, straight from enlarged crops of the printed menus, so a
 * slip in menu.ts shows up here. Order: milk, dark, white, double, triple.
 * A dash means the item is not on the printed menu.
 */
const printed: Record<string, string> = {
  "brownie-bowl": "180/280 180/280 190/290 220/320 230/330",
  "brownie-waffle-cone": "100 100 110 130 140",
  "brownie-waffle-bowl": "170 170 180 200 210",
  "strawberry-cone": "100 100 100 120 130",
  "strawberry-bowl": "170 170 180 190 200",
  "strawberry-in-glass": "170 170 180 - -",
  "strawberry-in-plate": "- - - 200 220",
  "fruit-dish-platter": "300 300 300 320 350",
};

const printedExtras: Record<string, string> = {
  "brownie-bowl": "Choco chips 10, Gems 10, Strawberry Delight 50",
  "brownie-waffle-cone": "Strawberry Delight 10",
  "brownie-waffle-bowl": "Strawberry Delight 50",
  "strawberry-cone": "Strawberries 10, Choco chips 10",
  "strawberry-bowl": "Strawberries 10, Choco chips 10",
  "strawberry-in-glass": "",
  "strawberry-in-plate": "",
  "fruit-dish-platter": "",
};

const order = ["milk", "dark", "white", "double", "triple"] as const;

test("the menu has exactly the printed product lines", () => {
  assert.deepEqual(menu.map((line) => line.slug), Object.keys(printed));
});

for (const line of menu) {
  test(`${line.name}: prices match the printed menu`, () => {
    const actual = order
      .map((chocolate) => {
        const variant = line.variants.find((v) => v.chocolate === chocolate);
        if (!variant) return "-";
        return typeof variant.price === "number"
          ? String(variant.price)
          : `${variant.price.regular}/${variant.price.large}`;
      })
      .join(" ");
    assert.equal(actual, printed[line.slug]);
  });

  test(`${line.name}: extras match the printed menu`, () => {
    const actual = line.extras.map((e) => `${e.name} ${e.price}`).join(", ");
    assert.equal(actual, printedExtras[line.slug]);
  });
}

test("there are 35 products and 40 prices", () => {
  const variants = menu.flatMap((line) => line.variants);
  const prices = variants.flatMap((v) =>
    typeof v.price === "number" ? [v.price] : Object.values(v.price),
  );
  assert.equal(variants.length, 35);
  assert.equal(prices.length, 40);
});
