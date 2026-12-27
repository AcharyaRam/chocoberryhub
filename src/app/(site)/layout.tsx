import type { ReactNode } from "react";
import { CartPanel } from "@/components/cart/CartPanel";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MenuPanel } from "@/components/layout/MenuPanel";
import { SmoothScroll } from "@/components/layout/SmoothScroll";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Header />
      {children}
      <Footer />
      <MenuPanel />
      <CartPanel />
    </>
  );
}
