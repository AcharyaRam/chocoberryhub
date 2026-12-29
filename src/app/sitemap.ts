import type { MetadataRoute } from "next";
import { menu } from "@/data/menu";
import { launched, siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!launched) return [];
  return ["", "/desserts", ...menu.map(({ slug }) => `/desserts/${slug}`), "/parties", "/find-us"].map((path) => ({
    url: `${siteUrl}${path || "/"}`,
  }));
}
