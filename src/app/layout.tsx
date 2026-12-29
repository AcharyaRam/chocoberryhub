import type { Metadata, Viewport } from "next";
import { baseUrl, launched } from "@/data/site";
import { anek, geistMono, kalam, shrikhand } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: { default: "ChocoBerry Hub", template: "%s | ChocoBerry Hub" },
  robots: { index: launched, follow: launched },
  // Phones would otherwise turn prices and times into phone links.
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = { themeColor: "#4e1a06" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${anek.variable} ${shrikhand.variable} ${kalam.variable} ${geistMono.variable}`}
      // The loader's script marks this element before React arrives.
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
