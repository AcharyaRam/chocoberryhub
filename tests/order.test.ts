import assert from "node:assert/strict";
import { test } from "node:test";
import { menu } from "../src/data/menu.ts";
import { orders, whatsappUrl } from "../src/data/stall.ts";
import {
  add, clean, countOf, detailsOf, keyOf, longDate, MOST, orderMessage, partyMessage, partyProblems,
  setQuantity, todayAt, totalOfCart, type CartItem,
} from "../src/lib/order.ts";

const bowl: CartItem = { slug: "brownie-bowl", chocolate: "triple", size: "large", extras: ["Gems"], quantity: 2 };
const cone: CartItem = { slug: "strawberry-cone", chocolate: "white", extras: [], quantity: 1 };

test("the order message reads exactly as approved", () => {
  assert.equal(
    orderMessage([bowl, cone], { name: " Asha ", note: "" }),
    [
      "Hello ChocoBerry Hub, I'd like to order:",
      "",
      "2 x Brownie Bowl, Triple Chocolate, Large, with Gems: ₹680",
      "1 x Strawberry Cone, White Chocolate: ₹100",
      "",
      "Total: ₹780",
      "Pickup from the stall",
      "Name: Asha",
    ].join("\n"),
  );
});

test("a note is added on one line", () => {
  const message = orderMessage([cone], { name: "Asha", note: "Around 11 PM\n\nplease & thank you" });
  assert.ok(message.endsWith("Name: Asha\nNote: Around 11 PM please & thank you"));
});

test("orders open a chat with Krupa and survive the trip", () => {
  assert.equal(orders.phone, "7567982057");
  const message = orderMessage([bowl], { name: "Asha & Ravi #1", note: "50% less sauce + napkins?" });
  const url = new URL(whatsappUrl(message));
  assert.equal(url.origin + url.pathname, "https://wa.me/917567982057");
  assert.equal(url.searchParams.get("text"), message);
});

test("every dessert, size and set of extras totals correctly", () => {
  let checked = 0;
  for (const line of menu) {
    for (const variant of line.variants) {
      for (const size of line.sizes?.map(({ id }) => id) ?? [undefined]) {
        for (let mask = 0; mask < 1 << line.extras.length; mask++) {
          const picked = line.extras.filter((_, i) => mask & (1 << i));
          const base = typeof variant.price === "number" ? variant.price : variant.price[size!];
          let each = base;
          for (const extra of picked) each += extra.price;
          const item = { slug: line.slug, chocolate: variant.chocolate, size, extras: picked.map(({ name }) => name), quantity: 3 };
          assert.equal(detailsOf(item).total, each * 3, keyOf(item));
          checked++;
        }
      }
    }
  }
  assert.equal(checked, 10 * 8 + 5 * 2 + 5 * 2 + 5 * 4 + 5 * 4 + 3 + 2 + 5);
});

test("the same thing twice becomes two of it, in any order of extras", () => {
  const extras = ["Gems", "Choco chips"];
  let items = add([], { slug: "brownie-bowl", chocolate: "milk", size: "regular", extras });
  items = add(items, { slug: "brownie-bowl", chocolate: "milk", size: "regular", extras: [...extras].reverse() });
  items = add(items, { slug: "brownie-bowl", chocolate: "milk", size: "large", extras });
  assert.deepEqual(items.map(({ quantity }) => quantity), [2, 1]);
  assert.equal(countOf(items), 3);
  assert.equal(totalOfCart(items), 200 * 2 + 300);
});

test("quantities stop at the limit, and zero removes", () => {
  assert.equal(setQuantity([cone], keyOf(cone), 99)[0].quantity, MOST);
  assert.deepEqual(setQuantity([cone, bowl], keyOf(cone), 0), [bowl]);
  assert.equal(add([{ ...cone, quantity: MOST }], cone)[0].quantity, MOST);
});

test("a damaged or outdated cart is cleaned, never trusted", () => {
  for (const bad of [null, 5, "x", {}, [null], [{ slug: "pizza", chocolate: "milk" }], [{ slug: "strawberry-in-glass", chocolate: "triple" }]]) {
    assert.deepEqual(clean(bad), []);
  }
  assert.deepEqual(
    clean([{ slug: "strawberry-in-glass", chocolate: "dark", size: "large", extras: ["Gold"], quantity: -4, price: 1 }]),
    [{ slug: "strawberry-in-glass", chocolate: "dark", extras: [], quantity: 1 }],
  );
});

test("the party message", () => {
  assert.equal(
    partyMessage({ date: "2027-01-02", people: "030", name: "Asha", note: "" }),
    "Hello ChocoBerry Hub, I'd like to ask about a party order.\n\nDate: Saturday, 2 January 2027\nPeople: 30\nName: Asha",
  );
  assert.equal(longDate("2026-12-31"), "Thursday, 31 December 2026");
});

test("the party form asks for what is missing", () => {
  const today = "2026-12-27";
  const good = { date: today, people: " 30 ", name: "Asha", note: "" };
  assert.deepEqual(partyProblems(good, today), {});
  assert.deepEqual(Object.keys(partyProblems({ date: "", people: "", name: " ", note: "" }, today)), ["date", "people", "name"]);
  assert.ok(partyProblems({ ...good, date: "2026-12-26" }, today).date);
  for (const people of ["0", "-3", "2.5", "many", "1e3"]) {
    assert.ok(partyProblems({ ...good, people }, today).people, people);
  }
});

test("today is today in Vadodara", () => {
  assert.equal(todayAt(Date.parse("2026-12-27T23:59:00+05:30") / 60000), "2026-12-27");
  assert.equal(todayAt(Date.parse("2026-12-28T00:00:00+05:30") / 60000), "2026-12-28");
});
