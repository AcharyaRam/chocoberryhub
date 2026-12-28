import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { facts } from "../src/components/opening/facts.ts";
import {
  actAt,
  DOWN,
  FACT_TIMES,
  GLASS,
  LENGTH,
  MELT,
  part,
  STOPS,
  TURN,
  UP,
  WORD_TIMES,
  type Act,
} from "../src/components/opening/timeline.ts";
import { launched } from "../src/data/site.ts";

test("the four facts are the ones on the printed menus", () => {
  // Counted by hand from docs/menus: 8 desserts; milk, dark, white, double and
  // triple; the White Strawberry Cone at ₹100; and the hours on the fruit menu.
  assert.deepEqual(facts, { desserts: 8, chocolates: 5, from: 100, hours: "10 PM to 3 AM" });
});

test("the opening happens in order, each part ending before the next", () => {
  const parts = [TURN, DOWN, UP, GLASS, MELT];
  parts.forEach(([from, to], i) => {
    assert.ok(to > from);
    if (i > 0) assert.ok(from >= parts[i - 1][1], `part ${i} starts too early`);
  });
  assert.equal(LENGTH, MELT[1]);
  assert.equal(part(TURN[0], TURN), 0);
  assert.equal(part(99, TURN), 1);
});

test("the words follow the story, once each and in order", () => {
  const seen: (Act | "")[] = [];
  for (let at = 0; at <= LENGTH; at += 0.01) {
    const act = actAt(at);
    if (act && act !== seen.at(-1)) seen.push(act);
  }
  assert.deepEqual(seen, ["hero", "facts", "dip", "happy", "layers", "served"]);
  for (const at of FACT_TIMES) assert.equal(actAt(at), "facts");
  for (const at of WORD_TIMES) assert.equal(actAt(at), "layers");
  for (const [act, at] of Object.entries(STOPS)) assert.equal(actAt(at), act);
  // Time to read the last fact, and to order before the chocolate comes down.
  assert.equal(actAt(FACT_TIMES[3] + 0.4), "facts");
  assert.equal(actAt(MELT[0] - 0.4), "served");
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

const prototypesIn = (folder: string, skip?: string) => {
  const files = new Set<string>();
  for (const name of readdirSync(folder, { recursive: true, encoding: "utf8" })) {
    if (skip && name.startsWith(skip)) continue;
    if (/\.tsx?$/.test(name)) filesOf(resolve(folder, name), files);
  }
  return [...files].filter((file) => /\.tsx?$/.test(file) && readFileSync(file, "utf8").includes("PROTOTYPE"));
};

test("the website cannot be launched with prototype pictures or the traced logo", () => {
  // The search must work, or it would protect nothing.
  const found = (folder: string) => prototypesIn(folder).map((file) => file.replaceAll("\\", "/"));
  const site = found("src/app/(site)");
  for (const name of ["brand/logo-shape.ts", "opening/stills.ts", "scene/label.ts", "range/pictures.ts", "product/pictures.ts"]) {
    assert.ok(site.some((file) => file.endsWith(name)), `${name} is not marked, or not found`);
  }
  assert.ok(found("src/app/look-test/home").some((file) => file.endsWith("look-test/cone-pictures.ts")));
  if (!launched) return;
  assert.deepEqual(prototypesIn("src/app", "look-test"), [], "Replace these with the owner's own before launching");
});
