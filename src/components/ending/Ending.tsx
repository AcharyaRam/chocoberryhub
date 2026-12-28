import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { MeltEdge } from "@/components/ui/MeltEdge";
import { menu } from "@/data/menu";
import { callUrl, instagramUrl, spokenPhone, stall } from "@/data/stall";
import { dessertHref } from "@/lib/address";
import { DippedName } from "./DippedName";
import css from "./ending.module.css";
import { PlayGame } from "./PlayGame";

/** The end of the page: everywhere to go next, a little game, and the name taking its own dip. */
export function Ending() {
  return (
    <footer data-ground="pink" className={css.ending}>
      <MeltEdge color="var(--color-chocolate)" gloss="var(--color-coat-milk)" drop={170} seed={90} />
      <div className={css.last}>
        <PlayGame />
        <nav aria-label="Desserts" className={css.links}>
          <ul>
            {menu.map((line) => (
              <li key={line.slug}>
                <Link href={dessertHref(line.slug)}>{line.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={css.contact}>
          <ul>
            {stall.makers.map(({ name, phone }) => (
              <li key={phone}>
                <a href={callUrl(phone)}>
                  {name}, {spokenPhone(phone)}
                </a>
              </li>
            ))}
          </ul>
          <p>
            <b>{stall.hours}</b>
            <br />
            {stall.address}
            {stall.fssai && (
              <>
                <br />
                FSSAI {stall.fssai}
              </>
            )}
          </p>
          <div className={css.go}>
            <ButtonLink href="/menu">See the menu</ButtonLink>
            <ButtonLink kind="quiet" href={instagramUrl} target="_blank" rel="noopener">
              @{stall.instagram}
            </ButtonLink>
          </div>
        </div>
      </div>
      <DippedName />
    </footer>
  );
}
