import assert from "node:assert/strict";
import { test } from "node:test";
import { WEAK_TEST } from "../src/lib/weak.ts";

const weak = (navigator: object) =>
  new Function("navigator", `return ${WEAK_TEST}`)(navigator) as boolean;

test("ordinary visitors get the 3D", () => {
  assert.equal(weak({}), false, "Safari and Firefox say nothing");
  // What Chrome reports for a brand new visitor on a fast connection.
  assert.equal(weak({ connection: { effectiveType: "4g", downlink: 1.4, rtt: 100, saveData: false }, deviceMemory: 16 }), false);
  // What it reported on the owner's own fast computer.
  assert.equal(weak({ connection: { effectiveType: "3g", downlink: 1.4, rtt: 300, saveData: false }, deviceMemory: 16 }), false);
  assert.equal(weak({ connection: { effectiveType: "4g" }, deviceMemory: 4 }), false);
});

test("weak phones get the drawings", () => {
  assert.equal(weak({ connection: { effectiveType: "3g", downlink: 0.5 } }), true);
  assert.equal(weak({ connection: { effectiveType: "slow-2g" } }), true);
  assert.equal(weak({ connection: { effectiveType: "4g", saveData: true } }), true);
  assert.equal(weak({ deviceMemory: 2 }), true);
});
