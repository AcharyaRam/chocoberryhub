import { menu, startingPrice } from "../../data/menu.ts";
import { stall } from "../../data/stall.ts";

/**
 * The four facts around the strawberry, counted from the menu and the stall
 * details so they can never disagree with them. A test checks each one against
 * the printed menus.
 */
export const facts = {
  desserts: menu.length,
  chocolates: new Set(menu.flatMap((line) => line.variants.map((variant) => variant.chocolate))).size,
  from: Math.min(...menu.map((line) => startingPrice(line).from)),
  hours: stall.hours.replace(/^Open /, ""),
};
