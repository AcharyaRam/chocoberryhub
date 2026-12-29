// Cuts pictures of the desserts out of the printed menus, with a cream edge
// like a sticker. PLACEHOLDERS until the owner's photographs arrive. Each in its
// first chocolate goes to the home page, the others to the dessert pages. The
// Strawberry Cone is computer-made instead, by cone-stickers.mjs.
//   node tools/studio/menu-pictures.mjs
import { createRequire } from "node:module";
const sharp = createRequire(import.meta.url)("sharp");

const CREAM = [251, 241, 224];
const EDGE = 3; // width of the cream edge, in pixels of the menu
const PAD = 12;

/** Where each one is on its menu: a loose line around it, in menu pixels. */
const pictures = {
  "brownie-bowl": ["brownie-bowl", 2.7, true, "23,590 34,570 60,554 95,546 118,543 150,543 185,549 215,559 236,573 245,592 243,611 233,632 215,653 190,670 165,678 135,681 105,679 85,672 66,659 47,641 33,622 24,606"],
  "brownie-waffle-cone": ["brownie-waffle-cone-and-bowl", 2.6, true, "399,254 408,275 425,283 441,300 453,322 466,336 469,350 462,385 455,420 454,434 434,538 374,538 353,434 355,420 345,390 337,355 334,340 346,330 354,305 372,285 391,278"],
  "brownie-waffle-bowl": ["brownie-waffle-cone-and-bowl", 2.7, true, "556,718 568,690 595,670 622,660 660,657 702,662 730,674 760,686 777,712 777,728 767,750 747,770 717,784 690,788 630,788 600,780 573,760 560,738"],
  "strawberry-bowl": ["strawberry-cone-and-bowl", 2.7, true, "340,686 350,668 368,653 392,638 415,630 445,624 467,626 492,638 514,656 534,668 544,684 540,705 527,731 507,753 480,767 455,769 425,769 400,766 374,752 354,730 344,707"],
  "strawberry-in-glass": ["strawberry-glass-and-plate", 2.7, true, "456,347 480,344 502,346 521,362 545,370 570,388 583,402 581,420 571,480 562,560 552,617 540,626 436,626 426,617 418,560 405,480 392,415 390,402 405,384 430,366 448,360"],
  "strawberry-in-plate": ["strawberry-glass-and-plate", 2.1, false, "476,800 482,793 520,789 560,785 585,777 610,766 640,756 670,748 690,743 716,743 745,754 775,765 800,769 815,763 842,760 849,767 883,823 929,877 926,889 830,901 700,917 575,935 562,933 550,920 510,850"],
  "fruit-dish-platter": ["fruit-dish-platter", 2, false, "1,835 5,800 20,765 45,730 75,708 110,700 135,687 165,676 195,674 225,687 250,695 285,689 310,675 345,671 375,681 400,680 430,689 460,684 490,697 516,712 522,731 550,735 560,750 575,785 592,815 601,850 598,890 580,935 545,980 500,1015 440,1040 380,1054 320,1060 260,1056 200,1045 160,1032 130,1015 115,995 98,972 80,958 62,948 45,925 22,890 6,860"],
};

/**
 * The other chocolates, for the dessert pages. Each comes out the same size as
 * the one above, standing in the same place, so one can pour over the other.
 * `move` follows the outline above to a neighbour of the same shape. White
 * chocolate is traced closely, because it is the colour of the menu itself.
 *
 * Double and Triple are missing for the three brownie desserts: the menu
 * pictures them full of Gems, which it does not describe. Owner to say.
 */
const move = (slug, dx, dy, top = 0) =>
  pictures[slug][3].split(" ").map((point) => {
    const [x, y] = point.split(",").map(Number);
    return `${x + dx},${Math.max(top, y + dy)}`;
  }).join(" ");
const others = {
  "brownie-bowl-milk": ["brownie-bowl", true, move("brownie-bowl", -6, -283)],
  "brownie-bowl-dark": ["brownie-bowl", true, move("brownie-bowl", -4, -141)],
  "brownie-waffle-cone-dark": ["brownie-waffle-cone", true, move("brownie-waffle-cone", 131, 0, 261)],
  "brownie-waffle-cone-white": ["brownie-waffle-cone", true, move("brownie-waffle-cone", 263, 0, 262)],
  "brownie-waffle-bowl-milk": ["brownie-waffle-bowl", true, move("brownie-waffle-bowl", -218, 0)],
  "brownie-waffle-bowl-white": ["brownie-waffle-bowl", false, "785,721 788,713 796,707 797,699 814,695 814,687 825,685 835,683 836,677 845,674 852,669 859,666 869,662 879,661 889,658 896,656 904,659 915,661 927,663 939,669 945,674 951,678 962,677 965,684 981,688 982,695 995,700 996,707 1004,712 1007,722 1004,731 997,745 985,760 971,773 955,782 935,787 895,788 859,787 841,783 823,775 805,760 793,743 787,729"],
  "strawberry-bowl-dark": ["strawberry-bowl", true, move("strawberry-bowl", 204, 0)],
  "strawberry-bowl-white": ["strawberry-bowl", false, "752,686 755,677 761,672 765,665 774,662 779,658 788,656 795,651 805,644 823,642 827,634 839,633 849,632 854,628 863,632 873,636 885,644 897,645 905,651 911,656 921,658 924,663 934,664 937,671 944,677 946,687 945,698 937,714 925,732 911,748 897,758 881,765 865,767 835,767 817,764 801,757 785,746 771,730 761,714 754,698"],
  "strawberry-bowl-double": ["strawberry-bowl", true, "359,887 364,870 377,855 393,841 412,831 435,821 458,816 477,816 502,819 525,825 545,833 563,841 580,851 594,866 600,881 599,900 585,926 565,948 542,962 512,971 482,972 452,971 425,964 398,950 375,926 363,906"],
  "strawberry-bowl-triple": ["strawberry-bowl", true, "617,888 621,873 635,861 645,843 661,833 691,823 725,816 758,813 782,818 805,826 829,836 846,849 850,861 863,873 867,887 862,906 849,930 829,950 805,963 772,971 742,972 712,971 681,961 658,946 635,923 621,903"],
  "strawberry-in-glass-milk": ["strawberry-in-glass", false, "104,402 106,396 112,390 114,384 121,374 136,371 146,365 150,356 161,356 172,358 176,349 186,342 183,330 196,331 210,325 220,332 234,328 231,339 241,341 236,346 240,364 254,366 265,364 269,373 280,379 289,388 296,395 299,402 297,415 292,438 285,480 279,522 271,568 270,598 269,612 262,619 245,625 225,628 190,628 162,624 144,619 138,610 136,590 130,560 122,515 115,470 109,432 105,412"],
  "strawberry-in-glass-white": ["strawberry-in-glass", false, "664,402 669,396 675,392 679,382 689,378 692,371 706,365 718,364 724,362 724,356 717,354 728,349 723,343 736,342 740,332 751,336 755,329 764,333 774,330 772,338 782,338 778,343 786,352 790,365 800,366 808,374 820,378 829,385 831,392 840,396 844,402 842,415 838,438 831,478 824,520 818,562 814,595 812,612 806,619 792,624 770,628 738,628 712,625 698,619 694,610 691,588 685,548 678,505 670,460 666,425"],
  "strawberry-in-plate-double": ["strawberry-in-plate", false, "97,812 102,806 200,794 208,783 222,781 232,784 265,775 283,770 312,768 328,759 344,764 354,774 380,780 422,779 432,786 460,825 490,866 516,902 518,911 512,915 447,926 404,931 347,936 290,942 228,949 174,947 170,941 147,898 121,853"],
};

/** The extras printed on the menus, small. */
const extras = {
  "choco-chips": ["brownie-bowl", 3.4, true, "473,1000 476,992 486,983 496,974 505,973 514,978 524,988 532,995 533,1003 522,1010 508,1012 490,1011 478,1006"],
  gems: ["brownie-bowl", 3.4, true, "650,1002 652,990 660,979 675,975 692,976 703,984 707,997 703,1006 688,1012 668,1012 654,1008"],
};

/** The menu's own background, and the soft light around things standing on it. */
const isGround = (r, g, b) => r > 228 && g > 196 && b > 160 && r - b > 13 && r - b < 80;

/** Which chocolate the first outline of each dessert is around, where it is not the one shown first. */
const outlined = { "brownie-bowl": "white", "brownie-waffle-bowl": "dark", "strawberry-in-glass": "dark", "strawberry-in-plate": "triple" };
/** And which of the others takes its place on the home page. */
const shownFirst = ["brownie-bowl-milk", "brownie-waffle-bowl-milk", "strawberry-in-glass-milk", "strawberry-in-plate-double"];

const jobs = [
  ...Object.entries(pictures).map(([slug, [menu, scale, plain, line]]) => ({
    menu, scale, plain, line,
    file: outlined[slug] ? `product/pictures/${slug}-${outlined[slug]}` : `range/pictures/${slug}`,
  })),
  ...Object.entries(others).map(([name, [slug, plain, line]]) => {
    const [menu, scale] = pictures[slug];
    return { menu, scale, plain, line, like: slug, file: shownFirst.includes(name) ? `range/pictures/${slug}` : `product/pictures/${name}` };
  }),
  ...Object.entries(extras).map(([name, [menu, scale, plain, line]]) => ({ menu, scale, plain, line, file: `product/pictures/${name}` })),
];
const only = process.argv[2];

for (const { menu, scale: asked, plain, line, like, file } of jobs) {
  if (only && !file.includes(only)) continue;
  const points = line.split(" ").map((point) => point.split(",").map(Number));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const left = Math.max(0, Math.min(...xs) - 1);
  const top = Math.min(...ys) - 1;
  const width = Math.max(...xs) + 2 - left;
  const height = Math.max(...ys) + 2 - top;
  // The size it has to match, and how much to enlarge it to get there.
  const template = outlined[like] ? `product/pictures/${like}-${outlined[like]}` : `range/pictures/${like}`;
  const target = like && (await sharp(`src/components/${template}.webp`).metadata());
  const scale = target ? Math.min(target.width / (width + PAD * 2), target.height / (height + PAD * 2)) : asked;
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
  let cut = sharp(out, { raw: { width: w, height: h, channels: 4 } });
  if (target) {
    const left = Math.max(0, Math.floor((target.width - w) / 2));
    const clear = { r: CREAM[0], g: CREAM[1], b: CREAM[2], alpha: 0 };
    // They all stand on the same line.
    cut = cut.extend({ top: Math.max(0, target.height - h), bottom: 0, left, right: Math.max(0, target.width - w - left), background: clear });
  }
  const { size } = await cut.webp({ quality: 80, alphaQuality: 90 }).toFile(`src/components/${file}.webp`);
  console.log(file, `${target?.width ?? w}x${target?.height ?? h}`, `${Math.round(size / 1024)} KB`);
}
