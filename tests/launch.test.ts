import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { menu } from "../src/data/menu.ts";
import { baseUrl, launched, siteUrl } from "../src/data/site.ts";
import { stall } from "../src/data/stall.ts";
import { menuListing, stallListing } from "../src/lib/listing.ts";

test("the launch address is empty or complete", () => {
  if (!launched) return assert.equal(siteUrl, "");
  assert.match(siteUrl, /^https:\/\/[^/]+$/);
});

test("the FSSAI number is empty or 14 digits", () => {
  assert.match(stall.fssai, /^(\d{14})?$/);
});

test("Google is told the printed address and hours", () => {
  const listing = stallListing();
  assert.equal(listing.address.streetAddress, "Trident Complex, Racecourse");
  assert.equal(listing.address.addressLocality, "Vadodara");
  assert.equal(listing.openingHoursSpecification.opens, "22:00");
  assert.equal(listing.openingHoursSpecification.closes, "03:00");
  assert.equal(listing.openingHoursSpecification.dayOfWeek.length, 7);
  assert.equal(listing.telephone, "+917567982057");
  assert.equal(listing.priceRange, "₹100 to ₹350");
});

test("Google is told all 35 products and 40 prices", () => {
  const items = menuListing().hasMenuSection.flatMap(({ hasMenuItem }) => hasMenuItem);
  assert.equal(items.length, 35);
  assert.equal(items.flatMap(({ offers }) => offers).length, 40);
  const large = items.find(({ name }) => name === "Brownie Bowl, Triple Chocolate")?.offers;
  assert.deepEqual(large?.map(({ price }) => price), [230, 330]);
  assert.ok(JSON.stringify(items).includes(baseUrl));
});

test("every page has a sharing picture and words for it", () => {
  for (const folder of ["", "(site)/desserts/", ...menu.map(({ slug }) => `(site)/desserts/${slug}/`)]) {
    for (const file of ["opengraph-image.jpg", "opengraph-image.alt.txt"]) {
      assert.ok(existsSync(`src/app/${folder}${file}`), folder + file);
    }
  }
});

test("the home page names its sharing picture, which lies a folder above it", () => {
  assert.match(readFileSync("src/app/(site)/page.tsx", "utf8"), /homePicture,/);
  const picture = readFileSync("src/lib/sharing.ts", "utf8");
  assert.match(picture, /url: "\/opengraph-image\.jpg"/);
  assert.ok(picture.includes(readFileSync("src/app/opengraph-image.alt.txt", "utf8").trim()));
});
