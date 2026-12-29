import { Call, Instagram } from "@/components/brand/Icons";
import { ButtonLink } from "@/components/ui/Button";
import { callUrl, directionsUrl, instagramUrl, spokenPhone, stall } from "@/data/stall";
import css from "./visit.module.css";

/** The address, as large as it matters, and who to ring from the road. */
export function Where() {
  const parts = stall.address.split(", ");
  return (
    <section data-ground="pink" className={css.where}>
      <div>
        <h2 className="sr-only">Where we are</h2>
        <address>
          {parts.map((part, i) => (
            <span key={part}>
              {part}
              {i < parts.length - 1 && ","}
            </span>
          ))}
        </address>
        <ButtonLink href={directionsUrl} target="_blank" rel="noopener" className={css.directions}>
          Get directions
        </ButtonLink>
      </div>
      <div className={css.contact}>
        <h2>Lost? Call us.</h2>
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
            <a href={instagramUrl} target="_blank" rel="noopener">
              <Instagram className={css.icon} />
              Instagram
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
