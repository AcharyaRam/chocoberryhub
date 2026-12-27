import type { ReactNode } from "react";
import { Dessert, dessertShapes, wears } from "@/components/desserts/Dessert";
import { DippedStrawberry } from "@/components/ui/DippedStrawberry";
import { menu, startingPrice } from "@/data/menu";
import { stall } from "@/data/stall";

/**
 * The pictures shown when a link is shared, 1200 by 630 each. They are saved as
 * opengraph-image.jpg beside each page, so take them again after a change to a
 * drawing, a name or a price. See "Sharing pictures" in CLAUDE.md.
 */
function Card({ id, art, children }: { id: string; art: ReactNode; children: ReactNode }) {
  return (
    <div id={id} className="relative h-[630px] w-[1200px] overflow-hidden bg-pink text-chocolate">
      <div className="absolute inset-x-0 bottom-0 flex h-[108px] items-center justify-between border-t-10 border-coat-milk bg-chocolate px-14 text-[34px] leading-none font-extrabold text-cream">
        <span>ChocoBerry Hub</span>
        <span className="font-medium">{stall.hours}</span>
      </div>
      {children}
      {art}
    </div>
  );
}

export default function ShareCards() {
  return (
    <main>
      <Card
        id="home"
        art={
          <DippedStrawberry chocolate="milk" width={420} height={504} className="absolute right-20 bottom-[64px]" />
        }
      >
        <p className="headline absolute top-16 left-14 text-berry [--size:84px]">
          <span className="block">Real</span>
          <span className="block">Strawberries.</span>
          <span className="block">Real</span>
          Happiness.
        </p>
      </Card>
      <Card
        id="menu"
        art={
          <div className="absolute inset-x-10 bottom-[108px] flex items-end justify-between">
            {menu.map(({ slug }) => (
              <Dessert
                key={slug}
                dessert={slug}
                chocolate={wears[slug]}
                style={{ width: dessertShapes[slug][0] * 0.325, height: dessertShapes[slug][1] * 0.325 }}
              />
            ))}
          </div>
        }
      >
        <p className="headline absolute top-14 left-14 text-berry [--size:96px]">
          <span className="block">Eight desserts,</span> five chocolates.
        </p>
      </Card>
      {menu.map((line) => {
        const [width, height] = dessertShapes[line.slug];
        const unit = Math.min(500 / width, 460 / height);
        const { from, varies } = startingPrice(line);
        return (
          <Card
            key={line.slug}
            id={line.slug}
            art={
              <div className="absolute right-14 bottom-[108px] flex w-[500px] justify-center">
                <Dessert
                  dessert={line.slug}
                  chocolate={wears[line.slug]}
                  style={{ width: width * unit, height: height * unit }}
                />
              </div>
            }
          >
            <div className="absolute top-16 left-14 w-[560px]">
              <p className="headline text-berry [--size:104px]">{line.name}</p>
              <p className="mt-8 text-[46px] leading-none font-extrabold">
                {varies && <span className="font-medium">From </span>}₹{from}
              </p>
            </div>
          </Card>
        );
      })}
      <div id="icon" className="flex size-[180px] items-center justify-center bg-pink">
        <DippedStrawberry chocolate="milk" width={136} height={163} />
      </div>
    </main>
  );
}
