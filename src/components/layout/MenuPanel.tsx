"use client";

import gsap from "gsap";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { DripCurtain, type Curtain } from "@/components/ui/DripCurtain";
import { Price } from "@/components/ui/Price";
import { menu, startingPrice } from "@/data/menu";
import { stall } from "@/data/stall";
import { dessertHref } from "@/lib/address";
import { registerMenu } from "@/lib/menuPanel";
import { holdScroll } from "@/lib/scroll";

const lines = menu.map((line) => ({
  slug: line.slug,
  name: line.name,
  from: startingPrice(line).from,
}));

/** The full-screen menu. Berry runs down over the page, then the names rise. */
export function MenuPanel() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<Curtain>(null);
  const cover = useRef({ amount: 0 });
  const release = useRef<(() => void) | null>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);

  const finish = useCallback(() => {
    dialogRef.current?.close();
    release.current?.();
    release.current = null;
  }, []);

  const play = useCallback(
    (opening: boolean) => {
      const dialog = dialogRef.current;
      const content = contentRef.current;
      if (!dialog || !content) return;
      if (opening) {
        if (!dialog.open) dialog.showModal();
        dialog.scrollTop = 0;
        release.current ??= holdScroll();
      }
      motion.current?.kill();
      const draw = () => curtainRef.current?.draw(cover.current.amount);
      const items = content.querySelectorAll("[data-rise]");

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        cover.current.amount = opening ? 1 : 0;
        draw();
        gsap.set(content, { opacity: opening ? 1 : 0 });
        if (!opening) finish();
        return;
      }

      const timeline = gsap.timeline();
      motion.current = timeline;
      if (opening) {
        timeline
          .set(content, { opacity: 1 })
          .to(cover.current, { amount: 1, duration: 0.85, ease: "power1.inOut", onUpdate: draw })
          .fromTo(
            items,
            { opacity: 0, y: 26 },
            { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.035 },
            0.42,
          );
      } else {
        timeline
          .to(content, { opacity: 0, duration: 0.18 })
          .to(cover.current, { amount: 0, duration: 0.55, ease: "power1.inOut", onUpdate: draw }, 0.06)
          .call(finish);
      }
    },
    [finish],
  );

  useEffect(() => {
    registerMenu(() => play(true));
    return () => {
      registerMenu(null);
      motion.current?.kill();
      release.current?.();
      release.current = null;
    };
  }, [play]);

  return (
    <dialog
      ref={dialogRef}
      data-ground="berry"
      data-lenis-prevent=""
      aria-label="Menu"
      onCancel={(event) => {
        event.preventDefault();
        play(false);
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-transparent text-cream backdrop:bg-transparent"
    >
      <DripCurtain
        ref={curtainRef}
        color="var(--color-berry)"
        gloss="var(--color-pink)"
        seed={4}
        className="fixed!"
      />
      <div ref={contentRef} className="gutter relative flex min-h-full flex-col pb-8 opacity-0">
        <div className="flex h-19 shrink-0 items-center justify-between">
          <p className="text-xl leading-none font-extrabold">ChocoBerry Hub</p>
          <Button className="min-h-12! px-6!" onClick={() => play(false)}>
            Close
          </Button>
        </div>

        <div className="mt-2 grid flex-1 content-between gap-10 lg:mt-6 lg:grid-cols-[1fr_minmax(16rem,26%)] lg:gap-[7vw]">
          <div>
            <p data-rise className="border-b-2 border-cream pb-2 text-right text-lg leading-none font-medium">
              Prices from
            </p>
            <ul>
              {lines.map((line) => (
                <li
                  key={line.slug}
                  data-rise
                  className="border-b-2 border-cream"
                >
                  <Link
                    href={dessertHref(line.slug)}
                    onClick={() => play(false)}
                    className="group flex items-baseline justify-between gap-4 py-[clamp(0.55rem,1.25svh,1rem)]"
                  >
                    <span className="headline transition-[translate] duration-300 ease-pour group-hover:translate-x-3 [--size:clamp(1.4rem,min(4.4vw,6svh),3.9rem)]">
                    {line.name}
                  </span>
                  <Price
                    amount={line.from}
                    className="text-xl leading-none font-bold sm:text-3xl"
                  />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div data-rise className="self-end text-xl leading-snug font-medium lg:pb-3">
            <ButtonLink href="/menu" onClick={() => play(false)} className="mb-7">
              See the whole menu
            </ButtonLink>
            <p className="font-extrabold">{stall.hours}</p>
            <address className="mt-1 not-italic">
              {stall.address}
            </address>
          </div>
        </div>
      </div>
    </dialog>
  );
}
