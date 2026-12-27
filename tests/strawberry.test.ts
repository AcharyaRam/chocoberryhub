import assert from "node:assert/strict";
import { test } from "node:test";
import type { BufferGeometry } from "three";
import {
  buildCoat,
  buildLeaves,
  buildSeeds,
  buildSkin,
  buildStem,
} from "../src/components/three/shape.ts";

const detail = { around: 90, down: 70 };

function size(geometry: BufferGeometry) {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  assert.ok(box);
  return box;
}

test("every part of the strawberry is a complete shape", () => {
  const parts = {
    skin: buildSkin(detail),
    coat: buildCoat(detail),
    seed: buildSeeds().geometry,
    leaves: buildLeaves(),
    stem: buildStem().geometry,
  };
  for (const [name, geometry] of Object.entries(parts)) {
    for (const key of ["position", "normal"]) {
      const values = geometry.getAttribute(key).array;
      assert.ok(values.length > 0 && values.every(Number.isFinite), `${name} ${key}`);
    }
  }
});

test("the skin faces outward, so light falls on the right side", () => {
  const skin = buildSkin(detail);
  const position = skin.getAttribute("position");
  const normal = skin.getAttribute("normal");
  let outward = 0;
  let checked = 0;
  for (let i = 0; i < position.count; i++) {
    // Above this is the hollow the leaves grow from, which slopes inward.
    if (position.getY(i) > 0.5) continue;
    checked++;
    const side = position.getX(i) * normal.getX(i) + position.getZ(i) * normal.getZ(i);
    if (side >= 0) outward++;
  }
  assert.ok(outward / checked > 0.95);
});

test("the leaves sit on top and the stem rises above them", () => {
  const skin = size(buildSkin(detail));
  const leaves = size(buildLeaves());
  const stem = size(buildStem().geometry);
  assert.ok(leaves.min.y > 0, "leaves stay on the upper half");
  assert.ok(stem.max.y > skin.max.y + 0.4);
});
