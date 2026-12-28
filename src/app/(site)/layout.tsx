import type { ReactNode } from "react";
import { CartPanel } from "@/components/cart/CartPanel";
import { Footer } from "@/components/layout/Footer";
import { MenuPanel } from "@/components/layout/MenuPanel";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { TopBar } from "@/components/layout/TopBar";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <TopBar />
      {children}
      <Footer />
      <MenuPanel />
      <CartPanel />
    </>
  );
}
