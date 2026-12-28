// The computer-made Strawberry Cone in all five chocolates, each with the same
// cream edge as the pictures cut from the menus. PLACEHOLDERS, like them.
//   node tools/studio/cone-stickers.mjs
import { createRequire } from "node:module";
const sharp = createRequire(import.meta.url)("sharp");

const from = "src/components/look-test/pictures";
const PAD = 26; // room for the edge, in pixels of the full-size cone
const EDGE = 13;

for (const chocolate of ["milk", "dark", "white", "double", "triple"]) {
  const { data, info } = await sharp(`${from}/cone.webp`)
    .composite([{ input: `${from}/top-${chocolate}.webp`, left: 0, top: 0 }])
    .png().toBuffer({ resolveWithObject: true });
  const cone = await sharp(data).extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const size = { width: info.width + PAD * 2, height: info.height + PAD * 2, channels: 1 };
  const alpha = await sharp(cone).extractChannel(3).raw().toBuffer();
  const spread = await sharp(alpha, { raw: size }).blur(EDGE * 0.62).linear(24, -0.5 * 255).extractChannel(0).raw().toBuffer();
  const edge = await sharp(spread, { raw: size }).blur(5).linear(4, -1.6 * 255).extractChannel(0).raw().toBuffer();
  const cream = await sharp({ create: { ...size, channels: 3, background: "#fbf1e0" } }).joinChannel(edge, { raw: size }).png().toBuffer();
  const whole = await sharp(cream).composite([{ input: cone }]).png().toBuffer();
  const { size: bytes } = await sharp(whole).resize(560).webp({ quality: 80, alphaQuality: 90 }).toFile(`src/components/product/pictures/strawberry-cone-${chocolate}.webp`);
  console.log(chocolate, `${Math.round(bytes / 1024)} KB`);
}
