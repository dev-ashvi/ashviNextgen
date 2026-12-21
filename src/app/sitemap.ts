import type { MetadataRoute } from "next";
import { getPublishedInsights } from "@/lib/insights/loader";
import { SITE_ORIGIN } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_ORIGIN;
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    { url: `${base}/build`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/transform`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/insights`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/research`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/contact`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.7 },
  ];

  // Strictly published insights only — drafts, placeholders, review, and archived routes excluded.
  const insightRoutes: MetadataRoute.Sitemap = getPublishedInsights().map((item) => ({
    url: `${base}/insights/${item.slug}`,
    lastModified: new Date(
      item.updatedAt ?? item.publishedAt ?? item.factsCheckedAt ?? Date.now(),
    ),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...insightRoutes];
}
