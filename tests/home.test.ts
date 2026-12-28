import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  const ids = ["Cone", "Makers", "Tonight"].map((file) => read(`components/ending/${file}.tsx`).match(/id="(\w+)"/)?.[1]);
  assert.deepEqual(ids, ["pick", "party", "visit"]);
  for (const file of ["cart/CartPanel", "layout/MenuPanel"]) {
    for (const [, id] of read(`components/${file}.tsx`).matchAll(/href="\/#(\w+)"/g)) assert.ok(ids.includes(id), `#${id} is not on the home page`);
  }
});
