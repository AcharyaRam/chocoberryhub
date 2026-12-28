import { Anek_Gujarati, Kalam, Shrikhand } from "next/font/google";

/**
 * Reading text, prices and controls. Has its own rupee sign and Gujarati.
 *
 * Not fetched ahead: Chrome shows nothing at all until fonts asked for ahead
 * have come, up to half a second on a slow phone. Until this one arrives a
 * stand-in of the same size is used, so nothing moves. The two below are small,
 * and the headline must never be seen in another letter.
 */
export const anek = Anek_Gujarati({
  preload: false,
  subsets: ["latin", "latin-ext"],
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
