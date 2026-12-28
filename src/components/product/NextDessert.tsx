import Link from "next/link";
import { Arrow, Blot } from "@/components/brand/Doodles";
import { wears } from "@/components/desserts/Dessert";
import { Travelling } from "@/components/desserts/Travelling";
import { ButtonLink } from "@/components/ui/Button";
import { startingPrice, type ProductLine } from "@/data/menu";
import { dessertHref } from "@/lib/address";
import { Poured } from "./Poured";
import { scenes } from "./scenes";
import css from "./next.module.css";

/** The way on. The whole sheet is the link, and the dessert grows into its page. */
export function NextDessert({ line }: { line: ProductLine }) {
  const { from, varies } = startingPrice(line);
  return (
    <section data-ground="chocolate" className={css.next}>
      <Link href={dessertHref(line.slug)} className={css.sheet} data-line={line.slug}>
        <span className={css.paper} />
        <span className={css.picture}>
          <Travelling slug={line.slug}>
            <span className={css.lean}>
              <Poured slug={line.slug} chocolate={wears[line.slug]} lazy silent />
            </span>
          </Travelling>
        </span>
        <span className={css.words}>
          <span className={css.after}>
            Next
            <Arrow className={css.arrow} order={0} />
          </span>
          <span className={css.name}>
            {scenes[line.slug].name.map((part, i, all) => (
              <span key={part}>
                {part}
                {i < all.length - 1 && " "}
              </span>
            ))}
          </span>
          <span className={css.price}>
            <Blot>
              {varies && <small>from</small>} ₹{from}
            </Blot>
          </span>
        </span>
      </Link>
      <ButtonLink kind="quiet" href="/menu">
        See the whole menu
      </ButtonLink>
    </section>
  );
}
