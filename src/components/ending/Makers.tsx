import { Arrow, Blot, Heart } from "@/components/brand/Doodles";
import { callUrl, spokenPhone, stall } from "@/data/stall";
import { ConeMelt } from "./Cone";
import css from "./ending.module.css";
import { PlanParty } from "./PlanParty";

/** The two people behind the counter, as large as they deserve. Each name rings them. */
export function Makers() {
  return (
    <section data-ground="berry" className={css.makers}>
      <ConeMelt />
      <h2 className={css.meet}>
        <Heart className={css.meetHeart} order={1} />
        Meet the makers
        <Heart className={css.meetHeart} order={2} />
      </h2>
      <ul className={css.names}>
        {stall.makers.map(({ name, phone }) => (
          <li key={phone}>
            <a href={callUrl(phone)}>
              <span className={css.maker}>
                <span className="sr-only">Call </span>
                {name.split(" ").map((word) => (
                  <span key={word}>{word} </span>
                ))}
              </span>
              <span className={css.phone}>
                <Blot>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 2.5L10 8.5L7.6 10.8C8.8 13.2 10.8 15.2 13.2 16.4L15.5 14L21.5 17V20.2C21.5 21 20.8 21.7 20 21.6C10.5 21 3 13.5 2.4 4C2.3 3.2 3 2.5 3.8 2.5Z" fill="currentColor" />
                  </svg>
                  {spokenPhone(phone)}
                </Blot>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div id="party" className={css.party} data-ground="pink">
        <div className={css.partyPaper} />
        <h3>Planning a party?</h3>
        <p className={css.partyNote}>
          Party orders accepted
          <Arrow className={css.partyArrow} order={2} />
        </p>
        <PlanParty />
      </div>
    </section>
  );
}
