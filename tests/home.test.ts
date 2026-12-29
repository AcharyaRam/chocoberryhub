import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file: string) => readFileSync(`src/${file}`, "utf8");
const home = read("app/(site)/page.tsx");
const layout = read("app/(site)/layout.tsx");

test("the home page holds every section, in order", () => {
  const sections = [...home.slice(home.indexOf("<main>")).matchAll(/<([A-Z]\w+) \/>/g)].map(([, name]) => name);
  assert.deepEqual(sections, ["Opening", "PureLine", "DessertGrid", "Cone", "Makers", "Tonight"]);
  assert.match(home, /<Listing data=\{stallListing\(\)\} \/>/, "Google is still told about the stall");
});

test("every page shares one header, menu panel, cart, party form and footer", () => {
  for (const part of ["TopBar", "Ending", "MenuPanel", "CartPanel", "PartyOnCall", "SmoothScroll"]) assert.match(layout, new RegExp(`<${part} />`));
});

test("the loading screen comes before everything else on the page, and only at home", () => {
  assert.ok(layout.indexOf("OPENING_SCRIPT }}") < layout.indexOf("<OpeningLoader />"));
  assert.ok(layout.indexOf("<OpeningLoader />") < layout.indexOf("<SmoothScroll />"));
  assert.match(read("components/opening/intro.ts"), /location\.pathname!=="\/"\)return/);
});

test("the party form opens from the makers and from a cart that is too full", () => {
  assert.match(read("components/ending/Makers.tsx"), /<PlanParty \/>/);
  assert.match(read("components/ending/PlanParty.tsx"), /registerPanel\("party"/);
  for (const file of ["ending/PlanParty", "cart/CartPanel"]) assert.match(read(`components/${file}.tsx`), /openParty/);
});

test("links to places on the home page lead somewhere", () => {
  const ids = ["Cone", "Makers", "Tonight"].flatMap((file) => [...read(`components/ending/${file}.tsx`).matchAll(/ id="(\w+)"/g)].map(([, id]) => id));
  assert.deepEqual(ids, ["pick", "makers", "party", "visit"]);
  for (const file of ["cart/CartPanel", "layout/MenuPanel"]) {
    for (const [, id] of read(`components/${file}.tsx`).matchAll(/"\/#(\w+)"/g)) assert.ok(ids.includes(id), `#${id} is not on the home page`);
  }
});

test("the menu button opens the site's menu, not the list of dishes", () => {
  const panel = read("components/layout/MenuPanel.tsx");
  assert.deepEqual([...panel.matchAll(/\{ name: "([^"]+)"/g)].map(([, name]) => name), ["Home", "Desserts", "Makers", "Parties", "Find us"]);
  assert.match(panel, /href: "\/menu"/);
  assert.match(panel, /openParty/);
  assert.doesNotMatch(panel, /@\/data\/menu|Price/);
});

test("there is one logo, in one place, and every window opens with the same sheet", () => {
  const uses = (what: RegExp) =>
    readdirSync("src", { recursive: true, encoding: "utf8" })
      .map((file) => file.replaceAll("\\", "/"))
      .filter((file) => /\.tsx$/.test(file) && !file.includes("style-board") && what.test(readFileSync(`src/${file}`, "utf8")))
      .sort();
  assert.deepEqual(uses(/<Logo\b/), ["components/layout/Pills.tsx"]);
  assert.deepEqual(uses(/<HomePill\b/), ["components/layout/MenuPanel.tsx", "components/layout/TopBar.tsx"]);
  assert.deepEqual(uses(/import \{ Sheet\b/), ["components/opening/Opening.tsx", "components/ui/PouringPanel.tsx"]);
  // The owner turned the drips down, first between sections and then here.
  assert.deepEqual(uses(/<(MeltEdge|DripCurtain)\b/), []);
});
