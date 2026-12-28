// Takes the pictures shown when a link is shared, from the cards on /style-board/share.
//   npm run dev, then: node tools/studio/share.mjs [folder to try them in]
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { open, wait } from "./browser.mjs";
const sharp = createRequire(import.meta.url)("sharp");

const app = join(import.meta.dirname, "../../src/app");
const beside = { home: "", menu: "(site)/menu" };
const trial = process.argv[2];

const b = await open("share", 9391, { width: 1200, height: 630, flags: ["--force-color-profile=srgb"] });
await b.goto(`${process.env.SITE ?? "http://localhost:3000"}/style-board/share`);
await wait(1500);
// Pictures in, fonts in, and every pen mark finished drawing itself.
const cards = await b.run(`
  await document.fonts.ready;
  await Promise.all([...document.images].map((image) => image.decode()));
  document.getAnimations().forEach((animation) => animation.finish());
  return [...document.querySelectorAll("[data-card]")].map((card) => ({ id: card.id, y: card.getBoundingClientRect().top + scrollY }));
`);
for (const { id, y } of cards) {
  const { result } = await b.send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: true,
    clip: { x: 0, y, width: 1200, height: 630, scale: 1 },
  });
  const file = trial ? join(trial, `${id}.jpg`) : join(app, beside[id] ?? `(site)/menu/${id}`, "opengraph-image.jpg");
  const { size } = await sharp(Buffer.from(result.data, "base64")).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(id, `${Math.round(size / 1024)} KB`);
}
if (b.errors.length) console.log("ERRORS", b.errors.slice(0, 4));
await b.close();
rmSync(join(import.meta.dirname, "profiles/share"), { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
process.exit(0);
