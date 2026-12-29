import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { facts } from "../src/components/opening/facts.ts";
import {
  actAt,
  FACT_TIMES,
  FILL,
  FILLED,
  filledAt,
  FLOOD,
  isBrown,
  LAYER_WORDS,
  LEAVE,
  LENGTH,
  part,
  POUR,
  PURE,
  RISE,
  SINK,
  SPIN,
  STEPS,
  TURN,
} from "../src/components/opening/timeline.ts";
import { launched } from "../src/data/site.ts";

test("the four facts are the ones on the printed menus", () => {
  // Counted by hand from docs/menus: 8 desserts; milk, dark, white, double and
  // triple; the White Strawberry Cone at ₹100; and the hours on the fruit menu.
  assert.deepEqual(facts, { desserts: 8, chocolates: 5, from: 100, hours: "10 PM to 3 AM" });
});

test("scrolling happens in order: turn, facts, into the chocolate, the big line, the glass, its words go up", () => {
  const order = [TURN[0], TURN[1], FACT_TIMES[3], FLOOD[0], SINK[0], SINK[1], PURE, FLOOD[1], POUR[1], LEAVE[0], FILL[0], LEAVE[1], FILL[1], SPIN[0], RISE[0], RISE[1], SPIN[1], LENGTH];
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  // With the plain chocolate below it, no more scrolling to the desserts than before the big line
  // moved up here: 5.8 screens and a section of 1.3. The owner has asked twice for less.
  const plain = Number(readFileSync("src/components/range/range.module.css", "utf8").match(/\n\.blank \{[^}]*?height: (\d+)svh/)?.[1]) / 100;
  assert.ok(plain > 0.5 && plain < 1, "empty chocolate never fills more than a screen");
  assert.ok(LENGTH + plain <= 7.35);
  // Time to read the big line while it stands still, and the last chocolate is poured before it leaves.
  assert.ok(LEAVE[0] - FLOOD[1] >= 0.5);
  assert.ok(POUR[0] > SINK[1], "nothing is poured before the strawberry has gone in");
  // The strawberry must be gone before it can be put on top of the glass.
  assert.ok(SINK[1] < FLOOD[1] && FLOOD[1] < LEAVE[0]);
  assert.equal(part(TURN[0], TURN), 0);
  assert.equal(part(99, TURN), 1);
});

test("the words go up behind the finished glass, and Grab a Spoon follows them", () => {
  // The next section takes one screen of the window, which is 1.25 of the opening's own on a phone.
  const css = readFileSync("src/components/opening/opening.module.css", "utf8");
  const pace = Number(css.match(/--pace: ([\d.]+)/)?.[1]);
  assert.ok(pace > 0.5 && pace <= 1);
  // A screen of words in a screen of scrolling, so they move as the page does.
  const code = readFileSync("src/components/opening/Opening.tsx", "utf8");
  assert.match(code, /moveWords\(1 - lift - part\(at, RISE\) \* \(RISE\[1\] - RISE\[0\]\)\)/);
  assert.equal([...code.matchAll(/data-rides="words"/g)].length, 3, "the name, the words of the layers, and the last line");
  assert.match(code, /<span>Grab a<\/span> <span>Spoon<\/span>/);
  // The lowest word of the layers ends at 0.82 of a wide screen and 0.75 of a phone's.
  assert.ok(LENGTH - 1 - RISE[0] > 0.82, "on a computer those have gone when the next section comes");
  assert.ok(LENGTH - 1 / pace - RISE[0] > 0.6, "on a phone the last of them is near the top by then");
  // The last line starts 0.82 of a screen below the middle of the glass, and has to leave at the top.
  assert.ok(RISE[1] - RISE[0] > 0.82 + 0.6 && RISE[1] < LENGTH);
  assert.ok(RISE[0] > FILL[1], "the whole picture is there first");
});

test("the glass is filled by scrolling, in the order its layers are stacked", () => {
  assert.equal(filledAt(FILL[0]), 0);
  assert.equal(filledAt(FILL[1]), FILLED);
  assert.equal(filledAt((FILL[0] + FILL[1]) / 2), FILLED / 2, "every bit of scrolling counts the same");
  const steps = Object.values(STEPS);
  steps.forEach(([from, to], i) => {
    assert.ok(to > from && to < FILLED);
    if (i) assert.ok(from > steps[i - 1][0] && to > steps[i - 1][1]);
  });
  // Each word comes with its own layer: strawberries, chocolate, and the top.
  const [, freshness, richness, happiness] = LAYER_WORDS;
  for (const [word, step] of [[freshness, STEPS.halves1], [richness, STEPS.cream2], [happiness, STEPS.chunks]] as const) {
    assert.ok(word > step[0] && word < step[1]);
  }
});

test("nothing in the opening plays by itself", () => {
  // The clock may only make things breathe. What happens follows the scrolling alone.
  const code = readFileSync("src/components/opening/timeline.ts", "utf8");
  assert.doesNotMatch(code, /seconds|play\b/);
  assert.match(readFileSync("src/components/opening/scene/scene.ts", "utf8"), /glass\.pose\(fill, time\)/);
});

test("the words follow the story", () => {
  assert.equal(actAt(0), "hero");
  for (const at of FACT_TIMES) assert.equal(actAt(at), "facts");
  // Time to read the last fact.
  assert.equal(actAt(FACT_TIMES[3] + 0.4), "facts");
  assert.equal(actAt((SINK[0] + SINK[1]) / 2), "", "nothing distracts from the strawberry going in");
  assert.equal(actAt(FLOOD[1]), "pure");
  assert.equal(actAt(LENGTH), "served");
  // The menu button is pink on the chocolate only.
  assert.deepEqual([0, SINK[1], FLOOD[1], LEAVE[0], LEAVE[1], LENGTH].map(isBrown), [false, false, true, true, false, false]);
});

test("the big line is the printed one, and stands where the strawberry went in", () => {
  const line = readFileSync("src/components/opening/PureLine.tsx", "utf8").replace(/<[^>]*>|\{" "\}/g, " ").replace(/\s+/g, " ");
  assert.match(line, /Pure Chocolate\. Pure Happiness\./);
  const code = readFileSync("src/components/opening/Opening.tsx", "utf8");
  assert.ok(code.indexOf("className={css.flood}") < code.indexOf("<PureLine />"));
  assert.ok(code.indexOf("<PureLine />") < code.indexOf('data-name="served"'));
  // Poured by scrolling, never by a clock.
  assert.match(code, /part\(at, POUR\)/);
  assert.doesNotMatch(readFileSync("src/components/opening/pure.module.css", "utf8"), /animation|@keyframes/);
});

test("the finished glass has its name from the start and its layers round it, and nothing to buy", () => {
  const code = readFileSync("src/components/opening/Opening.tsx", "utf8");
  const served = code.slice(code.indexOf('data-name="served"'));
  assert.match(served, /<h2 data-rides="words">\s*<span>Strawberry<\/span> <span>in Glass/, "the name does not wait for anything");
  // Behind the 3D, which is layer 2, and berry red.
  const css = readFileSync("src/components/opening/opening.module.css", "utf8");
  const words = css.match(/\n\.served h2,\n\.layers,\n\.spoon \{([^}]*)\}/)?.[1] ?? "";
  assert.match(words, /z-index: 1;/);
  assert.match(words, /color: var\(--color-berry\);/);
  assert.match(served, /Layers of[\s\S]*Freshness,[\s\S]*Richness[\s\S]*&amp; Happiness/);
  assert.doesNotMatch(served, /₹|Price|Button|AddToCart|ChocolatePicker/);
});

/** Every file a page is made of, found by following its imports. */
function filesOf(start: string, found = new Set<string>()) {
  if (found.has(start)) return found;
  found.add(start);
  if (!/\.tsx?$/.test(start)) return found;
  for (const [, from] of readFileSync(start, "utf8").matchAll(/(?:from\s+|import\s*\(?\s*|new URL\(\s*)"([^"]+)"/g)) {
    if (!/^(\.|@\/)/.test(from)) continue;
    const base = from.startsWith("@/") ? resolve("src", from.slice(2)) : resolve(dirname(start), from);
    const file = [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((name) => existsSync(name) && statSync(name).isFile());
    assert.ok(file, `${start} imports ${from}, which was not found`);
    filesOf(file, found);
  }
  return found;
}

const prototypesIn = (folder: string) => {
  const files = new Set<string>();
  for (const name of readdirSync(folder, { recursive: true, encoding: "utf8" })) {
    if (/\.tsx?$/.test(name)) filesOf(resolve(folder, name), files);
  }
  return [...files].filter((file) => /\.tsx?$/.test(file) && readFileSync(file, "utf8").includes("PROTOTYPE"));
};

test("the website cannot be launched with prototype pictures", () => {
  // The search must work, or it would protect nothing.
  const found = (folder: string) => prototypesIn(folder).map((file) => file.replaceAll("\\", "/"));
  const site = found("src/app/(site)");
  for (const name of ["opening/stills.ts", "scene/label.ts", "range/pictures.ts", "product/pictures.ts", "ending/cone-pictures.ts"]) {
    assert.ok(site.some((file) => file.endsWith(name)), `${name} is not marked, or not found`);
  }
  if (!launched) return;
  assert.deepEqual(prototypesIn("src/app"), [], "Replace these with the owner's own before launching");
});
