"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { PouringPanel, type Panel } from "@/components/ui/PouringPanel";
import { Price } from "@/components/ui/Price";
import { menu, startingPrice } from "@/data/menu";
import { stall } from "@/data/stall";
import { dessertHref } from "@/lib/address";
import { registerPanel } from "@/lib/panels";

const lines = menu.map((line) => ({
  slug: line.slug,
  name: line.name,
  from: startingPrice(line).from,
}));

/** The full-screen menu. Berry runs down over the page, then the names rise. */
export function MenuPanel() {
  const panelRef = useRef<Panel>(null);
  const close = () => panelRef.current?.close();

  useEffect(() => registerPanel("menu", () => panelRef.current?.open()), []);

  return (
    <PouringPanel
      ref={panelRef}
      label="Menu"
      ground="berry"
      color="var(--color-berry)"
      gloss="var(--color-pink)"
      seed={4}
    >
      <div className="gutter relative flex min-h-full flex-col pb-8">
        <div className="flex h-19 shrink-0 items-center justify-between">
          <Logo look="sleeve" className="h-11 w-auto" />
          <Button className="min-h-12! px-6!" onClick={close}>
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
                    onClick={close}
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
            <ButtonLink href="/menu" onClick={close} className="mb-7">
              See the whole menu
            </ButtonLink>
            <p className="font-extrabold">{stall.hours}</p>
            <address className="mt-1 not-italic">
              <Link
                href="/#visit"
                onClick={close}
                className="flex min-h-12 items-center underline decoration-2 underline-offset-6 hover:decoration-4"
              >
                {stall.address}
              </Link>
            </address>
          </div>
        </div>
      </div>
    </PouringPanel>
  );
}
