import type { Metadata, Viewport } from "next";
import { anek, shrikhand } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ChocoBerry Hub", template: "%s | ChocoBerry Hub" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#4e1a06" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${anek.variable} ${shrikhand.variable}`}
      // The loader's script marks this element before React arrives.
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
