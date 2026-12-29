import {
  menu,
  nameOf,
  totalOf,
  type Chocolate,
  type ProductLine,
  type SizeId,
  type Variant,
} from "../data/menu.ts";
import {
  describeStoreVariant,
  priceOfStoreVariant,
  variantDisplayName,
  type ChocolateOption,
  type StoreProduct,
  type StoreVariant,
} from "./store-types.ts";

/** What goes in the cart. Prices are never stored, always read from the menu. */
export type Choice = {
  slug: string;
  chocolate: string;
  /** Only for desserts that come in sizes. */
  size?: string;
  extras: string[];
};

export type CartItem = Choice & { quantity: number };

export type OrderCatalog = {
  products: readonly StoreProduct[];
  chocolates: readonly ChocolateOption[];
  storeName?: string;
};

/** More than this of one thing is a party order. */
export const MOST = 20;

/** The same dessert made the same way has the same key. */
export const keyOf = ({ slug, chocolate, size, extras }: Choice) =>
  [slug, chocolate, size ?? "", ...extras].join("|");

type StaticKnown = { kind: "static"; line: ProductLine; variant: Variant };
type DynamicKnown = { kind: "dynamic"; product: StoreProduct; variant: StoreVariant };

function lookUp(
  { slug, chocolate }: Pick<Choice, "slug" | "chocolate">,
  catalog?: OrderCatalog,
): StaticKnown | DynamicKnown | null {
  if (catalog) {
    const product = catalog.products.find((item) => item.slug === slug && item.isAvailable);
    const variant = product?.variants.find((item) => item.isEnabled && item.optionKey === chocolate);
    return product && variant ? { kind: "dynamic", product, variant } : null;
  }
  const line = menu.find((item) => item.slug === slug);
  const variant = line?.variants.find((item) => item.chocolate === chocolate);
  return line && variant ? { kind: "static", line, variant } : null;
}

/** Everything a row in the cart shows. */
export function detailsOf(item: CartItem, catalog?: OrderCatalog) {
  const known = lookUp(item, catalog);
  if (!known) throw new Error(`Not on the menu: ${keyOf(item)}`);

  if (known.kind === "dynamic") {
    const { product, variant } = known;
    const extras = product.extras.filter(({ name }) => item.extras.includes(name));
    const base = priceOfStoreVariant(variant, item.size, product.sizes);
    const each = base + extras.reduce((sum, extra) => sum + extra.price, 0);
    return {
      name: product.name,
      chocolate: variantDisplayName(variant, catalog?.chocolates ?? []),
      size: product.sizes.find(({ id }) => id === item.size)?.label,
      extras: extras.map(({ name }) => name),
      each,
      total: each * item.quantity,
      description: describeStoreVariant(product, variant, catalog?.chocolates ?? []),
    };
  }

  const { line, variant } = known;
  const extras = line.extras.filter(({ name }) => item.extras.includes(name));
  const each = totalOf(variant, (item.size as SizeId) ?? "regular", extras);
  return {
    name: line.name,
    chocolate: nameOf(variant),
    size: line.sizes?.find(({ id }) => id === item.size)?.label,
    extras: extras.map(({ name }) => name),
    each,
    total: each * item.quantity,
    description: "",
  };
}

export const totalOfCart = (items: readonly CartItem[], catalog?: OrderCatalog) =>
  items.reduce((sum, item) => sum + detailsOf(item, catalog).total, 0);

export const countOf = (items: readonly CartItem[]) =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export function add(items: readonly CartItem[], choice: Choice, catalog?: OrderCatalog): CartItem[] {
  return clean([...items, { ...choice, quantity: 1 }], catalog);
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
export function clean(saved: unknown, catalog?: OrderCatalog): CartItem[] {
  if (!Array.isArray(saved)) return [];
  const kept = new Map<string, CartItem>();
  for (const raw of saved) {
    if (typeof raw !== "object" || raw === null) continue;
    const known = lookUp(raw as Choice, catalog);
    if (!known) continue;

    const { size, extras, quantity } = raw as Partial<CartItem>;
    const names: unknown[] = Array.isArray(extras) ? extras : [];

    let item: CartItem;
    if (known.kind === "dynamic") {
      const { product, variant } = known;
      const validSize =
        product.sizes.length > 0
          ? product.sizes.find((s) => s.id === size)?.id ?? product.sizes[0].id
          : undefined;
      item = {
        slug: product.slug,
        chocolate: variant.optionKey,
        ...(validSize && { size: validSize }),
        extras: product.extras.map(({ name }) => name).filter((name) => names.includes(name)),
        quantity: Number.isInteger(quantity) ? Math.min(MOST, Math.max(1, quantity as number)) : 1,
      };
    } else {
      const { line, variant } = known;
      item = {
        slug: line.slug,
        chocolate: variant.chocolate as Chocolate,
        ...(line.sizes && { size: size === "large" ? "large" : "regular" }),
        extras: line.extras.map(({ name }) => name).filter((name) => names.includes(name)),
        quantity: Number.isInteger(quantity) ? Math.min(MOST, Math.max(1, quantity as number)) : 1,
      };
    }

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

/** Nobody is asked their name: WhatsApp shows Krupa who is writing, and anything else can be added there. */
export function orderMessage(items: readonly CartItem[], catalog?: OrderCatalog) {
  const brand = catalog?.storeName?.trim() || "ChocoBerry Hub";
  return [
    `Hello ${brand}, I'd like to order:`,
    "",
    ...items.map((item) => {
      const { name, chocolate, size, extras, total } = detailsOf(item, catalog);
      const what = [name, chocolate, size].filter(Boolean).join(", ");
      const extra = extras.length > 0 ? `, with ${inWords(extras)}` : "";
      return `${item.quantity} x ${what}${extra}: ₹${total}`;
    }),
    "",
    `Total: ₹${totalOfCart(items, catalog)}`,
    "Pickup from the stall",
  ].join("\n");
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

export type Party = { date: string; people: string };

/** What still needs fixing, in the order the form asks. Empty when ready. */
export function partyProblems({ date, people }: Party, today: string) {
  const problems: Partial<Record<keyof Party, string>> = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) problems.date = "Please choose a date.";
  else if (date < today) problems.date = "That date has passed. Please choose another.";
  if (!/^\d{1,4}$/.test(people.trim()) || Number(people) < 1) {
    problems.people = "Please write a number, such as 30.";
  }
  return problems;
}

export function partyMessage({ date, people }: Party, storeName = "ChocoBerry Hub") {
  return [
    `Hello ${storeName}, I'd like to ask about a party order.`,
    "",
    `Date: ${longDate(date)}`,
    `People: ${Number(people)}`,
  ].join("\n");
}
