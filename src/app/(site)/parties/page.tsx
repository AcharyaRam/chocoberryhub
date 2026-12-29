import type { Metadata } from "next";
import { Arrow } from "@/components/brand/Doodles";
import { PartyForm } from "@/components/parties/PartyForm";
import { PartyIdeas } from "@/components/parties/PartyIdeas";
import css from "@/components/parties/parties.module.css";
import { pictures, placeholder } from "@/components/range/pictures";
import { homePicture, sharing } from "@/lib/sharing";

export const metadata: Metadata = {
  title: "Parties",
  ...sharing(
    "Parties | ChocoBerry Hub",
    "Strawberry and chocolate desserts for your party in Vadodara. Tell us the day and how many people, and ask on WhatsApp.",
    "/parties",
    homePicture,
  ),
};

/** One job: a party order asked for in seconds, from a link anyone can be sent. */
export default function PartiesPage() {
  const platter = pictures["fruit-dish-platter"].image;
  return (
    <main>
      <section data-ground="berry" className={css.ask}>
        <div>
          <h1>
            <span>Planning</span> <span>a party?</span>
          </h1>
          <p className={css.note}>
            Party orders accepted
            <Arrow order={1} />
          </p>
          <div className={css.platter}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already the right size and format */}
            <img loading="lazy" decoding="async" src={platter.src} width={platter.width} height={platter.height} alt="A Fruit Dish Platter, as pictured on the printed menu" />
            {placeholder && (
              <p className={css.tape}>
                <b>Placeholder</b> Menu picture
              </p>
            )}
          </div>
        </div>
        <PartyForm />
      </section>
      <PartyIdeas />
    </main>
  );
}
