import type { MetadataRoute } from "next";
import { menu } from "@/data/menu";
import { launched, siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!launched) return [];
  return ["", "/menu", ...menu.map(({ slug }) => `/menu/${slug}`)].map((path) => ({
    url: `${siteUrl}${path || "/"}`,
  }));
}
