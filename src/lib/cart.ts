"use client";

import { useSyncExternalStore } from "react";
import { add, clean, setQuantity, type CartItem, type Choice } from "./order";

/** The order being put together. Visitors know it as "Your order". It lives in this browser only: nothing is sent anywhere. */
const KEY = "chocoberry-cart";
const EMPTY: readonly CartItem[] = [];

let items: readonly CartItem[] | null = null;
const listeners = new Set<() => void>();
const welcomers = new Set<() => void>();

function read(): readonly CartItem[] {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return EMPTY;
  }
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
    items = read();
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", elsewhere);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", elsewhere);
  };
}

const current = () => (items ??= read());

export const useCart = () => useSyncExternalStore(subscribe, current, () => EMPTY);

export function addToCart(choice: Choice) {
  write(add(current(), choice));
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
