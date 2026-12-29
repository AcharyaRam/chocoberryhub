import { Suspense, type ReactNode } from "react";
import { CartPanel } from "@/components/cart/CartPanel";
import { Ending } from "@/components/ending/Ending";
import { MenuPanel } from "@/components/layout/MenuPanel";
import { OpeningLoader } from "@/components/layout/OpeningLoader";
import { Ribbon } from "@/components/layout/Ribbon";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { fallbackStoreData, StoreProvider } from "@/components/layout/StoreProvider";
import { TopBar } from "@/components/layout/TopBar";
import { OPENING_SCRIPT } from "@/components/opening/intro";
import { getPublicStoreData } from "@/lib/storefront";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Before everything else: a slow phone paints whatever it has when it meets this script. */}
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      <OpeningLoader />
      <Suspense fallback={<StoreProvider data={fallbackStoreData}>{children}</StoreProvider>}>
        <StoreShell>{children}</StoreShell>
      </Suspense>
    </>
  );
}

async function StoreShell({ children }: { children: ReactNode }) {
  const data = await getPublicStoreData();
  return (
    <StoreProvider data={data}>
      <SmoothScroll />
      <TopBar />
      {children}
      <Ending />
      <MenuPanel />
      <CartPanel />
      <Ribbon />
    </StoreProvider>
  );
}
