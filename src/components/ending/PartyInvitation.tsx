import { Arrow } from "@/components/brand/Doodles";
import { ButtonLink } from "@/components/ui/Button";
import css from "./ending.module.css";

/** An invitation, cut from the same paper as the desserts. It leads to the Parties page. */
export function PartyInvitation() {
  return (
    <section data-ground="chocolate" className={css.inviting}>
      <div data-ground="pink" className={css.party}>
        <div className={css.partyPaper} />
        <h2>Planning a party?</h2>
        <p className={css.partyNote}>
          Party orders accepted
          <Arrow className={css.partyArrow} order={2} />
        </p>
        <ButtonLink href="/parties">Plan a party</ButtonLink>
      </div>
    </section>
  );
}
