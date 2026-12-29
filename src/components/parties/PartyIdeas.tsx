import Link from "next/link";
import { placeholder, pictures } from "@/components/range/pictures";
import { menu, startingPrice } from "@/data/menu";
import { dessertHref } from "@/lib/address";
import css from "./parties.module.css";

/** What there is to choose from, at a glance. */
export function PartyIdeas() {
  return (
    <section data-ground="chocolate" className={css.ideas}>
      <h2>
        <span>Pick from</span> <span>all eight.</span>
      </h2>
      <ul>
        {menu.map((line) => {
          const { image } = pictures[line.slug];
          const { from, varies } = startingPrice(line);
          return (
            <li key={line.slug} data-line={line.slug}>
              <Link href={dessertHref(line.slug)}>
                <span className={css.picture}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
                  <img loading="lazy" decoding="async" src={image.src} width={image.width} height={image.height} alt="" />
                </span>
                <span className={css.name}>{line.name}</span>
                <span className={css.price}>
                  {varies && "from "}₹{from}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {placeholder && <p className={css.tape}>Placeholder pictures, until our photographs arrive.</p>}
    </section>
  );
}
