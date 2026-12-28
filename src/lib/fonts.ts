import { Anek_Gujarati, Kalam, Shrikhand } from "next/font/google";

/** Reading text, prices and controls. Has its own rupee sign and Gujarati. */
export const anek = Anek_Gujarati({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-anek",
});

/** Headlines. Chosen by the owner at the end of Phase 1. */
export const shrikhand = Shrikhand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-shrikhand",
});

/** Small handwritten notes. Never for reading text or prices. */
export const kalam = Kalam({ weight: "700", subsets: ["latin"], variable: "--font-hand" });
