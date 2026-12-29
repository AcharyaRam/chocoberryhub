import type { Metadata } from "next";
import { Cone } from "@/components/ending/Cone";
import { Makers } from "@/components/ending/Makers";
import { PartyInvitation } from "@/components/ending/PartyInvitation";
import { Listing } from "@/components/layout/Listing";
import { Opening } from "@/components/opening/Opening";
import { DessertGrid } from "@/components/range/DessertGrid";
import { Statement } from "@/components/range/Statement";
import { OpenTonight } from "@/components/visit/OpenTonight";
import { stallListing } from "@/lib/listing";
import { homePicture, sharing } from "@/lib/sharing";

const title = "ChocoBerry Hub | Strawberry and chocolate desserts in Vadodara";

export const metadata: Metadata = {
  title: { absolute: title },
  ...sharing(
    title,
    "Fresh strawberries and rich chocolate at Trident Complex, Racecourse, Vadodara. Open 10 PM to 3 AM. See the desserts and order on WhatsApp for pickup.",
    "/",
    homePicture,
  ),
};

/** The opening, the eight desserts, then the cone, parties, the makers and tonight. The layout ends it. */
export default function Home() {
  return (
    <>
      <Listing data={stallListing()} />
      <main>
        <Opening />
        <Statement />
        <DessertGrid />
        <Cone />
        <PartyInvitation />
        <Makers />
        <OpenTonight />
      </main>
    </>
  );
}
