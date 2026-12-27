import { Anek_Gujarati, Bagel_Fat_One, Shrikhand } from "next/font/google";

/** Reading text, prices and controls. Has its own rupee sign and Gujarati. */
export const anek = Anek_Gujarati({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-anek",
});

/** Headline candidates. The two that are not chosen get removed after Phase 1. */
export const shrikhand = Shrikhand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-shrikhand",
});

export const bagel = Bagel_Fat_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bagel",
});
