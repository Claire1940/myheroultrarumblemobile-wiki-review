import type { MetadataRoute } from "next";
import { siteUrl, previewMode } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  return previewMode || !siteUrl
    ? { rules: { userAgent: "*", disallow: "/" } }
    : { rules: { userAgent: "*", allow: "/" }, sitemap: siteUrl + "/sitemap.xml" };
}
