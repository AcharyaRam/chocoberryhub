import Link from "next/link";
import { Call, Clock, Instagram, Place } from "@/components/brand/Icons";
import { callUrl, directionsUrl, instagramUrl, spokenPhone, stall } from "@/data/stall";
import { DippedName } from "./DippedName";
import css from "./ending.module.css";
import { Shore } from "./Shore";

/** The end of the page: the curve with the game, three short columns, and the name taking its own dip. */
export function Ending() {
  const [building, ...area] = stall.address.split(", ");
  return (
    <footer data-ground="pink" className={css.ending}>
      <Shore />
      <div className={css.columns}>
        <nav aria-label="Explore" className={css.column}>
          <h2 className={css.head}>Explore</h2>
          <ul>
            <li>
              <Link href="/menu">Desserts</Link>
            </li>
            <li>
              <Link href="/#makers">Makers</Link>
            </li>
            <li>
              <Link href="/#party">Parties</Link>
            </li>
            <li>
              <Link href="/#visit">Find us</Link>
            </li>
          </ul>
        </nav>
        <div className={css.column}>
          <h2 className={css.head}>Follow</h2>
          <ul>
            <li>
              <a href={instagramUrl} target="_blank" rel="noopener">
                <Instagram className={css.icon} />
                Instagram
              </a>
            </li>
          </ul>
        </div>
        <div className={css.column}>
          <h2 className={css.head}>Contact</h2>
          <ul>
            {stall.makers.map(({ name, phone }) => (
              <li key={phone}>
                <a href={callUrl(phone)}>
                  <Call className={css.icon} />
                  <span>
                    {name} <span className={css.whole}>{spokenPhone(phone)}</span>
                  </span>
                </a>
              </li>
            ))}
            <li>
              <a href={directionsUrl} target="_blank" rel="noopener">
                <Place className={css.icon} />
                <span>
                  {building}, <span className={css.whole}>{area.join(", ")}</span>
                </span>
              </a>
            </li>
            <li>
              <p>
                <Clock className={css.icon} />
                {stall.hours}
              </p>
            </li>
          </ul>
        </div>
      </div>
      <DippedName />
    </footer>
  );
}
