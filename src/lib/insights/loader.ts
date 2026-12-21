import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { resolveAuthor } from "./authors";
import {
  INSIGHT_CATEGORIES,
  type ComparisonTableData,
  type InsightArticle,
  type InsightCategory,
  type InsightDataPackage,
  type InsightFrontmatter,
  type InsightSummary,
} from "./types";
import { estimateReadingTimeMinutes, extractTocFromTokens } from "./utils";

const INSIGHTS_DIR = path.join(process.cwd(), "content", "insights");

function isValidCategory(value: unknown): value is InsightCategory {
  return typeof value === "string" && value in INSIGHT_CATEGORIES;
}

function readDataPackage(slug: string): InsightDataPackage {
  const jsonPath = path.join(INSIGHTS_DIR, slug, "data.json");
  if (!fs.existsSync(jsonPath)) return {};
  try {
    const raw = fs.readFileSync(jsonPath, "utf8");
    return JSON.parse(raw) as InsightDataPackage;
  } catch {
    return {};
  }
}

function resolveMarkdownPath(slug: string): string | null {
  const folderEntry = path.join(INSIGHTS_DIR, slug, "index.md");
  if (fs.existsSync(folderEntry)) return folderEntry;
  const flatEntry = path.join(INSIGHTS_DIR, `${slug}.md`);
  if (fs.existsSync(flatEntry)) return flatEntry;
  return null;
}

/**
 * Returns every valid article slug discovered under `content/insights/`.
 * Supports both `content/insights/<slug>/index.md` and `content/insights/<slug>.md`.
 */
export function getAllInsightSlugs(): string[] {
  if (!fs.existsSync(INSIGHTS_DIR)) return [];
  const entries = fs.readdirSync(INSIGHTS_DIR, { withFileTypes: true });
  const slugs = new Set<string>();

  for (const entry of entries) {
    if (entry.name.startsWith(".") || entry.name.startsWith("_")) continue;
    if (entry.isDirectory()) {
      const md = path.join(INSIGHTS_DIR, entry.name, "index.md");
      if (fs.existsSync(md)) slugs.add(entry.name);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      slugs.add(entry.name.replace(/\.md$/, ""));
    }
  }

  return [...slugs].sort();
}

export function getInsightBySlug(slug: string): InsightArticle | null {
  // Reject path traversal segments
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(slug)) return null;

  const mdPath = resolveMarkdownPath(slug);
  if (!mdPath) return null;

  const raw = fs.readFileSync(mdPath, "utf8");
  const { data, content } = matter(raw);
  const fm = data as Partial<InsightFrontmatter>;

  const dataPkg = readDataPackage(slug);
  const tokens = marked.lexer(content, { gfm: true });
  const toc = extractTocFromTokens(
    tokens as Array<{ type: string; depth?: number; text?: string }>,
  );

  const category: InsightCategory = isValidCategory(fm.category)
    ? fm.category
    : "research-publication";

  const author = resolveAuthor(fm.authorId, fm.author);
  const readingTimeMinutes =
    typeof fm.readingTimeMinutes === "number" && fm.readingTimeMinutes > 0
      ? Math.round(fm.readingTimeMinutes)
      : estimateReadingTimeMinutes(content);

  const tables: Record<string, ComparisonTableData> = {};
  for (const table of dataPkg.tables ?? []) {
    if (table?.id) tables[table.id] = table;
  }

  const references = [
    ...(fm.references ?? []),
    ...(dataPkg.references ?? []),
  ];

  const keyFindings = [
    ...(fm.keyFindings ?? []),
    ...(dataPkg.keyFindings ?? []),
  ];

  return {
    slug,
    title: fm.title ?? slug,
    subtitle: fm.subtitle,
    excerpt: fm.excerpt ?? "",
    category,
    tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
    author,
    publishedAt: fm.publishedAt ?? new Date().toISOString().slice(0, 10),
    updatedAt: fm.updatedAt,
    readingTimeMinutes,
    coverImage: fm.coverImage,
    ogImage: fm.ogImage ?? fm.coverImage?.src,
    featured: Boolean(fm.featured),
    status: fm.status === "placeholder" ? "placeholder" : "published",
    content,
    toc,
    keyFindings,
    references,
    tables,
    relatedSlugs: Array.isArray(fm.relatedSlugs)
      ? fm.relatedSlugs.map(String)
      : [],
  };
}

export function getAllInsights(): InsightSummary[] {
  const slugs = getAllInsightSlugs();
  const summaries: InsightSummary[] = [];

  for (const slug of slugs) {
    const article = getInsightBySlug(slug);
    if (!article) continue;
    summaries.push({
      slug: article.slug,
      title: article.title,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      category: article.category,
      tags: article.tags,
      author: article.author,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt,
      readingTimeMinutes: article.readingTimeMinutes,
      coverImage: article.coverImage,
      ogImage: article.ogImage,
      featured: article.featured,
      status: article.status,
    });
  }

  return summaries.sort((a, b) => {
    const da = new Date(a.publishedAt).getTime();
    const db = new Date(b.publishedAt).getTime();
    return db - da;
  });
}

export function getRelatedInsights(
  article: InsightArticle,
  limit = 3,
): InsightSummary[] {
  const all = getAllInsights().filter((item) => item.slug !== article.slug);
  if (!all.length) return [];

  const picked: InsightSummary[] = [];
  const seen = new Set<string>();

  for (const slug of article.relatedSlugs) {
    const match = all.find((item) => item.slug === slug);
    if (match && !seen.has(match.slug)) {
      picked.push(match);
      seen.add(match.slug);
    }
    if (picked.length >= limit) return picked;
  }

  // Prefer same category next, then most recent
  const sameCategory = all.filter(
    (item) => item.category === article.category && !seen.has(item.slug),
  );
  for (const item of sameCategory) {
    picked.push(item);
    seen.add(item.slug);
    if (picked.length >= limit) return picked;
  }

  for (const item of all) {
    if (!seen.has(item.slug)) {
      picked.push(item);
      seen.add(item.slug);
    }
    if (picked.length >= limit) break;
  }

  return picked;
}
