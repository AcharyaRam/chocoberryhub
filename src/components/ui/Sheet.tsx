"use client";

import { useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import { CURVE } from "./curve";
import css from "./sheet.module.css";

export type Curtain = {
  /** 0 is clear, 1 covers everything. */
  draw: (progress: number) => void;
};

/**
 * One sheet of colour that comes down over whatever is behind it, with the
 * site's curve for an edge. Only ever moved, never redrawn, so it is cheap.
 */
export function Sheet({ ref, color, children }: { ref: Ref<Curtain>; color: string; children?: ReactNode }) {
  const node = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({
    draw(progress) {
      if (!node.current) return;
      node.current.style.setProperty("--down", String(progress));
      node.current.style.visibility = progress <= 0 ? "hidden" : "visible";
    },
  }));
  return (
    <div ref={node} aria-hidden="true" className={css.sheet} style={{ color, visibility: "hidden" }}>
      {children}
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path fill="currentColor" d={`${CURVE}V0H0Z`} />
      </svg>
    </div>
  );
}
