import type { Metadata } from "next";
import { Makers } from "@/components/home/Makers";
import { MakeYours } from "@/components/home/MakeYours";
import { Visit } from "@/components/home/Visit";
import { Listing } from "@/components/layout/Listing";
import { OpeningLoader } from "@/components/layout/OpeningLoader";
import { OPENING_SCRIPT } from "@/components/opening/intro";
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
      alt: "A strawberry dipped in milk chocolate. Real Strawberries. Real Happiness. ChocoBerry Hub.",
    },
  ),
};

/**
 * New as far as the eight desserts. The sections after them are waiting for the
 * owner's decision on Phase D, which is at /look-test/home.
 */
export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      <OpeningLoader />
      <Listing data={stallListing()} />
      <main>
        <Opening />
        <PureLine />
        <DessertGrid />
        <MakeYours />
        <Makers />
        <Visit />
      </main>
    </>
  );
}
