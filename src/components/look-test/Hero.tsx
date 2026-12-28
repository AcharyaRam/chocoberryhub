import { ButtonLink } from "@/components/ui/Button";
import { menu, startingPrice } from "@/data/menu";
import { Arrow, Blot, Burst, Heart, LoopArrow, Underline } from "./Doodles";
import { LiveBerry } from "./LiveBerry";
import { Logo } from "@/components/brand/Logo";
import { OpenSign } from "./OpenSign";
import css from "./look.module.css";
import left from "@/components/opening/pictures/corner-left.webp";
import right from "@/components/opening/pictures/corner-right.webp";

export type HeadlineStyle = "one" | "two";

const from = Math.min(...menu.map((line) => startingPrice(line).from));

function Word({ className }: { className: string }) {
  return (
    <span className={className}>
      <span className={css.straw}>Straw</span>
      <span className={css.berries}>berries.</span>
    </span>
  );
}

/** The words and the fruit share one space: some pass behind it, some in front. */
export function Hero({ style }: { style: HeadlineStyle }) {
  return (
    <section className={css.hero} data-ground="pink" data-headline={style}>
      <picture className={css.cornerLeft}>
        <img src={left.src} width={left.width} height={left.height} alt="" />
      </picture>
      <picture className={css.cornerRight}>
        <img src={right.src} width={right.width} height={right.height} alt="" />
      </picture>
      <Logo className={css.logo} />
      <OpenSign />

      <div className={css.scene}>
        {/* Said once as whole words; the drawn letters are split up around the fruit. */}
        <h1 className={css.title}>
          <span className="sr-only">Real Strawberries.</span>
          <span aria-hidden="true">
            <span className={css.real}>Real</span>
            <span className={css.whole}>
              {/* The cream edge is a layer of its own, under all the letters. */}
              {style === "one" && <Word className={css.edge} />}
              <Word className={css.ink} />
            </span>
          </span>
        </h1>
        <LiveBerry />
        <p className={`${css.hand} ${css.sum}`}>
          <Burst className={css.sumBurst} order={3} />
          <span>Fresh strawberries</span> <span>+ rich chocolate</span> <span>= pure bliss</span>
          <Underline className={css.sumLine} order={4} />
          <Heart className={css.sumHeart} order={6} />
          <LoopArrow className={css.sumArrow} order={5} />
        </p>
        <p className={`${css.hand} ${css.happy}`}>
          Real happiness
          <Underline className={css.happyLine} order={7} />
          <Heart className={css.happyHeart} order={8} />
        </p>
        <div className={css.act}>
          <p className={css.from}>
            <Blot>
              <small>from</small> ₹{from}
            </Blot>
            <Arrow className={css.fromArrow} order={9} />
          </p>
          <ButtonLink href="/menu">See the menu</ButtonLink>
        </div>
      </div>
    </section>
  );
}
