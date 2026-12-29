"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { add, clean, setQuantity, type CartItem, type Choice, type OrderCatalog } from "./order";

/** The order being put together. Visitors know it as "Your order". It lives in this browser only: nothing is sent anywhere. */
const KEY = "chocoberry-cart";
const EMPTY: readonly CartItem[] = [];

let items: readonly CartItem[] | null = null;
let activeCatalog: OrderCatalog | undefined;
const listeners = new Set<() => void>();
const welcomers = new Set<() => void>();

function readRaw(): unknown {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function read(catalog?: OrderCatalog): readonly CartItem[] {
  const parsed = readRaw();
  if (catalog) return clean(parsed, catalog);
  if (!Array.isArray(parsed)) return EMPTY;
  return parsed.filter(
    (entry): entry is CartItem =>
      typeof entry === "object" &&
      entry !== null &&
      typeof (entry as CartItem).slug === "string" &&
      typeof (entry as CartItem).chocolate === "string",
  );
}

function write(next: readonly CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing can refuse storage. The cart then lasts until a refresh.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  const elsewhere = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    items = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", elsewhere);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", elsewhere);
  };
}

const current = () => {
  if (items === null) items = read(activeCatalog);
  return items;
};

export const useCart = (catalog?: OrderCatalog) => {
  useEffect(() => {
    if (catalog) activeCatalog = catalog;
  }, [catalog]);
  const raw = useSyncExternalStore(subscribe, current, () => EMPTY);
  return useMemo(() => {
    if (!catalog || raw.length === 0) return raw;
    return clean(raw, catalog);
  }, [raw, catalog]);
};

export function addToCart(choice: Choice, catalog?: OrderCatalog) {
  if (catalog) activeCatalog = catalog;
  write(add(current(), choice, catalog ?? activeCatalog));
  welcomers.forEach((welcome) => welcome());
}

export const changeQuantity = (key: string, quantity: number) =>
  write(setQuantity(current(), key, quantity));

export const emptyCart = () => write(EMPTY);

/** The message WhatsApp was last opened with. Whether it was sent cannot be known, so "Your order" asks. */
let asked = "";
export const useAsked = () => useSyncExternalStore(subscribe, () => asked, () => "");
export function markAsked(message: string) {
  asked = message;
  listeners.forEach((listener) => listener());
}

/** Tells the header something was just added, so it can come and collect it. */
export function onAdded(welcome: () => void) {
  welcomers.add(welcome);
  return () => {
    welcomers.delete(welcome);
  };
}
