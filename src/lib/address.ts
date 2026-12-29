import type { Chocolate, SizeId } from "@/data/menu";

/** A dessert's page, with the choice already made. */
export function dessertHref(slug: string, chocolate?: Chocolate, size?: SizeId) {
  const query = new URLSearchParams();
  if (chocolate) query.set("chocolate", chocolate);
  if (size === "large") query.set("size", size);
  return `/desserts/${slug}${query.size ? `?${query}` : ""}`;
}

/** Keeps the address in step with a choice, so it can be shared or reloaded. */
export function rememberInAddress(choice: Record<string, string | undefined>) {
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(choice)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  window.history.replaceState(null, "", url);
}
