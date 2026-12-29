"use client";

import { Arrow } from "@/components/brand/Doodles";
import { useStoreData } from "@/components/layout/StoreProvider";
import { ButtonLink } from "@/components/ui/Button";
import css from "./ending.module.css";

/** An invitation, cut from the same paper as the desserts. It leads to the Parties page. */
export function PartyInvitation() {
  const { content } = useStoreData();
  return (
    <section data-ground="chocolate" className={css.inviting}>
      <div data-ground="pink" className={css.party}>
        <div className={css.partyPaper} />
        <h2>{content.partyInviteHeading || "Planning a party?"}</h2>
        <p className={css.partyNote}>
          {content.partyInviteNote || "Party orders accepted"}
          <Arrow className={css.partyArrow} order={2} />
        </p>
        <ButtonLink href="/parties">{content.partyInviteCta || "Plan a party"}</ButtonLink>
      </div>
    </section>
  );
}
