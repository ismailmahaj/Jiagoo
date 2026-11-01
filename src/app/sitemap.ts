import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const paths = [
    "",
    "/notre-fondation",
    "/nos-actions",
    "/demander-de-laide",
    "/faire-un-don",
    "/nous-rejoindre",
    "/contact",
    "/mentions-legales",
    "/confidentialite",
    "/livres",
  ];
  return paths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
