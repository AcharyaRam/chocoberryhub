import type { Metadata } from "next";
import { Listing } from "@/components/layout/Listing";
import { MenuBoard } from "@/components/menu/MenuBoard";
import { OpenTonight } from "@/components/menu/OpenTonight";
import { menuListing } from "@/lib/listing";
import { sharing } from "@/lib/sharing";

export const metadata: Metadata = {
  title: "Menu",
  ...sharing(
    "Menu | ChocoBerry Hub",
    "Brownie, strawberry and fruit desserts in milk, dark, white, double and triple chocolate, with every price.",
    "/menu",
  ),
};

export default function MenuPage() {
  return (
    <main>
      <Listing data={menuListing()} />
      <MenuBoard />
      <OpenTonight />
    </main>
  );
}
