import {
  menu,
  nameOf,
  totalOf,
  type Chocolate,
  type ProductLine,
  type SizeId,
  type Variant,
} from "../data/menu.ts";

/** What goes in the cart. Prices are never stored, always read from the menu. */
export type Choice = {
  slug: string;
  chocolate: Chocolate;
  /** Only for desserts that come in sizes. */
  size?: SizeId;
  extras: string[];
};

export type CartItem = Choice & { quantity: number };

/** More than this of one thing is a party order. */
export const MOST = 20;

/** The same dessert made the same way has the same key. */
export const keyOf = ({ slug, chocolate, size, extras }: Choice) =>
  [slug, chocolate, size ?? "", ...extras].join("|");

type Known = { line: ProductLine; variant: Variant };

function lookUp({ slug, chocolate }: Pick<Choice, "slug" | "chocolate">): Known | null {
  const line = menu.find((item) => item.slug === slug);
  const variant = line?.variants.find((item) => item.chocolate === chocolate);
  return line && variant ? { line, variant } : null;
}

/** Everything a row in the cart shows. */
export function detailsOf(item: CartItem) {
  const known = lookUp(item);
  if (!known) throw new Error(`Not on the menu: ${keyOf(item)}`);
  const { line, variant } = known;
  const extras = line.extras.filter(({ name }) => item.extras.includes(name));
  const each = totalOf(variant, item.size ?? "regular", extras);
  return {
    name: line.name,
    chocolate: nameOf(variant),
    size: line.sizes?.find(({ id }) => id === item.size)?.label,
    extras: extras.map(({ name }) => name),
    each,
    total: each * item.quantity,
  };
}

export const totalOfCart = (items: readonly CartItem[]) =>
  items.reduce((sum, item) => sum + detailsOf(item).total, 0);

export const countOf = (items: readonly CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export function add(items: readonly CartItem[], choice: Choice): CartItem[] {
  return clean([...items, { ...choice, quantity: 1 }]);
}

export function setQuantity(items: readonly CartItem[], key: string, quantity: number): CartItem[] {
  return items.flatMap((item) => {
    if (keyOf(item) !== key) return [item];
    return quantity < 1 ? [] : [{ ...item, quantity: Math.min(MOST, quantity) }];
  });
}

/**
 * A cart saved last week may name something no longer on the menu, and anyone
 * can edit what their browser stores. Keeps only what can really be ordered.
 */
export function clean(saved: unknown): CartItem[] {
  if (!Array.isArray(saved)) return [];
  const kept = new Map<string, CartItem>();
  for (const raw of saved) {
    if (typeof raw !== "object" || raw === null) continue;
    const known = lookUp(raw as Choice);
    if (!known) continue;
    const { line, variant } = known;
    const { size, extras, quantity } = raw as Partial<CartItem>;
    const names: unknown[] = Array.isArray(extras) ? extras : [];
    const item: CartItem = {
      slug: line.slug,
      chocolate: variant.chocolate,
      ...(line.sizes && { size: size === "large" ? "large" : "regular" }),
      extras: line.extras.map(({ name }) => name).filter((name) => names.includes(name)),
      quantity: Number.isInteger(quantity) ? Math.min(MOST, Math.max(1, quantity as number)) : 1,
    };
    const key = keyOf(item);
    const same = kept.get(key);
    if (same) same.quantity = Math.min(MOST, same.quantity + item.quantity);
    else kept.set(key, item);
  }
  return [...kept.values()];
}

/** "a", "a and b", "a, b and c". */
export const inWords = (names: readonly string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** One line, however it was typed, and not endlessly long. */
const tidy = (text: string, most: number) => text.replace(/\s+/g, " ").trim().slice(0, most);

const lines = (...parts: (string | false)[]) =>
  parts.filter((part) => part !== false).join("\n");

export function orderMessage(items: readonly CartItem[], who: { name: string; note: string }) {
  const note = tidy(who.note, 300);
  return lines(
    "Hello ChocoBerry Hub, I'd like to order:",
    "",
    ...items.map((item) => {
      const { name, chocolate, size, extras, total } = detailsOf(item);
      const what = [name, chocolate, size].filter(Boolean).join(", ");
      const extra = extras.length > 0 ? `, with ${inWords(extras)}` : "";
      return `${item.quantity} x ${what}${extra}: ₹${total}`;
    }),
    "",
    `Total: ₹${totalOfCart(items)}`,
    "Pickup from the stall",
    `Name: ${tidy(who.name, 60)}`,
    note !== "" && `Note: ${note}`,
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2027-01-02" as "Saturday, 2 January 2027". */
export function longDate(date: string) {
  const day = new Date(`${date}T00:00:00Z`);
  return `${DAYS[day.getUTCDay()]}, ${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]} ${day.getUTCFullYear()}`;
}

/** Today in Vadodara, as a date field wants it. `minute` as in `nightAt`. */
export const todayAt = (minute: number) =>
  new Date((minute + 330) * 60000).toISOString().slice(0, 10);

export type Party = { date: string; people: string; name: string; note: string };

/** What still needs fixing, in the order the form asks. Empty when ready. */
export function partyProblems({ date, people, name }: Party, today: string) {
  const problems: Partial<Record<keyof Party, string>> = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) problems.date = "Please choose a date.";
  else if (date < today) problems.date = "That date has passed. Please choose another.";
  if (!/^\d{1,4}$/.test(people.trim()) || Number(people) < 1) {
    problems.people = "Please write a number, such as 30.";
  }
  if (!name.trim()) problems.name = "Please add your name.";
  return problems;
}

export function partyMessage({ date, people, name, note }: Party) {
  const more = tidy(note, 300);
  return lines(
    "Hello ChocoBerry Hub, I'd like to ask about a party order.",
    "",
    `Date: ${longDate(date)}`,
    `People: ${Number(people)}`,
    `Name: ${tidy(name, 60)}`,
    more !== "" && `Note: ${more}`,
  );
}
