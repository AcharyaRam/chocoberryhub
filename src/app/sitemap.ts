import type { MetadataRoute } from "next";
import { launched, siteUrl } from "@/data/site";
import { getPublicStoreData } from "@/lib/storefront";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!launched) return [];
  const { products } = await getPublicStoreData();
  return [
    "",
    "/desserts",
    ...products.filter((p) => p.isAvailable).map(({ slug }) => `/desserts/${slug}`),
    "/parties",
    "/find-us",
  ].map((path) => ({
    url: `${siteUrl}${path || "/"}`,
  }));
}
