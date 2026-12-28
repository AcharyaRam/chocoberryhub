"use client";

import gsap from "gsap";
import { useCallback, useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import { DripCurtain, type Curtain } from "@/components/ui/DripCurtain";
import { holdScroll } from "@/lib/scroll";

export type Panel = { open: () => void; close: () => void };

type Props = {
  ref: Ref<Panel>;
  label: string;
  ground: "berry" | "chocolate" | "cream";
  color: string;
  gloss: string;
  seed: number;
  /** Stand at the right on wide screens, instead of covering everything. */
  side?: boolean;
  onClosed?: () => void;
  /** Mark the parts that should rise one after another with `data-rise`. */
  children: ReactNode;
};

/** A panel that runs down over the page, then its contents rise. */
export function PouringPanel({
  ref,
  label,
  ground,
  color,
  gloss,
  seed,
  side,
  onClosed,
  children,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<Curtain>(null);
  const cover = useRef({ amount: 0 });
  const release = useRef<(() => void) | null>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);

  const finish = useCallback(() => {
    dialogRef.current?.close();
    release.current?.();
    release.current = null;
    onClosed?.();
  }, [onClosed]);

  const play = useCallback(
    (opening: boolean) => {
      const dialog = dialogRef.current;
      const content = contentRef.current;
      if (!dialog || !content) return;
      if (opening) {
        if (!dialog.open) dialog.showModal();
        content.scrollTop = 0;
        release.current ??= holdScroll();
      }
      motion.current?.kill();
      const draw = () => curtainRef.current?.draw(cover.current.amount);
      const shade = shadeRef.current;
      const items = content.querySelectorAll("[data-rise]");

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cover.current.amount = opening ? 1 : 0;
        draw();
        gsap.set(shade ? [content, shade] : content, { opacity: opening ? 1 : 0 });
        if (!opening) finish();
        return;
      }

      const timeline = gsap.timeline();
      motion.current = timeline;
      if (shade) timeline.to(shade, { opacity: opening ? 1 : 0, duration: 0.4 }, 0);
      if (opening) {
        timeline
          .set(content, { opacity: 1 }, 0)
          .to(cover.current, { amount: 1, duration: 0.85, ease: "power1.inOut", onUpdate: draw }, 0)
          .fromTo(
            items,
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.035 },
            0.42,
          );
      } else {
        timeline
          .to(content, { opacity: 0, duration: 0.18 }, 0)
          .to(cover.current, { amount: 0, duration: 0.55, ease: "power1.inOut", onUpdate: draw }, 0.06)
          .call(finish);
      }
    },
    [finish],
  );

  useImperativeHandle(ref, () => ({ open: () => play(true), close: () => play(false) }), [play]);

  // On a phone, Back should put the panel away rather than leave it hanging.
  useEffect(() => {
    const back = () => {
      if (dialogRef.current?.open) play(false);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [play]);

  useEffect(
    () => () => {
      motion.current?.kill();
      release.current?.();
      release.current = null;
    },
    [],
  );

  return (
    <dialog
      ref={dialogRef}
      data-ground={ground}
      data-lenis-prevent=""
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        play(false);
      }}
      // A browser may close it by force, on a second Escape. Tidy up all the same.
      onClose={() => {
        if (dialogRef.current?.open || !release.current) return;
        motion.current?.kill();
        cover.current.amount = 0;
        curtainRef.current?.draw(0);
        finish();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent text-cream data-[ground=cream]:text-chocolate backdrop:bg-transparent"
    >
      {side && (
        <div
          ref={shadeRef}
          onClick={() => play(false)}
          className="absolute inset-0 bg-coat-dark/55 opacity-0"
        />
      )}
      <div
        className={`absolute inset-y-0 right-0 w-full overflow-hidden ${side ? "sm:w-[34rem]" : ""}`}
      >
        <DripCurtain ref={curtainRef} color={color} gloss={gloss} seed={seed} />
        <div
          ref={contentRef}
          className="absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain opacity-0 [scrollbar-color:var(--btn-line)_transparent]"
        >
          {children}
        </div>
      </div>
    </dialog>
  );
}
