import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/espace-donateur", "/api/", "/account"],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
