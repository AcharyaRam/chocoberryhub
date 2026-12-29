import type { Metadata } from "next";
import { HowItWorks } from "@/components/visit/HowItWorks";
import { OpenNow } from "@/components/visit/OpenNow";
import { Where } from "@/components/visit/Where";
import { stall } from "@/data/stall";
import { homePicture, sharing } from "@/lib/sharing";

export const metadata: Metadata = {
  title: "Find us",
  ...sharing(
    "Find us | ChocoBerry Hub",
    `${stall.address}. ${stall.hours}, every night. Directions, phone numbers and how to order.`,
    "/find-us",
    homePicture,
  ),
};

/** One link that answers "Where are you, and are you open?" */
export default function FindUsPage() {
  return (
    <main>
      <OpenNow />
      <Where />
      <HowItWorks />
    </main>
  );
}
