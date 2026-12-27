import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { describe, findLine, menu, startingPrice, totalOf } from "../src/data/menu.ts";

const folder = "src/app/(site)/menu";

test("every dessert has its own page, and no page is left over", () => {
  for (const { slug } of menu) {
    const file = `${folder}/${slug}/page.tsx`;
    assert.ok(existsSync(file), `${slug} has no page`);
    const used = [...readFileSync(file, "utf8").matchAll(/"([a-z-]+)"/g)].map((match) => match[1]);
    assert.deepEqual(used, [slug, slug]);
  }
  const folders = readdirSync(folder, { withFileTypes: true }).filter((item) => item.isDirectory());
  assert.equal(folders.length, menu.length);
});

test("totals add the size and the extras", () => {
  const bowl = findLine("brownie-bowl");
  const triple = bowl.variants[4];
  assert.equal(totalOf(triple, "regular", []), 230);
  assert.equal(totalOf(triple, "large", bowl.extras), 330 + 10 + 10 + 50);
  const cone = findLine("strawberry-cone");
  assert.equal(totalOf(cone.variants[2], "regular", cone.extras), 100 + 10 + 10);
});

test("starting prices are the lowest printed", () => {
  assert.deepEqual(startingPrice(findLine("brownie-bowl")), { from: 180, varies: true });
  assert.deepEqual(startingPrice(findLine("fruit-dish-platter")), { from: 300, varies: true });
});

test("every description names its chocolate", () => {
  for (const line of menu) {
    for (const variant of line.variants) {
      const text = describe(line, variant);
      assert.ok(!text.includes("{"), text);
      const parts =
        variant.chocolate === "double" ? ["milk", "dark"]
        : variant.chocolate === "triple" ? ["milk", "dark", "white"]
        : [variant.chocolate];
      for (const part of parts) assert.ok(text.includes(part), `${line.name}: ${text}`);
    }
  }
});
