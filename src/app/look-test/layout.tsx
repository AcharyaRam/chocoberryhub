import type { Metadata } from "next";
import { Kalam } from "next/font/google";
import { notFound } from "next/navigation";
import { CartPanel } from "@/components/cart/CartPanel";
import { MenuPanel } from "@/components/layout/MenuPanel";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import css from "@/components/look-test/look.module.css";
import { ReviewBar } from "@/components/look-test/ReviewBar";
import { TopBar } from "@/components/look-test/TopBar";

const kalam = Kalam({ weight: "700", subsets: ["latin"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: { absolute: "Look test | ChocoBerry Hub" },
  robots: { index: false, follow: false },
};

/**
 * Phase A of the redesign, for the owner to judge. The finished website answers
 * "nothing here", unless LOOK_TEST=1 is set to measure a production build.
 */
export default function LookTestLayout({ children }: LayoutProps<"/look-test">) {
  if (process.env.NODE_ENV === "production" && process.env.LOOK_TEST !== "1") notFound();
  return (
    <div className={`${css.page} ${kalam.variable}`}>
      <SmoothScroll />
      <TopBar />
      {children}
      <ReviewBar />
      <MenuPanel />
      <CartPanel />
    </div>
  );
}
