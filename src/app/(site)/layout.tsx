import type { ReactNode } from "react";
import { CartPanel } from "@/components/cart/CartPanel";
import { Ending } from "@/components/ending/Ending";
import { PartyOnCall } from "@/components/ending/PlanParty";
import { MenuPanel } from "@/components/layout/MenuPanel";
import { OpeningLoader } from "@/components/layout/OpeningLoader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { TopBar } from "@/components/layout/TopBar";
import { OPENING_SCRIPT } from "@/components/opening/intro";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Before everything else: a slow phone paints whatever it has when it meets this script. */}
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      <OpeningLoader />
      <SmoothScroll />
      <TopBar />
      {children}
      <Ending />
      <MenuPanel />
      <CartPanel />
      <PartyOnCall />
    </>
  );
}
