import type { Metadata } from "next";

/** What a link looks like when shared. The picture is the file beside the page. */
export function sharing(title: string, description: string, path: string): Metadata {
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
    },
    twitter: { card: "summary_large_image" },
  };
}
