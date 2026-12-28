// Cuts one picture of each dessert out of the printed menus, with a cream edge
// like a sticker. PLACEHOLDERS until the owner's photographs arrive.
//   node tools/studio/menu-pictures.mjs
import { createRequire } from "node:module";
const sharp = createRequire(import.meta.url)("sharp");

const CREAM = [251, 241, 224];
const EDGE = 3; // width of the cream edge, in pixels of the menu
const PAD = 12;

/** Where each one is on its menu: a loose line around it, in menu pixels. */
const pictures = {
  "brownie-bowl": ["brownie-bowl", 2.7, true, "23,590 34,570 60,554 95,545 118,541 150,541 185,548 215,559 236,573 245,592 243,611 233,632 215,653 190,670 165,678 135,681 105,679 85,672 66,659 47,641 33,622 24,606"],
  "brownie-waffle-cone": ["brownie-waffle-cone-and-bowl", 2.6, true, "399,254 408,275 425,283 441,300 453,322 466,336 469,350 462,385 455,420 454,434 434,538 374,538 353,434 355,420 345,390 337,355 334,340 346,330 354,305 372,285 391,278"],
  "brownie-waffle-bowl": ["brownie-waffle-cone-and-bowl", 2.7, true, "556,718 568,690 595,670 622,660 660,657 702,662 730,674 760,686 777,712 777,728 767,750 747,770 717,784 690,788 630,788 600,780 573,760 560,738"],
  "strawberry-cone": ["strawberry-cone-and-bowl", 2.6, false, "654,264 664,275 682,300 702,320 718,337 723,350 715,395 709,435 708,446 691,550 639,550 615,446 614,436 605,395 597,355 600,335 610,318 630,292 644,275"],
  "strawberry-bowl": ["strawberry-cone-and-bowl", 2.7, true, "340,686 350,668 368,653 392,638 415,630 445,624 467,626 492,638 514,656 534,668 544,684 540,705 527,731 507,753 480,767 455,769 425,769 400,766 374,752 354,730 344,707"],
  "strawberry-in-glass": ["strawberry-glass-and-plate", 2.7, true, "456,347 480,344 502,346 521,362 545,370 570,388 583,402 581,420 571,480 562,560 552,617 540,626 436,626 426,617 418,560 405,480 392,415 390,402 405,384 430,366 448,360"],
  "strawberry-in-plate": ["strawberry-glass-and-plate", 2.1, false, "476,800 482,793 520,789 560,785 585,777 610,766 640,756 670,748 690,743 716,743 745,754 775,765 800,769 815,763 842,760 849,767 883,823 929,877 926,889 830,901 700,917 575,935 562,933 550,920 510,850"],
  "fruit-dish-platter": ["fruit-dish-platter", 2, false, "1,835 5,800 20,765 45,730 75,708 110,700 135,687 165,676 195,674 225,687 250,695 285,689 310,675 345,671 375,681 400,680 430,689 460,684 490,697 516,712 522,731 550,735 560,750 575,785 592,815 601,850 598,890 580,935 545,980 500,1015 440,1040 380,1054 320,1060 260,1056 200,1045 160,1032 130,1015 115,995 98,972 80,958 62,948 45,925 22,890 6,860"],
};

/** The menu's own background, and the soft light around things standing on it. */
const isGround = (r, g, b) => r > 228 && g > 196 && b > 160 && r - b > 13 && r - b < 80;

for (const [slug, [menu, scale, plain, line]] of Object.entries(pictures)) {
  const points = line.split(" ").map((point) => point.split(",").map(Number));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = Math.max(0, Math.min(...xs) - 1);
  const top = Math.min(...ys) - 1;
  const width = Math.max(...xs) + 2 - left;
  const height = Math.max(...ys) + 2 - top;
  const art = await sharp(`docs/menus/${menu}.jpg`).extract({ left, top, width, height }).removeAlpha().raw().toBuffer();
  const path = points.map(([x, y]) => `${x - left},${y - top}`).join(" ");
  const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%"/><polygon points="${path}" fill="#fff"/></svg>`))
    .extractChannel(0).raw().toBuffer();

  // Eat in from the line for as long as it is only background.
  if (plain) {
    const queue = [];
    const visit = (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const i = y * width + x;
      if (mask[i] === 1) return;
      if (mask[i] > 0 && !isGround(art[i * 3], art[i * 3 + 1], art[i * 3 + 2])) return;
      mask[i] = 1;
      queue.push(x, y);
    };
    for (let x = 0; x < width; x++) {
      visit(x, 0);
      visit(x, height - 1);
    }
    for (let y = 0; y < height; y++) {
      visit(0, y);
      visit(width - 1, y);
    }
    while (queue.length) {
      const y = queue.pop();
      const x = queue.pop();
      visit(x + 1, y);
      visit(x - 1, y);
      visit(x, y + 1);
      visit(x, y - 1);
    }
  }
  // Crumbs left standing apart from the dessert go too.
  let largest = [];
  const seen = new Uint8Array(mask.length);
  for (let start = 0; start < mask.length; start++) {
    if (seen[start] || mask[start] < 128) continue;
    const piece = [start];
    seen[start] = 1;
    for (const i of piece) {
      for (const next of [i - 1, i + 1, i - width, i + width]) {
        if (next < 0 || next >= mask.length || seen[next] || mask[next] < 128) continue;
        seen[next] = 1;
        piece.push(next);
      }
    }
    if (piece.length > largest.length) largest = piece;
  }
  mask.fill(0);
  for (const i of largest) mask[i] = 255;

  const w = Math.round((width + PAD * 2) * scale);
  const h = Math.round((height + PAD * 2) * scale);
  const raw = { raw: { width, height, channels: 1 } };
  const wide = { top: PAD, bottom: PAD, left: PAD, right: PAD };
  const grown = async (sigma, from, to) => {
    const padded = await sharp(mask.map((v) => (v > 1 ? v : 0)), raw).extend({ ...wide, background: "#000" }).extractChannel(0).raw().toBuffer();
    return sharp(padded, { raw: { width: width + PAD * 2, height: height + PAD * 2, channels: 1 } })
      .resize(w, h, { kernel: "cubic" }).blur(sigma * scale)
      .linear(255 / ((to - from) * 255), (-from * 255) / (to - from)).extractChannel(0).raw().toBuffer();
  };
  const inside = await grown(0.5, 0.35, 0.75);
  // Spread out, then rounded off, so the edge runs smoothly like a cut sticker.
  const spread = await grown(EDGE * 0.8, 0.02, 0.05);
  const sticker = await sharp(spread, { raw: { width: w, height: h, channels: 1 } })
    .blur(3 * scale).linear(5, -2.3 * 255).extractChannel(0).raw().toBuffer();
  const full = { width: width + PAD * 2, height: height + PAD * 2, channels: 3 };
  // Padded on its own first: in one go, sharp would resize before padding.
  const padded = await sharp(art, { raw: { width, height, channels: 3 } })
    .extend({ ...wide, background: { r: CREAM[0], g: CREAM[1], b: CREAM[2] } }).raw().toBuffer();
  const colour = await sharp(padded, { raw: full })
    .resize(w, h, { kernel: "lanczos3" }).sharpen({ sigma: 1.1, m1: 0.4, m2: 1.4 }).raw().toBuffer();
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const a = inside[i] / 255;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = colour[i * 3 + c] * a + CREAM[c] * (1 - a);
    out[i * 4 + 3] = sticker[i];
  }
  const { size } = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 80, alphaQuality: 90 }).toFile(`src/components/range/pictures/${slug}.webp`);
  console.log(slug, `${w}x${h}`, `${Math.round(size / 1024)} KB`);
}
