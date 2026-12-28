import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CartPanel } from "@/components/cart/CartPanel";
import { Ending } from "@/components/ending/Ending";
import { MenuPanel } from "@/components/layout/MenuPanel";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { TopBar } from "@/components/layout/TopBar";

export const metadata: Metadata = {
  title: { absolute: "Phase D ending, for review | ChocoBerry Hub" },
  robots: { index: false, follow: false },
};

/**
 * Phase D, for the owner to judge: the home page with its new ending. Same parts
 * as the real one down to the desserts. The finished website answers "nothing
 * here", unless LOOK_TEST=1 is set for a production build.
 */
export default function PreviewLayout({ children }: LayoutProps<"/look-test/home">) {
  if (process.env.NODE_ENV === "production" && process.env.LOOK_TEST !== "1") notFound();
  return (
    <>
      <SmoothScroll />
      <TopBar />
      {children}
      <Ending />
      <MenuPanel />
      <CartPanel />
    </>
  );
}
