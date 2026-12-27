import type { MetadataRoute } from "next";
import { launched, siteUrl } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  if (!launched) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
