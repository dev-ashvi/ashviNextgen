import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { resolveAuthor } from "./authors";
import {
  normalizeEvidenceCategory,
  parseInlineAnnotations,
  type CoreEvidenceCategory,
  type EvidenceStandard,
} from "./evidence";
import { isValidSlug, sanitizeAssetPath, sanitizeHref } from "./sanitize";
import {
  INSIGHT_CATEGORIES,
  INSIGHTS_SCHEMA_VERSION,
  VALID_INSIGHT_STATUSES,
  type ComparisonV2Data,
  type InsightArticle,
  type InsightCategory,
  type InsightFrontmatter,
  type InsightReference,
  type InsightStatus,
  type PublicationBlocker,
  type PublishManifest,
  type StructuredBlocksPayload,
  type StructuredBlocksRegistry,
  type VisualAssetManifestEntry,
} from "./types";
import { estimateReadingTimeMinutes, extractTocFromTokens } from "./utils";

/**
 * Deterministic Editorial Bundle Adapter.
 *
 * Consumes Claude's unmodified canonical editorial bundle directly:
 *   content/insights/<slug>/
 *     ARTICLE.md              (editorial prose with `{#id}` anchors & evidence tags)
 *     comparison.json         (schema_version 2 structured facts & sources, OR schema v1.0 blocks)
 *     evidence-standard.json  (canonical active/reserved evidence taxonomy & explanations)
 *     publish-manifest.json   (SHA-256 hashes, validator status, publication_approved, robots)
 *     METADATA.md             (JSON block or YAML frontmatter metadata)
 *     SOURCES.md              (generated human-readable source register)
 *     VISUALS.md              (component & visual asset manifest)
 *     BLOCKERS.md             (open publication blockers table or checklist)
 *     CURSOR_HANDOFF.md       (non-rendered engineering notes)
 *
 * Never edits or duplicates factual files.
 */

const CATEGORY_ALIASES: Record<string, InsightCategory> = {
  research: "research",
  "research-publication": "research",
  "technical-research": "research",
  guides: "guides",
  guide: "guides",
  "practical-guide": "guides",
  "practical guide": "guides",
  perspectives: "perspectives",
  perspective: "perspectives",
  "founder-perspective": "perspectives",
  transformation: "transformation",
  "transformation-insight": "transformation",
  "business-transformation": "transformation",
};

function normalizeCategory(
  raw: unknown,
  tags?: string[],
  existingSubtype?: string,
): { category: InsightCategory; subtype?: string } {
  if (typeof raw === "string" && raw.trim()) {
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

  // Infer from editorial tags when METADATA.md JSON omits explicit `category`
  for (const tag of tags ?? []) {
    const k = tag.trim().toLowerCase();
    if (k in CATEGORY_ALIASES) {
      const cat = CATEGORY_ALIASES[k];
      return {
        category: cat,
        subtype:
          existingSubtype ?? (cat === "guides" ? "practical-guide" : undefined),
      };
    }
  }

  return { category: "research", subtype: existingSubtype };
}

function normalizeStatus(
  raw: unknown,
  manifest?: PublishManifest,
): InsightStatus {
  // Manifest `publication_approved: false` is an absolute publication gate
  if (manifest && manifest.publication_approved === false) {
    if (typeof raw === "string") {
      const lower = raw.toLowerCase();
      if (lower.includes("placeholder")) return "placeholder";
      if (lower.includes("archived")) return "archived";
      if (lower.includes("revised draft") || lower.includes("review") || lower.includes("staging")) {
        return "review";
      }
      if (lower.includes("draft")) return "draft";
    }
    return "review";
  }

  if (manifest && manifest.publication_approved === true) {
    return "published";
  }

  if (typeof raw === "string") {
    const lower = raw.trim().toLowerCase();
    if (VALID_INSIGHT_STATUSES.includes(lower as InsightStatus)) {
      return lower as InsightStatus;
    }
    if (lower.includes("revised draft") || lower.includes("review")) {
      return "review";
    }
    if (lower.includes("draft")) return "draft";
    if (lower.includes("placeholder")) return "placeholder";
  }
  return "draft";
}

function readOptionalFile(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, "utf8");
}

export function sha256Lf(text: string): string {
  const normalized = text.replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(normalized, "utf8").digest("hex");
}

/**
 * Parses `METADATA.md` in either format:
 * 1. YAML frontmatter (`--- ... ---`)
 * 2. Fenced JSON metadata block (` ```json { ... } ``` `) used by Claude's Rev 2 bundle
 */
export function parseMetadataMarkdown(raw: string): Partial<InsightFrontmatter> {
  const parsed = matter(raw);
  if (parsed.data && Object.keys(parsed.data).length > 0) {
    return parsed.data as Partial<InsightFrontmatter>;
  }

  const jsonMatch = raw.match(/```json\s*([\s\S]*?)```/i);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[1]) as Partial<InsightFrontmatter>;
    } catch {
      return {};
    }
  }

  return {};
}

/**
 * Parses `SOURCES.md` (YAML frontmatter `sources:` or `### [S1] ...` sections).
 * Note: For Schema v2 bundles, `comparison.json → sources` is the richer
 * structured registry and takes precedence.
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
    const match = header.match(/^\[?([A-Z]?\d+)\]?\s*(.+)$/);
    if (!match) continue;

    const id = match[1].trim();
    const title = match[2].trim();
    const fields: Record<string, string> = {};

    for (const line of lines.slice(1)) {
      const m = line.match(/^\s*[-*]\s*([A-Za-z][A-Za-z\s_-]+):\s*(.+)$/);
      if (m) fields[m[1].trim().toLowerCase()] = m[2].trim();
    }

    const rawUrl = fields.url || fields.link;
    const rawType = fields.type || fields["evidence type"] || fields.evidence;

    refs.push({
      id,
      title,
      source:
        fields.source ||
        fields.publisher ||
        fields.publication ||
        "Unspecified source",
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
 * Parses `BLOCKERS.md` in BOTH supported formats:
 * 1. Markdown task list (`- [ ] ...` / `- [x] ...`)
 * 2. Editorial Section A blocker table (`| B1 | **Item** | Open | Action | Owner |`)
 */
export function parseBlockersMarkdown(raw: string): PublicationBlocker[] {
  const blockers: PublicationBlocker[] = [];

  // Format 1: Markdown checkboxes
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (!m) continue;
    blockers.push({
      resolved: m[1].toLowerCase() === "x",
      text: m[2].trim(),
    });
  }

  // Format 2: Section A markdown table rows (`| B1 | ... | Open | ... | Owner |`)
  const sectionAMatch = raw.match(/##\s*A\.[\s\S]*?(?=\n##\s*[B-Z]\.|$)/);
  if (sectionAMatch) {
    for (const line of sectionAMatch[0].split(/\r?\n/)) {
      const m = line.match(
        /^\|\s*(B\d+)\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/,
      );
      if (!m) continue;
      const id = m[1].trim();
      const item = m[2].replace(/\*\*/g, "").trim();
      const statusText = m[3].trim();
      const owner = m[5].trim();
      // Contract §3.3: a row in BLOCKERS.md section A is open unless its Status cell starts with "Resolved".
      const isResolved = /^resolved\b/i.test(statusText);

      blockers.push({
        id,
        text: `${id}: ${item}`,
        owner,
        resolved: isResolved,
      });
    }
  }

  return blockers;
}

/**
 * Strips the standalone document preamble from `ARTICLE.md` in memory ONLY
 * (leading `# H1`, optional italicized dek, optional bold byline, and opening
 * `---`) because the website renders those fields via K1 Hero Lockup from
 * `METADATA.md` — keeping `ARTICLE.md` 100% untouched on disk for SHA-256 verification.
 */
export function stripStandalonePreamble(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let idx = 0;

  while (idx < lines.length && lines[idx].trim() === "") idx++;

  if (idx < lines.length && lines[idx].startsWith("# ")) {
    idx++;
    while (idx < lines.length) {
      const trimmed = lines[idx].trim();
      if (trimmed === "") {
        idx++;
        continue;
      }
      if (trimmed === "---") {
        idx++;
        break;
      }
      if (trimmed.startsWith("## ")) {
        break;
      }
      // Skip standalone dek (`*...*`) and standalone byline (`**By ...**`)
      if (
        (trimmed.startsWith("*") && trimmed.endsWith("*")) ||
        trimmed.startsWith("**By ")
      ) {
        idx++;
        continue;
      }
      break;
    }
  }

  return lines.slice(idx).join("\n").trimStart();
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

function convertV2SourcesToReferences(data: ComparisonV2Data): InsightReference[] {
  return (data.sources ?? []).map((src) => {
    const safeUrls = (src.urls ?? [])
      .map((u) => sanitizeHref(u))
      .filter((u): u is string => Boolean(u));
    return {
      id: src.id,
      kind: src.kind,
      title: src.title,
      source: src.kind,
      url: safeUrls[0],
      urls: safeUrls,
      checked: src.checked,
      accessedAt: src.checked,
      openedByAshviTech: src.opened_by_ashvitech,
      sponsorship: src.sponsorship,
      conflictOfInterest: src.conflict_of_interest,
      methodologyQuality: src.methodology_quality,
      note: src.note || undefined,
    };
  });
}

function collectUsedEvidenceCategories(
  content: string,
  blocks: StructuredBlocksRegistry,
  comparisonV2: ComparisonV2Data | undefined,
  references: InsightReference[],
  standard?: EvidenceStandard,
): CoreEvidenceCategory[] {
  const used = new Set<CoreEvidenceCategory>();

  for (const seg of parseInlineAnnotations(content, standard)) {
    if (seg.type === "annotation") {
      for (const id of seg.evidenceIds) used.add(id);
    }
  }

  const add = (raw?: string) => {
    if (!raw) return;
    const norm = normalizeEvidenceCategory(raw);
    if (norm) used.add(norm);
  };

  if (comparisonV2) {
    for (const p of comparisonV2.products ?? []) {
      for (const field of [
        p.where,
        p.initiative,
        p.approval_claim,
        p.approval_observed,
        p.price_us,
        p.availability,
        p.india_available,
        p.india_price,
      ]) {
        add(field?.label);
        for (const ev of field?.evidence ?? []) add(ev.label);
      }
    }
    for (const t of comparisonV2.timeline ?? []) add(t.label);
    for (const f of comparisonV2.test_findings ?? []) add(f.label);
  }

  for (const rec of Object.values(blocks.recommendations)) {
    for (const item of rec.items) item.evidence?.forEach(add);
  }
  for (const comp of Object.values(blocks.comparisons)) {
    for (const row of Object.values(comp.cells)) {
      for (const cell of Object.values(row)) {
        if (typeof cell !== "string") cell.evidence?.forEach(add);
      }
    }
  }
  for (const f of Object.values(blocks.findings)) {
    for (const item of f.items) item.evidence?.forEach(add);
  }
  for (const ch of Object.values(blocks.charts)) {
    for (const item of ch.items) item.evidence?.forEach(add);
  }
  for (const tl of Object.values(blocks.timelines)) {
    for (const m of tl.milestones) m.evidence?.forEach(add);
  }
  for (const sc of Object.values(blocks.scorecards)) {
    for (const c of sc.criteria) c.evidence?.forEach(add);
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

  let metaFm: Partial<InsightFrontmatter> = {};
  if (isCanonicalPackage) {
    const metadataRaw = readOptionalFile(metadataMdPath);
    if (metadataRaw) {
      metaFm = parseMetadataMarkdown(metadataRaw);
    }
  }

  const fm: Partial<InsightFrontmatter> = {
    ...(articleParsed.data as Partial<InsightFrontmatter>),
    ...metaFm,
  };

  // Optional manifest & evidence standard
  let manifest: PublishManifest | undefined;
  const manifestRaw = isCanonicalPackage
    ? readOptionalFile(path.join(dirPath, "publish-manifest.json"))
    : null;
  if (manifestRaw) {
    try {
      manifest = JSON.parse(manifestRaw) as PublishManifest;
    } catch {
      manifest = undefined;
    }
  }

  let evidenceStandard: EvidenceStandard | undefined;
  const standardRaw = isCanonicalPackage
    ? readOptionalFile(path.join(dirPath, "evidence-standard.json"))
    : null;
  if (standardRaw) {
    try {
      evidenceStandard = JSON.parse(standardRaw) as EvidenceStandard;
    } catch {
      evidenceStandard = undefined;
    }
  }

  // Structured data: comparison.json (v2 or v1) or legacy data.json
  const jsonPath = isCanonicalPackage
    ? path.join(dirPath, "comparison.json")
    : path.join(dirPath, "data.json");

  let comparisonV2: ComparisonV2Data | undefined;
  let v1Payload:
    | (StructuredBlocksPayload & {
        references?: InsightReference[];
        keyFindings?: string[];
      })
    | null = null;

  const jsonRaw = readOptionalFile(jsonPath);
  if (jsonRaw) {
    try {
      const parsedJson = JSON.parse(jsonRaw);
      if (parsedJson && parsedJson.schema_version === 2) {
        comparisonV2 = parsedJson as ComparisonV2Data;
      } else {
        v1Payload = parsedJson;
      }
    } catch {
      v1Payload = null;
    }
  }

  // Sources registry: comparison.json v2 `sources` (richest) > SOURCES.md > frontmatter/data.json
  const v2Refs = comparisonV2 ? convertV2SourcesToReferences(comparisonV2) : [];
  const sourcesRaw =
    isCanonicalPackage && v2Refs.length === 0
      ? readOptionalFile(path.join(dirPath, "SOURCES.md"))
      : null;
  const sourcesFromFile = sourcesRaw ? parseSourcesMarkdown(sourcesRaw) : [];

  const mergedRefsMap = new Map<string, InsightReference>();
  for (const ref of [
    ...v2Refs,
    ...sourcesFromFile,
    ...(fm.references ?? []),
    ...(v1Payload?.references ?? []),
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

  const visualsRaw = isCanonicalPackage
    ? readOptionalFile(path.join(dirPath, "VISUALS.md"))
    : null;
  const visuals = visualsRaw ? parseVisualsMarkdown(visualsRaw) : [];

  const blockersRaw = isCanonicalPackage
    ? readOptionalFile(path.join(dirPath, "BLOCKERS.md"))
    : null;
  const blockers = blockersRaw ? parseBlockersMarkdown(blockersRaw) : [];

  const blocks = buildBlocksRegistry(v1Payload);
  const content = stripStandalonePreamble(articleParsed.content);
  const tokens = marked.lexer(content, { gfm: true });
  const toc = extractTocFromTokens(
    tokens as Array<{ type: string; depth?: number; text?: string }>,
  );

  const tags = Array.isArray(fm.tags) ? fm.tags.map(String) : [];
  const { category, subtype } = normalizeCategory(fm.category, tags, fm.subtype);
  const status = normalizeStatus(fm.status, manifest);
  const author = resolveAuthor(fm.authorId, fm.author);

  const coverFromVisuals = visuals.find((v) => v.id === "cover");
  const coverMobileFromVisuals = visuals.find((v) => v.id === "cover-mobile");

  // Convention-named local assets under public/insights/<slug>/ allow approved
  // artwork integration prior to Editorial re-signing METADATA.md / VISUALS.md.
  // Explicit declarations in METADATA.md or VISUALS.md always take precedence.
  const publicArticleDir = path.join(process.cwd(), "public", "insights", slug);
  const conventionHeroDesktop = fs.existsSync(
    path.join(publicArticleDir, "hero-16x9.webp"),
  )
    ? `/insights/${slug}/hero-16x9.webp`
    : undefined;
  const conventionHeroMobile = fs.existsSync(
    path.join(publicArticleDir, "hero-4x3-mobile.webp"),
  )
    ? `/insights/${slug}/hero-4x3-mobile.webp`
    : undefined;
  const conventionOgImage = fs.existsSync(
    path.join(publicArticleDir, "og-1200x630.png"),
  )
    ? `/insights/${slug}/og-1200x630.png`
    : undefined;

  const ogObj =
    typeof fm.ogImage === "object" && fm.ogImage !== null ? fm.ogImage : null;
  const ogSrcRaw = typeof fm.ogImage === "string" ? fm.ogImage : ogObj?.src;

  const coverCandidate =
    fm.coverImage ??
    (coverFromVisuals
      ? {
          src: coverFromVisuals.src,
          mobileSrc: coverFromVisuals.mobileSrc ?? coverMobileFromVisuals?.src,
          alt: coverFromVisuals.alt,
          caption: coverFromVisuals.caption,
          credit: coverFromVisuals.credit,
          width: coverFromVisuals.width,
          height: coverFromVisuals.height,
          visualLanguage: coverFromVisuals.visualLanguage,
        }
      : conventionHeroDesktop
        ? {
            src: conventionHeroDesktop,
            mobileSrc: conventionHeroMobile,
            alt:
              ogObj?.alt ??
              `Editorial illustration for ${fm.title ?? slug}.`,
            width: 1600,
            height: 900,
            visualLanguage: "L3" as const,
          }
        : undefined);

  const safeCover =
    coverCandidate && sanitizeAssetPath(coverCandidate.src)
      ? {
          ...coverCandidate,
          src: sanitizeAssetPath(coverCandidate.src)!,
          mobileSrc: coverCandidate.mobileSrc
            ? (sanitizeAssetPath(coverCandidate.mobileSrc) ?? undefined)
            : undefined,
        }
      : undefined;

  const safeOgImage =
    sanitizeAssetPath(ogSrcRaw) ??
    sanitizeAssetPath(conventionOgImage) ??
    safeCover?.src ??
    undefined;
  const ogImageAlt = ogObj?.alt ?? safeCover?.alt;

  // Calculate reading time for the primary article only, excluding optional
  // `#research`, `#sources`, and `#changelog` sections when present.
  const primaryContentForReadingTime = content.split(
    /\n##\s+Research notes\s*\{#research\}|\n##\s+Sources\s*\{#sources\}/i,
  )[0];

  const readingTimeMinutes =
    typeof fm.readingTimeMinutes === "number" && fm.readingTimeMinutes > 0
      ? Math.round(fm.readingTimeMinutes)
      : estimateReadingTimeMinutes(primaryContentForReadingTime);

  const disclosureLine =
    typeof fm.disclosure === "string"
      ? fm.disclosure
      : fm.disclosure?.sponsorship;

  const disclosureObj =
    typeof fm.disclosure === "object" && fm.disclosure !== null
      ? fm.disclosure
      : disclosureLine
        ? { sponsorship: disclosureLine }
        : undefined;

  const factsCheckedAt =
    fm.factsCheckedAt ??
    comparisonV2?.facts_checked ??
    manifest?.facts_checked ??
    undefined;

  const publishedAt =
    fm.publishedAt === null
      ? null
      : typeof fm.publishedAt === "string" && fm.publishedAt.trim()
        ? fm.publishedAt
        : null;

  const updatedAt =
    fm.updatedAt === null
      ? null
      : typeof fm.updatedAt === "string" && fm.updatedAt.trim()
        ? fm.updatedAt
        : undefined;

  const keyFindings = [
    ...(fm.keyFindings ?? []),
    ...(v1Payload?.keyFindings ?? []),
  ];

  const usedEvidenceCategories = collectUsedEvidenceCategories(
    content,
    blocks,
    comparisonV2,
    references,
    evidenceStandard,
  );

  return {
    schemaVersion: comparisonV2
      ? "2"
      : (fm.schemaVersion ?? INSIGHTS_SCHEMA_VERSION),
    packageFormat: isCanonicalPackage
      ? "editorial-package"
      : "legacy-single-file",
    slug,
    title: fm.title ?? slug,
    seoTitle: fm.seoTitle,
    subtitle: fm.subtitle ?? fm.dek,
    shortDek: fm.shortDek,
    excerpt: fm.excerpt ?? fm.description ?? fm.dek ?? "",
    category,
    subtype,
    lang: fm.lang ?? "en-IN",
    tags,
    author,
    publishedAt,
    updatedAt,
    factsCheckedAt,
    readingTimeMinutes,
    coverImage: safeCover,
    ogImage: safeOgImage,
    ogImageAlt,
    featured: Boolean(fm.featured),
    status,
    publicationNumber: fm.publicationNumber
      ? String(fm.publicationNumber)
      : undefined,
    // Only kept when the section exists, so the header can never hold a dead link.
    methodologyAnchor: toc.some((t) => t.id === fm.methodologyAnchor)
      ? fm.methodologyAnchor
      : undefined,
    imageSizes: fm.imageSizes,
    bylineAffiliation: fm.bylineAffiliation,
    disclosureLine,
    disclosure: disclosureObj,
    methodology: fm.methodology,
    content,
    toc,
    keyFindings,
    references,
    visuals,
    blockers,
    changelog: Array.isArray(fm.changelog) ? fm.changelog : [],
    manifest,
    evidenceStandard,
    evidenceLabels:
      typeof fm.evidenceLabels === "boolean" ? fm.evidenceLabels : undefined,
    comparisonV2,
    blocks,
    tables: blocks.tables,
    relatedSlugs: Array.isArray(fm.relatedSlugs)
      ? fm.relatedSlugs.map(String)
      : [],
    usedEvidenceCategories,
  };
}
