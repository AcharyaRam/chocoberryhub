import assert from "node:assert/strict";
import { test } from "node:test";
import { GLASS_STEPS } from "../src/components/three/steps.ts";
import { findLine } from "../src/data/menu.ts";

const steps = Object.entries(GLASS_STEPS);

test("every layer of the glass has time to arrive before the chapter ends", () => {
  for (const [name, [start, end]] of steps) {
    assert.ok(start >= 0 && end > start, `${name} must start before it ends`);
    assert.ok(end < 0.95, `${name} must finish while the dessert is still on screen`);
  }
});

test("the layers arrive in the order they are stacked", () => {
  for (let i = 1; i < steps.length; i++) {
    const [name, [start, end]] = steps[i];
    const [before, [startBefore, endBefore]] = steps[i - 1];
    assert.ok(start > startBefore && end > endBefore, `${name} must come after ${before}`);
  }
});

test("the glass on the home page offers exactly the three printed chocolates", () => {
  const variants = findLine("strawberry-in-glass").variants.map((variant) => variant.chocolate);
  assert.deepEqual(variants, ["milk", "dark", "white"]);
});
