import assert from "node:assert/strict";
import { test } from "node:test";
import { callUrl, spokenPhone, stall } from "../src/data/stall.ts";
import { duration, nightAt } from "../src/lib/night.ts";

/** Whole minutes since 1970 for a time in Vadodara. */
const india = (time: string, day = "2026-12-27") => Date.parse(`${day}T${time}:00+05:30`) / 60000;

test("the sign opens at 10 PM and closes at 3 AM", () => {
  assert.deepEqual(nightAt(india("21:59")), { open: false, wait: 1 });
  assert.deepEqual(nightAt(india("22:00")), { open: true, elapsed: 0, left: 300 });
  assert.deepEqual(nightAt(india("23:59")), { open: true, elapsed: 119, left: 181 });
  assert.deepEqual(nightAt(india("00:00")), { open: true, elapsed: 120, left: 180 });
  assert.deepEqual(nightAt(india("02:59")), { open: true, elapsed: 299, left: 1 });
  assert.deepEqual(nightAt(india("03:00")), { open: false, wait: 1140 });
  assert.deepEqual(nightAt(india("12:00")), { open: false, wait: 600 });
});

test("the sign is the same every day of the week", () => {
  for (let day = 21; day <= 27; day++) {
    assert.equal(nightAt(india("23:00", `2026-12-${day}`)).open, true);
    assert.equal(nightAt(india("20:00", `2026-12-${day}`)).open, false);
  }
});

test("waiting times read naturally", () => {
  assert.equal(duration(1), "1 min");
  assert.equal(duration(60), "1 h");
  assert.equal(duration(134), "2 h 14 min");
});

test("contact details match the printed menus and the owner's answers", () => {
  assert.equal(stall.address, "Trident Complex, Racecourse, Vadodara");
  assert.equal(stall.instagram, "chocoberry_hub");
  assert.deepEqual(stall.makers, [
    { name: "Krupa Desai", phone: "7567982057" },
    { name: "Divyesh Thakkar", phone: "6354109267" },
  ]);
  assert.equal(callUrl("7567982057"), "tel:+917567982057");
  assert.equal(spokenPhone("7567982057"), "75679 82057");
});
