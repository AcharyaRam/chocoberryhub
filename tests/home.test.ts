import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { menu } from "../src/data/menu.ts";
import { places } from "../src/data/places.ts";

const read = (file: string) => readFileSync(`src/${file}`, "utf8");
const home = read("app/(site)/page.tsx");
const layout = read("app/(site)/layout.tsx");

test("the home page holds every section, in order", () => {
  const sections = [...home.slice(home.indexOf("<main>")).matchAll(/<([A-Z]\w+) \/>/g)].map(([, name]) => name);
  assert.deepEqual(sections, ["Opening", "PureLine", "DessertGrid", "Cone", "PartyInvitation", "Makers", "OpenTonight"]);
  assert.match(home, /<Listing data=\{stallListing\(\)\} \/>/, "Google is still told about the stall");
});

test("every page shares one header, menu panel, order and footer", () => {
  for (const part of ["TopBar", "Ending", "MenuPanel", "CartPanel", "SmoothScroll"]) assert.match(layout, new RegExp(`<${part} />`));
});

test("the loading screen comes before everything else on the page, and only at home", () => {
  assert.ok(layout.indexOf("OPENING_SCRIPT }}") < layout.indexOf("<OpeningLoader />"));
  assert.ok(layout.indexOf("<OpeningLoader />") < layout.indexOf("<SmoothScroll />"));
  assert.match(read("components/opening/intro.ts"), /location\.pathname!=="\/"\)return/);
});

test("every name in the menu and the footer opens a page of its own", () => {
  const files: Record<string, string> = { "/": "page.tsx", "/desserts": "desserts/page.tsx", "/parties": "parties/page.tsx", "/find-us": "find-us/page.tsx" };
  assert.deepEqual(places.map(({ name, href }) => `${name} ${href}`), ["Home /", "Desserts /desserts", "Parties /parties", "Find us /find-us"]);
  for (const { href } of places) assert.ok(existsSync(`src/app/(site)/${files[href]}`), href);
  for (const file of ["layout/MenuPanel", "ending/Ending"]) assert.match(read(`components/${file}.tsx`), /places\.map/);
  assert.doesNotMatch(read("components/layout/MenuPanel.tsx"), /@\/data\/menu"|Price/, "the menu button never opens the list of dishes");
});

test("every link on the site leads to a page that exists", () => {
  const pages = ["/", "/desserts", "/parties", "/find-us", ...menu.map(({ slug }) => `/desserts/${slug}`)];
  let found = 0;
  for (const file of readdirSync("src/components", { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".tsx") || file.includes("style-board")) continue;
    for (const [, href] of readFileSync(`src/components/${file}`, "utf8").matchAll(/href="(\/[^"]*)"/g)) {
      assert.ok(pages.includes(href), `${file}: ${href}`);
      found++;
    }
  }
  assert.ok(found > 6);
});

test("the food is called desserts, the order is called your order", () => {
  for (const file of readdirSync("src/components", { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".tsx") || file.includes("style-board")) continue;
    const said = readFileSync(`src/components/${file}`, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*|^import .*$/gm, "");
    assert.doesNotMatch(said, /(See|whole|the) menu\b|[Yy]our cart|to cart|"Cart|`Cart/, file);
  }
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
