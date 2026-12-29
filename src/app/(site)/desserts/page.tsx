import type { Metadata } from "next";
import { Suspense } from "react";
import { Listing } from "@/components/layout/Listing";
import { MenuBoard } from "@/components/menu/MenuBoard";
import { OpenTonight } from "@/components/visit/OpenTonight";
import { menuListing } from "@/lib/listing";
import { sharing } from "@/lib/sharing";
import { getPublicStoreData } from "@/lib/storefront";

export const metadata: Metadata = {
  title: "Desserts",
  ...sharing(
    "Desserts | ChocoBerry Hub",
    "Brownie, strawberry and fruit desserts in milk, dark, white, double and triple chocolate, with every price.",
    "/desserts",
  ),
};

async function LiveMenuListing() {
  const data = await getPublicStoreData();
  return <Listing data={menuListing(data)} />;
}

export default function DessertsPage() {
  return (
    <main>
      <Suspense fallback={<Listing data={menuListing()} />}>
        <LiveMenuListing />
      </Suspense>
      <MenuBoard />
      <OpenTonight />
    </main>
  );
}
