import type { Metadata } from "next";
import { ColourLayers } from "@/components/style-board/ColourLayers";
import {
  HeadlineDock,
  HeadlineProvider,
  HeadlineRows,
} from "@/components/style-board/headline";
import { PriceBoard } from "@/components/style-board/PriceBoard";
import { Button } from "@/components/ui/Button";
import { DippedStrawberry } from "@/components/ui/DippedStrawberry";
import { MeltEdge } from "@/components/ui/MeltEdge";

export const metadata: Metadata = { title: "Style board | ChocoBerry Hub" };

export default function StyleBoard() {
  return (
    <HeadlineProvider>
      <main className="overflow-x-clip">
        <section
          data-ground="pink"
          className="relative flex min-h-svh flex-col overflow-hidden bg-pink pb-28"
        >
          <MeltEdge
            color="var(--color-chocolate)"
            gloss="var(--color-coat-milk)"
            band={76}
            drop={250}
            shape="corners"
            pour="load"
            seed={21}
          />
          <p className="gutter relative flex h-19 items-center justify-between text-xl font-extrabold text-cream">
            ChocoBerry Hub
            <span className="font-medium">Style board</span>
          </p>
          <h1 className="headline gutter relative z-10 mt-24 text-berry md:mt-[clamp(6rem,19svh,11rem)] [--size:clamp(2.9rem,12.4vw,6rem)] md:[--size:clamp(4rem,9vw,11.5rem)]">
            <span className="block">
              Real <span className="block md:inline">Strawberries.</span>
            </span>
            <span className="block">
              Real <span className="block md:inline">Happiness.</span>
            </span>
          </h1>
          <div className="gutter relative z-10 order-last mt-6 max-w-2xl md:mt-auto">
            <p className="max-w-[30ch] text-xl leading-snug font-medium text-balance md:text-2xl">
              Because every bite is a little piece of happiness.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button>See the menu</Button>
              <Button kind="quiet">Order on WhatsApp</Button>
            </div>
          </div>
          <DippedStrawberry
            chocolate="dark"
            className="relative -mt-3 mr-[4vw] w-[62vw] max-w-72 rotate-14 self-end md:absolute md:right-[4vw] md:-bottom-[1svh] md:mt-0 md:mr-0 md:max-w-none md:w-[min(25vw,42svh)] md:portrait:bottom-[11svh] md:portrait:w-[50vw]"
          />
        </section>

        <section data-ground="cream" className="relative bg-cream pt-52 pb-20 md:pt-80">
          <MeltEdge
            color="var(--color-pink)"
            gloss="var(--color-cream)"
            drop={170}
            seed={5}
          />
          <div className="gutter relative">
            <h2 className="text-3xl leading-tight font-extrabold md:text-4xl">
              Three headline fonts
            </h2>
            <p className="mt-2 mb-10 max-w-[52ch] text-xl leading-snug">
              Choose one and the whole page changes. The switch stays at the bottom of the
              screen, so you can compare them anywhere.
            </p>
            <HeadlineRows />
          </div>
        </section>

        <section aria-label="Colours">
          <ColourLayers />
        </section>

        <section data-ground="pink" className="relative bg-pink pt-24 pb-24 md:pt-32 md:pb-32">
          <div className="gutter">
            <PriceBoard />
          </div>
        </section>

        <section
          data-ground="chocolate"
          className="relative bg-chocolate pt-64 pb-40 text-cream md:pt-80 md:pb-48 lg:pt-104"
        >
          <MeltEdge
            color="var(--color-pink)"
            gloss="var(--color-cream)"
            drop={260}
            seed={33}
          />
          <div className="gutter relative">
            <h2 className="headline text-pink [--size:19vw] md:[--size:clamp(5rem,13vw,15rem)]">
              10 PM <span className="block whitespace-nowrap md:inline">to 3 AM</span>
            </h2>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
              <p className="text-2xl leading-snug font-medium md:text-3xl">
                Trident Complex,
                <br />
                Racecourse, Vadodara
              </p>
              <div className="flex flex-wrap gap-3">
                <Button>Order on WhatsApp</Button>
                <Button kind="quiet">See the menu</Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <HeadlineDock />
    </HeadlineProvider>
  );
}
