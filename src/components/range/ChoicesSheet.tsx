"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { holdScroll } from "@/lib/scroll";
import type { StoreProduct } from "@/lib/store-types";
import { QuickAdd } from "./QuickAdd";
import css from "./range.module.css";

type Props = { line: StoreProduct; closing: boolean; onClose: () => void; onClosed: () => void };

/** Every chocolate of one dessert, up from the bottom of the screen. */
export function ChoicesSheet({ line, closing, onClose, onClosed }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Before the sheet leaves the page, or closing it could not hand the focus back.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const release = holdScroll();
    window.addEventListener("popstate", onClose);
    return () => {
      window.removeEventListener("popstate", onClose);
      release();
      dialog.close();
    };
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-ground="pink"
      data-lenis-prevent=""
      data-closing={closing}
      className={css.sheet}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget.firstElementChild && closing) onClosed();
      }}
    >
      <div>
        <QuickAdd line={line} titleId={titleId} onClose={onClose} />
      </div>
    </dialog>
  );
}
