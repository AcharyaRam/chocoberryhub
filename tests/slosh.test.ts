import assert from "node:assert/strict";
import { test } from "node:test";
import { POINTS, Slosh } from "../src/components/ending/slosh.ts";

const seconds = (slosh: Slosh, time: number) => {
  for (let i = 0; i < time * 60; i++) slosh.advance(1 / 60);
};

test("the chocolate in the footer's name follows a pointer, then lies still so nothing runs", () => {
  // Letters as on a wide screen, a tablet and a small phone.
  for (const cell of [0.135, 0.1, 0.05, 0.03]) {
    const slosh = new Slosh();
    slosh.resize(cell);
    assert.ok(slosh.calm);
    slosh.follow(50, -0.3);
    seconds(slosh, 1.5);
    assert.ok(slosh.heights[(POINTS - 1) / 2] < -0.12, `it rises towards the pointer (${cell})`);
    for (let i = 0; i < 80; i++) {
      slosh.follow((i * 37) % 100, i % 2 ? 9 : -9);
      slosh.push((i * 53) % 100, 4.5);
      slosh.tip(0.05);
      seconds(slosh, 0.05);
      assert.ok(slosh.heights.every((height) => Number.isFinite(height) && Math.abs(height) <= 0.35), "never leaves the letters");
    }
    slosh.release();
    seconds(slosh, 12);
    assert.ok(slosh.calm, `it comes to rest (${cell})`);
  }
});
