import assert from "node:assert/strict";
import { test } from "node:test";
import { LIGHT_TEST } from "../src/lib/weak.ts";

const light = (navigator: object) => new Function("navigator", `return ${LIGHT_TEST}`)(navigator) as string;

test("ordinary visitors get the 3D", () => {
  assert.equal(light({}), "", "Safari and Firefox say nothing");
  // What Chrome reports for a brand new visitor on a fast connection.
  assert.equal(light({ connection: { effectiveType: "4g", downlink: 1.4, rtt: 100, saveData: false }, deviceMemory: 16 }), "");
  // What it reported on the owner's own fast computer.
  assert.equal(light({ connection: { effectiveType: "3g", downlink: 1.4, rtt: 300, saveData: false }, deviceMemory: 16 }), "");
  assert.equal(light({ connection: { effectiveType: "4g" }, deviceMemory: 4 }), "");
});

test("a slow guess never takes the strawberry away for good", () => {
  // Also from the owner's computer, wrongly: they lost the 3D to it.
  assert.equal(light({ connection: { effectiveType: "3g", downlink: 0.35, saveData: false }, deviceMemory: 16 }), "for-now");
  assert.equal(light({ connection: { effectiveType: "3g", downlink: 0.5 } }), "for-now");
});

test("weak phones get the pictures", () => {
  assert.equal(light({ connection: { effectiveType: "slow-2g" } }), "true");
  assert.equal(light({ connection: { effectiveType: "4g", saveData: true } }), "true");
  assert.equal(light({ deviceMemory: 2 }), "true");
});
