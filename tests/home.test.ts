import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file: string) => readFileSync(`src/${file}`, "utf8");
const home = read("app/(site)/page.tsx");
const layout = read("app/(site)/layout.tsx");

test("the home page is the redesign, followed by everything the first site offered", () => {
  const sections = [...home.slice(home.indexOf("<main>")).matchAll(/<([A-Z]\w+) \/>/g)].map(([, name]) => name);
  assert.deepEqual(sections, ["Opening", "PureLine", "DessertGrid", "MakeYours", "Makers", "Visit"]);
  assert.match(home, /<Listing data=\{stallListing\(\)\} \/>/, "Google is still told about the stall");
  // The party form is part of the makers section.
  assert.match(read("components/home/Makers.tsx"), /<PartyEnquiry \/>/);
});

test("every page shares one header, menu panel, cart and footer", () => {
  for (const part of ["TopBar", "Footer", "MenuPanel", "CartPanel", "SmoothScroll"]) assert.match(layout, new RegExp(`<${part} />`));
});

test("Phase D stays off the site until the owner approves it", () => {
  for (const code of [home, layout]) assert.doesNotMatch(code, /components\/ending/);
  assert.match(read("app/look-test/home/page.tsx"), /components\/ending/);
  assert.match(read("app/look-test/home/layout.tsx"), /NODE_ENV === "production" && process\.env\.LOOK_TEST !== "1"\) notFound\(\)/);
});

test("links to places on the home page lead somewhere", () => {
  const ids = ["home/PickChocolate", "home/PartyEnquiry", "home/Visit"].map((file) => read(`components/${file}.tsx`).match(/id="(\w+)"/)?.[1]);
  assert.deepEqual(ids, ["pick", "party", "visit"]);
  for (const file of ["cart/CartPanel", "layout/MenuPanel"]) {
    for (const [, id] of read(`components/${file}.tsx`).matchAll(/href="\/#(\w+)"/g)) assert.ok(ids.includes(id), `#${id} is not on the home page`);
  }
});
