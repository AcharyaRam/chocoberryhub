import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { caught, gapAt, isDipped, ROUND, speedAt, worth } from "../src/components/ending/round.ts";
import { findLine, nameOf, priceOf } from "../src/data/menu.ts";
import { stall } from "../src/data/stall.ts";

const read = (file: string) => readFileSync(`src/components/${file}`, "utf8");

test("the cone section offers the five Strawberry Cones on the printed menu", () => {
  const cone = findLine("strawberry-cone");
  assert.deepEqual(
    cone.variants.map((variant) => `${nameOf(variant)} ${priceOf(variant)}`),
    ["Milk Chocolate 100", "Dark Chocolate 100", "White Chocolate 100", "Double Chocolate 120", "Triple Chocolate 130"],
  );
  assert.match(read("ending/Cone.tsx"), /<b>Placeholder<\/b>/);
});

test("the last sections hold no prices, numbers, address or ordering of their own", () => {
  const files = readdirSync("src/components/ending").filter((file) => file.endsWith(".tsx"));
  assert.ok(files.length > 6);
  for (const file of files) {
    const code = read(`ending/${file}`);
    assert.doesNotMatch(code, /₹\s*\d|wa\.me|localStorage/, file);
    for (const { phone } of stall.makers) assert.ok(!code.replaceAll(" ", "").includes(phone), `${file} has a phone number written in it`);
    assert.ok(!code.includes("Racecourse"), `${file} has the address written in it`);
  }
  // The party panel is the form that writes the message the owner approved.
  assert.match(read("ending/PartyPanel.tsx"), /<PartyEnquiry \/>/);
  assert.match(read("ending/PartyEnquiry.tsx"), /partyMessage/);
  // Neither it nor the game is fetched before it is asked for.
  assert.match(read("ending/PlanParty.tsx"), /dynamic\(\(\) => import\("\.\/PartyPanel"\)/);
  assert.match(read("ending/PlayGame.tsx"), /dynamic\(\(\) => import\("\.\/Game"\)/);
});

test("the strawberry game is fair: every strawberry can be reached and counts once", () => {
  assert.equal(worth({ dipped: true }), 3);
  assert.equal(worth({ dipped: false }), 1);
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(isDipped), [false, false, false, false, true, true]);
  assert.ok(gapAt(0) > gapAt(ROUND) && gapAt(ROUND * 2) === gapAt(ROUND) && gapAt(ROUND) > 0.3);
  assert.ok(speedAt(ROUND, true) < 1, "even the fastest is in sight for a second");
  // It counts as it passes the rim, not above, below, twice or outside.
  assert.equal(caught(90, 101, 100, 50, 60, 20), true);
  assert.equal(caught(80, 99, 100, 50, 60, 20), false);
  assert.equal(caught(101, 110, 100, 50, 60, 20), false);
  assert.equal(caught(90, 101, 100, 20, 60, 20), false);
});
