import type { ReactNode } from "react";
import { Blot, Heart, Underline } from "@/components/brand/Doodles";
import { Logo } from "@/components/brand/Logo";
import { wears } from "@/components/desserts/Dessert";
import cornerLeft from "@/components/opening/pictures/corner-left.webp";
import cornerRight from "@/components/opening/pictures/corner-right.webp";
import berry from "@/components/opening/pictures/berry.webp";
import { pictureOf } from "@/components/product/pictures";
import { grounds, scenes } from "@/components/product/scenes";
import { pictures, placeholder } from "@/components/range/pictures";
import { DippedStrawberry } from "@/components/ui/DippedStrawberry";
import { menu, startingPrice } from "@/data/menu";
import { stall } from "@/data/stall";
import css from "./share.module.css";

/**
 * The pictures shown when a link is shared, 1200 by 630 each. They are saved as
 * opengraph-image.jpg beside each page, so take them again after a change to a
 * picture, a name or a price: node tools/studio/share.mjs, with the site running.
 */
function Card({ id, ground = "pink", children }: { id: string; ground?: string; children: ReactNode }) {
  return (
    <div id={id} className={css.card} data-card="" data-ground={ground}>
      {/* eslint-disable @next/next/no-img-element -- only ever looked at by the screenshot */}
      <img src={cornerLeft.src} alt="" className={css.left} />
      <img src={cornerRight.src} alt="" className={css.right} />
      {children}
    </div>
  );
}

const Open = () => (
  <p className={css.open}>
    <b>{stall.hours}</b>
    <br />
    {stall.address}
  </p>
);

const Tape = () => placeholder && <p className={css.tape}>Placeholder picture</p>;

export default function ShareCards() {
  return (
    <main>
      <Card id="home" ground="vanilla">
        <Logo className={css.logo} />
        <p className={css.real}>Real</p>
        <img src={berry.src} alt="" className={css.berry} />
        <p className={css.whole}>
          <span className={css.edge} aria-hidden="true">
            Strawberries.
          </span>
          <span>Strawberries.</span>
        </p>
        <p className={css.happy}>
          Real happiness
          <Underline className={css.line} />
          <Heart className={css.heart} />
        </p>
        <Open />
      </Card>
      <Card id="menu">
        <Logo className={css.logo} />
        <p className={css.eight}>
          Eight desserts,
          <br />
          five chocolates.
        </p>
        <div className={css.row}>
          {menu.map(({ slug }) => (
            <img key={slug} src={pictures[slug].image.src} alt="" data-line={slug} />
          ))}
        </div>
        <Tape />
      </Card>
      {menu.map((line) => {
        const { from, varies } = startingPrice(line);
        const ground = grounds[wears[line.slug]];
        const { name } = scenes[line.slug];
        const dark = ground === "chocolate" || ground === "berry";
        return (
          <Card key={line.slug} id={line.slug} ground={ground}>
            <Logo look={dark ? "sleeve" : "colour"} className={css.logo} />
            <p className={css.name} data-long={name.length > 2 || name.some((part) => part.length > 10)}>
              {name.map((part) => (
                <span key={part}>{part}</span>
              ))}
            </p>
            <p className={css.price}>
              <Blot>
                {varies && <small>from</small>} ₹{from}
              </Blot>
            </p>
            <Open />
            <div className={css.picture}>
              <img src={pictureOf(line.slug, wears[line.slug]).image.src} alt="" />
            </div>
            <Tape />
          </Card>
        );
      })}
      <div id="icon" className="flex size-[180px] items-center justify-center bg-pink">
        <DippedStrawberry chocolate="milk" width={136} height={163} />
      </div>
    </main>
  );
}
