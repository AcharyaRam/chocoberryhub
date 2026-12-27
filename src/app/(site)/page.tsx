import type { Metadata } from "next";
import { Counter } from "@/components/home/Counter";
import { Makers } from "@/components/home/Makers";
import { Statement } from "@/components/home/Statement";
import { Story } from "@/components/home/Story";
import { Visit } from "@/components/home/Visit";
import { Listing } from "@/components/layout/Listing";
import { Loader } from "@/components/layout/Loader";
import { INTRO_SCRIPT } from "@/lib/intro";
import { stallListing } from "@/lib/listing";
import { sharing } from "@/lib/sharing";

const title = "ChocoBerry Hub | Strawberry and chocolate desserts in Vadodara";

export const metadata: Metadata = {
  title: { absolute: title },
  ...sharing(
    title,
    "Fresh strawberries and rich chocolate at Trident Complex, Racecourse, Vadodara. Open 10 PM to 3 AM. See the menu and order on WhatsApp for pickup.",
    "/",
  ),
};

export default function Home() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <Loader />
      <Listing data={stallListing()} />
      <main>
        <Story />
        <Statement />
        <Counter />
        <Makers />
        <Visit />
      </main>
    </>
  );
}
