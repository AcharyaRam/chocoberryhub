import type { Metadata } from "next";

/** The home page's, also for pages without a picture of their own yet. */
export const homePicture = {
  url: "/opengraph-image.jpg",
  alt: "A large strawberry behind the words Real Strawberries. Real happiness. ChocoBerry Hub.",
};

/**
 * What a link looks like when shared. The picture is the file beside the page.
 * The home page's is a folder above it, where search engines look for it, so
 * that one has to be named.
 */
export function sharing(title: string, description: string, path: string, picture?: { url: string; alt: string }): Metadata {
  return {
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "ChocoBerry Hub",
      locale: "en_IN",
      type: "website",
      ...(picture && { images: [{ ...picture, width: 1200, height: 630 }] }),
    },
    twitter: { card: "summary_large_image" },
  };
}
