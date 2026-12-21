import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { resolveAuthor } from "./authors";
import {
  normalizeEvidenceCategory,
  parseInlineAnnotations,
  type CoreEvidenceCategory,
} from "./evidence";
import { isValidSlug, sanitizeAssetPath, sanitizeHref } from "./sanitize";
import {
  INSIGHT_CATEGORIES,
  INSIGHTS_SCHEMA_VERSION,
  VALID_INSIGHT_STATUSES,
  type InsightArticle,
  type InsightCategory,
  type InsightFrontmatter,
  type InsightReference,
  type InsightStatus,
  type PublicationBlocker,
  type StructuredBlocksPayload,
  type StructuredBlocksRegistry,
  type VisualAssetManifestEntry,
} from "./types";
import { estimateReadingTimeMinutes, extractTocFromTokens } from "./utils";

/**
 * Deterministic Editorial Package Adapter (Schema v1.0).
 *
 * Consumes Claude's canonical editorial package directly without duplicating
 * factual content into secondary files:
 *   content/insights/<slug>/
 *     ARTICLE.md          (canonical editorial prose + block embeds)
 *     METADATA.md         (YAML frontmatter metadata, disclosure, methodology, changelog)
 *     SOURCES.md          (canonical source registry)
 *     comparison.json     (schema-versioned structured editorial blocks)
 *     VISUALS.md          (optional visual manifest with L1/L2/L3 metadata)
 *     BLOCKERS.md         (pre-publication checklist; unchecked items block publish)
 *     CURSOR_HANDOFF.md   (engineering notes; never rendered)
 *
 * Also supports single-file `index.md` + optional `data.json` packages seamlessly.
 */

const CATEGORY_ALIASES: Record<string, InsightCategory> = {
  research: "research",
  "research-publication": "research",
  "technical-research": "research",
  guides: "guides",
  guide: "guides",
  "practical-guide": "guides",
  perspectives: "perspectives",
  perspective: "perspectives",
  "founder-perspective": "perspectives",
  transformation: "transformation",
  "transformation-insight": "transformation",
  "business-transformation": "transformation",
};

function normalizeCategory(
  raw: unknown,
  existingSubtype?: string,
): { category: InsightCategory; subtype?: string } {
  if (typeof raw === "string") {
    const key = raw.trim().toLowerCase();
    if (key === "technical-research") {
      return {
        category: "research",
        subtype: existingSubtype ?? "technical-research",
      };
    }
    if (key in CATEGORY_ALIASES) {
      return { category: CATEGORY_ALIASES[key], subtype: existingSubtype };
    }
    if (key in INSIGHT_CATEGORIES) {
      return { category: key as InsightCategory, subtype: existingSubtype };
    }
  }
  return { category: "research", subtype: existingSubtype };
}

function normalizeStatus(raw: unknown): InsightStatus {
  if (
    typeof raw === "string" &&
    VALID_INSIGHT_STATUSES.includes(raw.trim().toLowerCase() as InsightStatus)
  ) {
    return raw.trim().toLowerCase() as InsightStatus;
  }
  return "draft";
}

function readOptionalFile(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, "utf8");
}

/**
 * Parses `SOURCES.md` in either of two deterministic formats:
 * 1. YAML frontmatter with `sources:` or `references:` array (preferred machine-safe format)
 * 2. Standardized Markdown headings:
 *      ### [S1] Source Title
 *      - Source: Publisher Name
 *      - Year: 2026
 *      - URL: https://...
 *      - Accessed: 2026-12-21
 *      - Type: primary-source
 *      - Note: Optional context
 */
export function parseSourcesMarkdown(raw: string): InsightReference[] {
  const parsed = matter(raw);
  const fm = parsed.data as {
    sources?: InsightReference[];
    references?: InsightReference[];
  };
  const frontmatterRefs = fm.sources ?? fm.references;
  if (Array.isArray(frontmatterRefs) && frontmatterRefs.length > 0) {
    return frontmatterRefs.map((ref) => ({
      ...ref,
      id: String(ref.id).trim(),
      url: ref.url ? (sanitizeHref(ref.url) ?? undefined) : undefined,
      evidenceType: ref.evidenceType
        ? (normalizeEvidenceCategory(ref.evidenceType) ?? undefined)
        : undefined,
    }));
  }

  const refs: InsightReference[] = [];
  const sections = parsed.content.split(/^###\s+/m).slice(1);
  for (const section of sections) {
    const lines = section.split(/\r?\n/);
    const header = lines[0]?.trim() ?? "";
    const match = header.match(/^\[?(S?\d+)\]?\s*(.+)$/);
    if (!match) continue;

    const id = match[1].trim();
    const title = match[2].trim();
    const fields: Record<string, string> = {};

    for (const line of lines.slice(1)) {
      const m = line.match(/^\s*[-*]\s*([A-Za-z][A-Za-z\s_-]+):\s*(.+)$/);
      if (m) {
        fields[m[1].trim().toLowerCase()] = m[2].trim();
      }
    }

    const rawUrl = fields.url || fields.link;
    const rawType = fields.type || fields["evidence type"] || fields.evidence;

    refs.push({
      id,
      title,
      source: fields.source || fields.publisher || fields.publication || "Unspecified source",
      year: fields.year,
      url: rawUrl ? (sanitizeHref(rawUrl) ?? undefined) : undefined,
      accessedAt: fields.accessed || fields["accessed at"],
      note: fields.note || fields.notes,
      evidenceType: rawType
        ? (normalizeEvidenceCategory(rawType) ?? undefined)
        : undefined,
    });
  }

  return refs;
}

/**
 * Parses `VISUALS.md` frontmatter `visuals:` array (if provided).
 */
export function parseVisualsMarkdown(raw: string): VisualAssetManifestEntry[] {
  const parsed = matter(raw);
  const fm = parsed.data as { visuals?: VisualAssetManifestEntry[] };
  if (!Array.isArray(fm.visuals)) return [];
  return fm.visuals
    .filter((v) => v && typeof v.id === "string" && typeof v.src === "string")
    .map((v) => ({
      ...v,
      src: sanitizeAssetPath(v.src) ?? v.src,
      visualLanguage:
        v.visualLanguage === "L1" ||
        v.visualLanguage === "L2" ||
        v.visualLanguage === "L3"
          ? v.visualLanguage
          : "L2",
    }));
}

/**
 * Parses `BLOCKERS.md` task checklist items (`- [ ]` unresolved, `- [x]` resolved).
 */
export function parseBlockersMarkdown(raw: string): PublicationBlocker[] {
  const blockers: PublicationBlocker[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (!m) continue;
    blockers.push({
      resolved: m[1].toLowerCase() === "x",
      text: m[2].trim(),
    });
  }
  return blockers;
}

function indexById<T extends { id: string }>(
  items: T[] | undefined,
): Record<string, T> {
  const map: Record<string, T> = {};
  for (const item of items ?? []) {
    if (item?.id) map[item.id] = item;
  }
  return map;
}

function emptyRegistry(): StructuredBlocksRegistry {
  return {
    tables: {},
    recommendations: {},
    comparisons: {},
    findings: {},
    charts: {},
    timelines: {},
    frameworks: {},
    scorecards: {},
  };
}

function buildBlocksRegistry(
  payload: StructuredBlocksPayload | null,
): StructuredBlocksRegistry {
  if (!payload) return emptyRegistry();
  return {
    tables: indexById(payload.tables),
    recommendations: indexById(payload.recommendations),
    comparisons: indexById(payload.comparisons),
    findings: indexById(payload.findings),
    charts: indexById(payload.charts),
    timelines: indexById(payload.timelines),
    frameworks: indexById(payload.frameworks),
    scorecards: indexById(payload.scorecards),
  };
}

function collectUsedEvidenceCategories(
  content: string,
  blocks: StructuredBlocksRegistry,
  references: InsightReference[],
): CoreEvidenceCategory[] {
  const used = new Set<CoreEvidenceCategory>();

  for (const seg of parseInlineAnnotations(content)) {
    if (seg.type === "annotation") {
      for (const id of seg.evidenceIds) used.add(id);
    }
  }

  const addList = (list?: CoreEvidenceCategory[]) => {
    for (const raw of list ?? []) {
      const norm = normalizeEvidenceCategory(raw);
      if (norm) used.add(norm);
    }
  };

  for (const rec of Object.values(blocks.recommendations)) {
    for (const item of rec.items) addList(item.evidence);
  }
  for (const comp of Object.values(blocks.comparisons)) {
    for (const row of Object.values(comp.cells)) {
      for (const cell of Object.values(row)) {
        if (typeof cell !== "string") addList(cell.evidence);
      }
    }
  }
  for (const f of Object.values(blocks.findings)) {
    for (const item of f.items) addList(item.evidence);
  }
  for (const ch of Object.values(blocks.charts)) {
    for (const item of ch.items) addList(item.evidence);
  }
  for (const tl of Object.values(blocks.timelines)) {
    for (const m of tl.milestones) addList(m.evidence);
  }
  for (const sc of Object.values(blocks.scorecards)) {
    for (const c of sc.criteria) addList(c.evidence);
  }
  for (const ref of references) {
    if (ref.evidenceType) used.add(ref.evidenceType);
  }

  return [...used];
}

export function loadArticleFromDirectory(
  insightsRoot: string,
  slug: string,
): InsightArticle | null {
  if (!isValidSlug(slug)) return null;

  const dirPath = path.join(insightsRoot, slug);
  const articleMdPath = path.join(dirPath, "ARTICLE.md");
  const metadataMdPath = path.join(dirPath, "METADATA.md");
  const legacyFolderMd = path.join(dirPath, "index.md");
  const legacyFlatMd = path.join(insightsRoot, `${slug}.md`);

  const isCanonicalPackage = fs.existsSync(articleMdPath);
  const mdPath = isCanonicalPackage
    ? articleMdPath
    : fs.existsSync(legacyFolderMd)
      ? legacyFolderMd
      : fs.existsSync(legacyFlatMd)
        ? legacyFlatMd
        : null;

  if (!mdPath) return null;

  const articleRaw = fs.readFileSync(mdPath, "utf8");
  const articleParsed = matter(articleRaw);

  // Merge METADATA.md frontmatter (canonical) with any frontmatter in ARTICLE.md
  let metaFm: Partial<InsightFrontmatter> = {};
  if (isCanonicalPackage) {
    const metadataRaw = readOptionalFile(metadataMdPath);
    if (metadataRaw) {
      metaFm = matter(metadataRaw).data as Partial<InsightFrontmatter>;
    }
  }

  const fm: Partial<InsightFrontmatter> = {
    ...(articleParsed.data as Partial<InsightFrontmatter>),
    ...metaFm,
  };

  // Structured data: comparison.json (canonical) or data.json (legacy)
  const jsonPath = isCanonicalPackage
    ? path.join(dirPath, "comparison.json")
    : path.join(dirPath, "data.json");
  let jsonPayload: (StructuredBlocksPayload & {
    references?: InsightReference[];
    keyFindings?: string[];
  }) | null = null;

  const jsonRaw = readOptionalFile(jsonPath);
  if (jsonRaw) {
    try {
      jsonPayload = JSON.parse(jsonRaw);
    } catch {
      jsonPayload = null;
    }
  }

  // Canonical SOURCES.md (falls back to frontmatter / data.json references)
  const sourcesRaw = isCanonicalPackage
    ? readOptionalFile(path.join(dirPath, "SOURCES.md"))
    : null;
  const sourcesFromFile = sourcesRaw ? parseSourcesMarkdown(sourcesRaw) : [];

  const mergedRefsMap = new Map<string, InsightReference>();
  for (const ref of [
    ...sourcesFromFile,
    ...(fm.references ?? []),
    ...(jsonPayload?.references ?? []),
  ]) {
    const id = String(ref.id).trim();
    if (id && !mergedRefsMap.has(id)) {
      mergedRefsMap.set(id, {
        ...ref,
        id,
        url: ref.url ? (sanitizeHref(ref.url) ?? undefined) : undefined,
      });
    }
  }
  const references = [...mergedRefsMap.values()];

  // Visuals & blockers
  const visualsRaw = isCanonicalPackage
    ? readOptionalFile(path.join(dirPath, "VISUALS.md"))
    : null;
  const visuals = visualsRaw ? parseVisualsMarkdown(visualsRaw) : [];

  const blockersRaw = isCanonicalPackage
    ? readOptionalFile(path.join(dirPath, "BLOCKERS.md"))
    : null;
  const blockers = blockersRaw ? parseBlockersMarkdown(blockersRaw) : [];

  const blocks = buildBlocksRegistry(jsonPayload);
  const content = articleParsed.content;
  const tokens = marked.lexer(content, { gfm: true });
  const toc = extractTocFromTokens(
    tokens as Array<{ type: string; depth?: number; text?: string }>,
  );

  const { category, subtype } = normalizeCategory(fm.category, fm.subtype);
  const status = normalizeStatus(fm.status);
  const author = resolveAuthor(fm.authorId, fm.author);

  const coverFromVisuals = visuals.find((v) => v.id === "cover");
  const coverCandidate =
    fm.coverImage ??
    (coverFromVisuals
      ? {
          src: coverFromVisuals.src,
          alt: coverFromVisuals.alt,
          caption: coverFromVisuals.caption,
          credit: coverFromVisuals.credit,
          width: coverFromVisuals.width,
          height: coverFromVisuals.height,
          visualLanguage: coverFromVisuals.visualLanguage,
        }
      : undefined);

  const safeCover =
    coverCandidate && sanitizeAssetPath(coverCandidate.src)
      ? {
          ...coverCandidate,
          src: sanitizeAssetPath(coverCandidate.src)!,
        }
      : undefined;

  const safeOgImage =
    sanitizeAssetPath(fm.ogImage) ?? safeCover?.src ?? undefined;

  const readingTimeMinutes =
    typeof fm.readingTimeMinutes === "number" && fm.readingTimeMinutes > 0
      ? Math.round(fm.readingTimeMinutes)
      : estimateReadingTimeMinutes(content);

  const keyFindings = [
    ...(fm.keyFindings ?? []),
    ...(jsonPayload?.keyFindings ?? []),
  ];

  const usedEvidenceCategories = collectUsedEvidenceCategories(
    content,
    blocks,
    references,
  );

  return {
    schemaVersion: fm.schemaVersion ?? INSIGHTS_SCHEMA_VERSION,
    packageFormat: isCanonicalPackage
      ? "editorial-package"
      : "legacy-single-file",
    slug,
    title: fm.title ?? slug,
    subtitle: fm.subtitle,
    excerpt: fm.excerpt ?? "",
    category,
    subtype,
    tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
    author,
    publishedAt: fm.publishedAt ?? new Date().toISOString().slice(0, 10),
    updatedAt: fm.updatedAt,
    readingTimeMinutes,
    coverImage: safeCover,
    ogImage: safeOgImage,
    featured: Boolean(fm.featured),
    status,
    disclosure: fm.disclosure,
    methodology: fm.methodology,
    content,
    toc,
    keyFindings,
    references,
    visuals,
    blockers,
    changelog: Array.isArray(fm.changelog) ? fm.changelog : [],
    blocks,
    tables: blocks.tables,
    relatedSlugs: Array.isArray(fm.relatedSlugs)
      ? fm.relatedSlugs.map(String)
      : [],
    usedEvidenceCategories,
  };
}
