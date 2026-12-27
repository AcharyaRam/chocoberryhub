import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { palette } from "../src/data/palette.ts";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const hexOf = Object.fromEntries(palette.map((c) => [c.id, c.hex]));

for (const colour of palette) {
  test(`${colour.name} is the same in globals.css`, () => {
    assert.match(css, new RegExp(`--color-${colour.id}: ${colour.hex};`));
  });
  for (const { on, size } of colour.text) {
    const minimum = size === "any" ? 4.5 : 3;
    const ratio = contrast(colour.hex, hexOf[on]);
    test(`${on} text on ${colour.id}: ${ratio.toFixed(2)}, needs ${minimum}`, () => {
      assert.ok(ratio >= minimum);
    });
  }
}
