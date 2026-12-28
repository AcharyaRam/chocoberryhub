/** The panels that open over any page. */
type Name = "menu" | "cart" | "party";

const panels = new Map<Name, () => void>();

export function registerPanel(name: Name, open: () => void) {
  panels.set(name, open);
  return () => {
    if (panels.get(name) === open) panels.delete(name);
  };
}

/** Open one from anywhere on the page. */
export const openMenu = () => panels.get("menu")?.();
export const openCart = () => panels.get("cart")?.();
export const openParty = () => panels.get("party")?.();
