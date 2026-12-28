import { buildCoat, buildLeaves, buildSeeds, buildSkin, buildStem } from "./shape";

/** Grows the strawberry away from the page, so scrolling never waits for it. */
self.onmessage = ({ data: small }: MessageEvent<boolean>) => {
  const shapes = [
    small ? buildSkin(300, 220) : buildSkin(460, 340),
    buildSeeds(small ? 8 : 12, small ? 6 : 8),
    buildLeaves(),
    buildStem(),
    small ? buildCoat(220, 170) : buildCoat(320, 240),
  ];
  const buffers = shapes.flatMap((shape) => Object.values(shape).map((list) => list.buffer as ArrayBuffer));
  self.postMessage(shapes, { transfer: buffers });
};
