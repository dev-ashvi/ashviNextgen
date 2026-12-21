import fs from "node:fs";
import path from "node:path";
import { loadArticleFromDirectory } from "./adapter";
import type { InsightArticle, InsightSummary } from "./types";

export const DEFAULT_INSIGHTS_DIR = path.join(
  process.cwd(),
  "content",
  "insights",
);

function toSummary(article: InsightArticle): InsightSummary {
  return {
    schemaVersion: article.schemaVersion,
    slug: article.slug,
    title: article.title,
    subtitle: article.subtitle,
    excerpt: article.excerpt,
    category: article.category,
    subtype: article.subtype,
    tags: article.tags,
    author: article.author,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    readingTimeMinutes: article.readingTimeMinutes,
    coverImage: article.coverImage,
    ogImage: article.ogImage,
    featured: article.featured,
    status: article.status,
    lang: article.lang,
  };
}

/**
 * Discovers every article slug under `content/insights/` (all lifecycle states).
 * Supports canonical editorial packages (`<slug>/ARTICLE.md`) and legacy
 * single-file packages (`<slug>/index.md` or `<slug>.md`).
 */
export function getAllInsightSlugs(
  insightsRoot: string = DEFAULT_INSIGHTS_DIR,
): string[] {
  if (!fs.existsSync(insightsRoot)) return [];
  const entries = fs.readdirSync(insightsRoot, { withFileTypes: true });
  const slugs = new Set<string>();

  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name.startsWith("_")) continue;
    if (entry.isDirectory()) {
      const canonical = path.join(insightsRoot, entry.name, "ARTICLE.md");
      const legacy = path.join(insightsRoot, entry.name, "index.md");
      if (fs.existsSync(canonical) || fs.existsSync(legacy)) {
        slugs.add(entry.name);
      }
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      slugs.add(entry.name.replace(/\.md$/, ""));
    }
  }

  return [...slugs].sort();
}

export function getInsightBySlug(
  slug: string,
  insightsRoot: string = DEFAULT_INSIGHTS_DIR,
): InsightArticle | null {
  return loadArticleFromDirectory(insightsRoot, slug);
}

/**
 * Returns ALL insights regardless of status (for build-time validation and
 * authorized staging/dev preview ONLY). Never expose directly in public routes.
 */
export function getAllInsightsIncludingUnpublished(
  insightsRoot: string = DEFAULT_INSIGHTS_DIR,
): InsightSummary[] {
  const slugs = getAllInsightSlugs(insightsRoot);
  const summaries: InsightSummary[] = [];

  for (const slug of slugs) {
    const article = getInsightBySlug(slug, insightsRoot);
    if (!article) continue;
    summaries.push(toSummary(article));
  }

  return summaries.sort((a, b) => {
    const da = new Date(a.publishedAt ?? a.factsCheckedAt ?? "1970-01-01").getTime();
    const db = new Date(b.publishedAt ?? b.factsCheckedAt ?? "1970-01-01").getTime();
    return db - da;
  });
}

/**
 * Returns ONLY `published` insights.
 * Used by public `/insights` listings, `sitemap.ts`, RSS/feeds, and related articles.
 */
export function getPublishedInsights(
  insightsRoot: string = DEFAULT_INSIGHTS_DIR,
): InsightSummary[] {
  return getAllInsightsIncludingUnpublished(insightsRoot).filter(
    (item) => item.status === "published",
  );
}

/**
 * Returns ONLY `published` slugs for `generateStaticParams()`.
 */
export function getPublishedInsightSlugs(
  insightsRoot: string = DEFAULT_INSIGHTS_DIR,
): string[] {
  return getPublishedInsights(insightsRoot).map((item) => item.slug);
}

/**
 * Backwards-compatible public accessor — strictly returns published insights only.
 */
export function getAllInsights(
  insightsRoot: string = DEFAULT_INSIGHTS_DIR,
): InsightSummary[] {
  return getPublishedInsights(insightsRoot);
}

/**
 * Returns related articles strictly from the `published` pool so unpublished
 * or archived content can never leak into public related-reading surfaces.
 */
export function getRelatedInsights(
  article: InsightArticle,
  limit = 3,
  insightsRoot: string = DEFAULT_INSIGHTS_DIR,
): InsightSummary[] {
  const published = getPublishedInsights(insightsRoot).filter(
    (item) => item.slug !== article.slug,
  );
  if (!published.length) return [];

  const picked: InsightSummary[] = [];
  const seen = new Set<string>();

  for (const slug of article.relatedSlugs) {
    const match = published.find((item) => item.slug === slug);
    if (match && !seen.has(match.slug)) {
      picked.push(match);
      seen.add(match.slug);
    }
    if (picked.length >= limit) return picked;
  }

  const sameCategory = published.filter(
    (item) => item.category === article.category && !seen.has(item.slug),
  );
  for (const item of sameCategory) {
    picked.push(item);
    seen.add(item.slug);
    if (picked.length >= limit) return picked;
  }

  for (const item of published) {
    if (!seen.has(item.slug)) {
      picked.push(item);
      seen.add(item.slug);
    }
    if (picked.length >= limit) break;
  }

  return picked;
}
