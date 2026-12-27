let open: (() => void) | null = null;

export function registerMenu(show: (() => void) | null) {
  open = show;
}

/** Opens the menu from anywhere on the page. */
export function openMenu() {
  open?.();
}
