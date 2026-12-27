import Link from "next/link";
import { Dessert, dessertShapes, wears } from "@/components/desserts/Dessert";
import { Travelling } from "@/components/desserts/Travelling";
import { ButtonLink } from "@/components/ui/Button";
import type { ProductLine } from "@/data/menu";
import { dessertHref } from "@/lib/address";

/** The way on. The whole band is the link, and the dessert grows into its page. */
export function NextDessert({ line }: { line: ProductLine }) {
  const [width, height] = dessertShapes[line.slug];
  return (
    <section data-ground="chocolate" className="relative bg-chocolate pt-16 pb-20 text-cream sm:pt-24 sm:pb-28">
      <Link
        href={dessertHref(line.slug)}
        className="group gutter grid items-end gap-x-[5vw] gap-y-8 border-b-10 border-coat-milk -outline-offset-6! [--unit:min(72vw/540,32svh/544)] beside:grid-cols-[1fr_auto] beside:[--unit:min(36vw/540,56svh/544)]"
      >
        <span className="beside:pb-12">
          <span className="block text-xl leading-none font-medium sm:text-2xl">Next</span>
          <span className="headline mt-3 block text-pink decoration-[0.06em] underline-offset-[0.12em] [--size:clamp(2.7rem,12.4vw,6rem)] group-hover:underline beside:[--size:min(7.6vw,17svh)]">
            {line.name}
          </span>
        </span>
        <span className="flex justify-center">
          <Travelling slug={line.slug}>
            <span className="block origin-bottom transition-transform duration-500 ease-pour group-hover:scale-104">
              <Dessert
                dessert={line.slug}
                chocolate={wears[line.slug]}
                className="block"
                style={{ width: `calc(${width} * var(--unit))`, height: `calc(${height} * var(--unit))` }}
              />
            </span>
          </Travelling>
        </span>
      </Link>
      <div className="gutter mt-10">
        <ButtonLink kind="quiet" href="/menu">
          See the whole menu
        </ButtonLink>
      </div>
    </section>
  );
}
