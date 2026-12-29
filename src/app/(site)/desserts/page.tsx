import type { Metadata } from "next";
import { Listing } from "@/components/layout/Listing";
import { MenuBoard } from "@/components/menu/MenuBoard";
import { OpenTonight } from "@/components/visit/OpenTonight";
import { menuListing } from "@/lib/listing";
import { sharing } from "@/lib/sharing";

export const metadata: Metadata = {
  title: "Desserts",
  ...sharing(
    "Desserts | ChocoBerry Hub",
    "Brownie, strawberry and fruit desserts in milk, dark, white, double and triple chocolate, with every price.",
    "/desserts",
  ),
};

export default function DessertsPage() {
  return (
    <main>
      <Listing data={menuListing()} />
      <MenuBoard />
      <OpenTonight />
    </main>
  );
}
