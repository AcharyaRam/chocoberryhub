import type { Metadata } from "next";
import { Kalam } from "next/font/google";
import { notFound } from "next/navigation";
import { CartPanel } from "@/components/cart/CartPanel";
import { Footer } from "@/components/layout/Footer";
import { MenuPanel } from "@/components/layout/MenuPanel";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { TopBar } from "@/components/layout/TopBar";

const kalam = Kalam({ weight: "700", subsets: ["latin"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: { absolute: "New opening, preview | ChocoBerry Hub" },
  robots: { index: false, follow: false },
};

/**
 * Phase B of the redesign: the home page with its new opening, for the owner to
 * judge. The finished website answers "nothing here", unless LOOK_TEST=1 is set
 * to measure a production build.
 */
export default function PreviewLayout({ children }: LayoutProps<"/look-test/home">) {
  if (process.env.NODE_ENV === "production" && process.env.LOOK_TEST !== "1") notFound();
  return (
    <div className={kalam.variable}>
      <SmoothScroll />
      <TopBar />
      {children}
      <Footer />
      <MenuPanel />
      <CartPanel />
    </div>
  );
}
