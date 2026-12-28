import type { Metadata } from "next";
import { Cone } from "@/components/ending/Cone";
import { Makers } from "@/components/ending/Makers";
import { Tonight } from "@/components/ending/Tonight";
import { Listing } from "@/components/layout/Listing";
import { Opening } from "@/components/opening/Opening";
import { DessertGrid } from "@/components/range/DessertGrid";
import { PureLine } from "@/components/range/PureLine";
import { stallListing } from "@/lib/listing";
import { sharing } from "@/lib/sharing";

const title = "ChocoBerry Hub | Strawberry and chocolate desserts in Vadodara";

export const metadata: Metadata = {
  title: { absolute: title },
  ...sharing(
    title,
    "Fresh strawberries and rich chocolate at Trident Complex, Racecourse, Vadodara. Open 10 PM to 3 AM. See the menu and order on WhatsApp for pickup.",
    "/",
    {
      url: "/opengraph-image.jpg",
      alt: "A large strawberry behind the words Real Strawberries. Real happiness. ChocoBerry Hub.",
    },
  ),
};

/** The opening, the eight desserts, then the cone, the makers and tonight. The layout ends it. */
export default function Home() {
  return (
    <>
      <Listing data={stallListing()} />
      <main>
        <Opening />
        <PureLine />
        <DessertGrid />
        <Cone />
        <Makers />
        <Tonight />
      </main>
    </>
  );
}
