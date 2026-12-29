import type { Metadata } from "next";
import { PartiesHero } from "@/components/parties/PartiesHero";
import { PartyIdeas } from "@/components/parties/PartyIdeas";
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
  return (
    <main>
      <PartiesHero />
      <PartyIdeas />
    </main>
  );
}
