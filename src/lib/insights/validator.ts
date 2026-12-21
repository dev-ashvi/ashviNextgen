import fs from "node:fs";
import path from "node:path";
import { marked, type Token, type Tokens } from "marked";
import { sha256Lf } from "./adapter";
import {
  isEvidenceCategoryActive,
  parseInlineAnnotations,
} from "./evidence";
import {
  DEFAULT_INSIGHTS_DIR,
  getAllInsightSlugs,
  getInsightBySlug,
} from "./loader";
import { isValidSlug, sanitizeAssetPath, sanitizeHref } from "./sanitize";
import { INSIGHT_CATEGORIES, type InsightArticle } from "./types";

export type ValidationSeverity = "error" | "warning";

export type ValidationIssue = {
  slug: string;
  code: string;
  severity: ValidationSeverity;
  message: string;
};

export type ArticleValidationResult = {
  slug: string;
  status: string;
  valid: boolean;
  issues: ValidationIssue[];
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$/;

/**
 * Contract §3.1 — all eight canonical editorial bundle roles that must be
 * present and hash-verified whenever `publish-manifest.json` ships.
 */
export const REQUIRED_MANIFEST_ROLES = [
  "article",
  "data",
  "standard",
  "metadata",
  "sources_register",
  "visuals",
  "blockers",
  "handoff",
] as const;

const BLOCK_DIRECTIVE_RE =
  /<!--\s*(?:block:(recommendations|comparison|findings|chart|timeline|framework|scorecard|table):([a-z0-9_-]+)|table:([a-z0-9_-]+))\s*-->/gi;

function publicAssetExists(publicRoot: string, assetPath: string): boolean {
  const safe = sanitizeAssetPath(assetPath);
  if (!safe || !safe.startsWith("/")) return false;
  const resolved = path.join(publicRoot, safe.replace(/^\/+/, ""));
  const normalizedRoot = path.resolve(publicRoot);
  const normalizedTarget = path.resolve(resolved);
  if (!normalizedTarget.startsWith(normalizedRoot)) return false;
  return fs.existsSync(normalizedTarget);
}

function walkTokens(tokens: Token[], visitor: (token: Token) => void) {
  for (const token of tokens) {
    visitor(token);
    if ("tokens" in token && Array.isArray(token.tokens)) {
      walkTokens(token.tokens as Token[], visitor);
    }
    if ("items" in token && Array.isArray(token.items)) {
      for (const item of token.items as Array<{ tokens?: Token[] }>) {
        if (Array.isArray(item.tokens)) walkTokens(item.tokens, visitor);
      }
    }
  }
}

export function validateInsightArticle(
  article: InsightArticle,
  {
    insightsRoot = DEFAULT_INSIGHTS_DIR,
    publicRoot = path.join(process.cwd(), "public"),
  }: { insightsRoot?: string; publicRoot?: string } = {},
): ArticleValidationResult {
  const issues: ValidationIssue[] = [];
  const isPublished = article.status === "published";
  const publishSeverity: ValidationSeverity = isPublished ? "error" : "warning";

  const push = (
    code: string,
    severity: ValidationSeverity,
    message: string,
  ) => {
    issues.push({ slug: article.slug, code, severity, message });
  };

  // 1. Slug & Manifest SHA-256 integrity (always hard error if manifest tampered!)
  if (!isValidSlug(article.slug)) {
    push("INVALID_SLUG", "error", `Slug "${article.slug}" is not URL-safe.`);
  }

  if (article.manifest) {
    if (article.manifest.validator !== "pass") {
      push(
        "MANIFEST_VALIDATOR_FAIL",
        "error",
        `publish-manifest.json validator="${article.manifest.validator}" (expected "pass").`,
      );
    }
    if (isPublished && article.manifest.publication_approved !== true) {
      push(
        "PUBLICATION_NOT_APPROVED",
        "error",
        "Article cannot be published while publish-manifest.json has publication_approved: false.",
      );
    }

    const dirPath = path.join(insightsRoot, article.slug);
    const manifestFiles = article.manifest.files ?? {};

    for (const requiredRole of REQUIRED_MANIFEST_ROLES) {
      const entry = manifestFiles[requiredRole];
      if (!entry?.name || !entry?.sha256) {
        push(
          "MANIFEST_MISSING_ENTRY",
          "error",
          `publish-manifest.json is missing required file entry for role "${requiredRole}".`,
        );
      }
    }

    for (const [role, entry] of Object.entries(manifestFiles)) {
      if (!entry?.name || !entry?.sha256) continue;
      const target = path.join(dirPath, entry.name);
      if (!fs.existsSync(target)) {
        push(
          "MANIFEST_FILE_MISSING",
          "error",
          `Manifest file "${entry.name}" (${role}) is missing.`,
        );
        continue;
      }
      const digest = sha256Lf(fs.readFileSync(target, "utf8"));
      if (digest !== entry.sha256) {
        push(
          "MANIFEST_HASH_MISMATCH",
          "error",
          `SHA-256 mismatch for "${entry.name}" (${role}). Do not hand-edit editorial bundle files; re-issue from editorial.`,
        );
      }
    }
  }

  // Contract §5 item 6: Schema v2 / manifested bundles must ship evidence-standard.json
  // rather than silently relying on fallback category explanations.
  if ((article.comparisonV2 || article.manifest) && !article.evidenceStandard) {
    push(
      "MISSING_EVIDENCE_STANDARD",
      "error",
      "Canonical evidence-standard.json is missing from the editorial bundle.",
    );
  }

  // 2. Required metadata
  if (!article.title?.trim() || article.title === article.slug) {
    push("MISSING_TITLE", publishSeverity, "Article is missing an explicit title.");
  }
  if (!article.excerpt?.trim() || article.excerpt.trim().length < 24) {
    push(
      "MISSING_EXCERPT",
      publishSeverity,
      "Article excerpt is missing or too short (< 24 chars).",
    );
  }
  if (!(article.category in INSIGHT_CATEGORIES)) {
    push(
      "INVALID_CATEGORY",
      "error",
      `Unknown category "${String(article.category)}".`,
    );
  }
  if (isPublished && (!article.publishedAt || !ISO_DATE_RE.test(article.publishedAt))) {
    push(
      "INVALID_DATE",
      "error",
      `Published article requires a valid ISO publishedAt date (got "${String(article.publishedAt)}").`,
    );
  }
  if (article.updatedAt && !ISO_DATE_RE.test(article.updatedAt)) {
    push(
      "INVALID_UPDATED_DATE",
      publishSeverity,
      `Invalid updatedAt date "${article.updatedAt}" (expected YYYY-MM-DD).`,
    );
  }
  if (!article.author?.name?.trim()) {
    push("MISSING_AUTHOR", publishSeverity, "Author profile name is required.");
  }
  if (isPublished && !article.disclosureLine?.trim()) {
    push(
      "MISSING_DISCLOSURE",
      "error",
      "Published articles must include sponsorship/disclosure metadata.",
    );
  }

  // 3. Unresolved publication blockers (hard failure for published articles)
  const unresolvedBlockers = article.blockers.filter((b) => !b.resolved);
  if (unresolvedBlockers.length > 0) {
    push(
      "UNRESOLVED_BLOCKERS",
      publishSeverity,
      `${unresolvedBlockers.length} unresolved publication blocker(s) in BLOCKERS.md.`,
    );
  }

  // 4. Placeholder markers cannot ship in published articles
  if (
    isPublished &&
    /\[(?:Placeholder|publish date)\b/i.test(
      `${article.title}\n${article.excerpt}\n${article.content}`,
    )
  ) {
    push(
      "PLACEHOLDER_TEXT_IN_PUBLISHED",
      "error",
      "Published article still contains placeholder text.",
    );
  }

  // 5. Visual assets check
  if (
    article.coverImage?.src &&
    !publicAssetExists(publicRoot, article.coverImage.src)
  ) {
    push(
      "MISSING_COVER_ASSET",
      publishSeverity,
      `Cover image not found under public/: "${article.coverImage.src}".`,
    );
  }
  if (
    article.coverImage?.mobileSrc &&
    !publicAssetExists(publicRoot, article.coverImage.mobileSrc)
  ) {
    push(
      "MISSING_COVER_ASSET",
      publishSeverity,
      `Mobile cover image not found under public/: "${article.coverImage.mobileSrc}".`,
    );
  }
  if (article.ogImage && !publicAssetExists(publicRoot, article.ogImage)) {
    push(
      "MISSING_OG_ASSET",
      publishSeverity,
      `Open Graph image not found under public/: "${article.ogImage}".`,
    );
  }
  for (const visual of article.visuals) {
    if (!publicAssetExists(publicRoot, visual.src)) {
      push(
        "MISSING_VISUAL_ASSET",
        publishSeverity,
        `Visual asset "${visual.id}" not found under public/: "${visual.src}".`,
      );
    }
    if (isPublished && visual.approved === false) {
      push(
        "UNAPPROVED_VISUAL",
        "error",
        `Visual asset "${visual.id}" is marked approved: false.`,
      );
    }
  }

  // 6. Source references & active evidence categories (enforces disabled AshviTech experiment!)
  const knownSourceIds = new Set(article.references.map((r) => r.id));

  const checkSourceIds = (ids: string[] | undefined, context: string) => {
    for (const id of ids ?? []) {
      if (!knownSourceIds.has(id)) {
        push(
          "INVALID_SOURCE_REF",
          publishSeverity,
          `Source citation "[${id}]" in ${context} does not exist in source register.`,
        );
      }
    }
  };

  // Strip fenced code/prompt blocks before scanning for inline source citations
  // so placeholders like `[30]` inside copyable prompts are not misread as citations.
  const proseWithoutCodeBlocks = article.content.replace(/```[\s\S]*?```/g, "");
  for (const seg of parseInlineAnnotations(
    proseWithoutCodeBlocks,
    article.evidenceStandard,
  )) {
    if (seg.type !== "annotation") continue;
    checkSourceIds(seg.sourceIds, "ARTICLE.md");
    for (const unknownEv of seg.unknownEvidenceIds) {
      push(
        "UNKNOWN_EVIDENCE_CATEGORY",
        publishSeverity,
        `Unknown evidence category "${unknownEv}" in "${seg.raw}".`,
      );
    }
    for (const inactiveEv of seg.inactiveEvidenceIds) {
      push(
        "INACTIVE_EVIDENCE_CATEGORY",
        "error",
        `Reserved/inactive evidence category "${inactiveEv}" cannot be used until activated in evidence-standard.json.`,
      );
    }
  }

  // Check comparison.json v2 source references & active labels
  if (article.comparisonV2) {
    for (const p of article.comparisonV2.products ?? []) {
      for (const [fieldKey, field] of Object.entries(p)) {
        if (
          field &&
          typeof field === "object" &&
          "sources" in field &&
          Array.isArray(field.sources)
        ) {
          checkSourceIds(field.sources, `comparison.json:products.${p.id}.${fieldKey}`);
          if ("label" in field && typeof field.label === "string") {
            if (!isEvidenceCategoryActive(field.label, article.evidenceStandard)) {
              push(
                "INACTIVE_EVIDENCE_CATEGORY",
                "error",
                `Inactive/unknown evidence label "${field.label}" in products.${p.id}.${fieldKey}.`,
              );
            }
          }
        }
      }
    }
    for (const item of article.comparisonV2.timeline ?? []) {
      checkSourceIds(item.sources, `comparison.json:timeline(${item.date})`);
    }
    for (const pick of article.comparisonV2.picks ?? []) {
      checkSourceIds(pick.sources, `comparison.json:picks`);
    }
    for (const f of article.comparisonV2.test_findings ?? []) {
      checkSourceIds(f.sources, `comparison.json:test_findings`);
    }
  }

  // Check v1 structured blocks if present
  for (const rec of Object.values(article.blocks.recommendations)) {
    for (const item of rec.items) checkSourceIds(item.sources, `recommendations:${rec.id}`);
  }
  for (const comp of Object.values(article.blocks.comparisons)) {
    for (const row of Object.values(comp.cells)) {
      for (const cell of Object.values(row)) {
        if (typeof cell !== "string") checkSourceIds(cell.sources, `comparison:${comp.id}`);
      }
    }
  }
  for (const f of Object.values(article.blocks.findings)) {
    for (const item of f.items) checkSourceIds(item.sources, `findings:${f.id}`);
  }
  for (const ch of Object.values(article.blocks.charts)) {
    for (const item of ch.items) checkSourceIds(item.sources, `chart:${ch.id}`);
  }
  for (const tl of Object.values(article.blocks.timelines)) {
    for (const m of tl.milestones) checkSourceIds(m.sources, `timeline:${tl.id}`);
  }
  for (const sc of Object.values(article.blocks.scorecards)) {
    for (const c of sc.criteria) checkSourceIds(c.sources, `scorecard:${sc.id}`);
  }

  // 7. Markdown token audit: unsafe URLs, broken internal anchors, missing images
  const validAnchors = new Set<string>([
    ...article.toc.map((t) => t.id),
    "references",
    "sources",
    "methodology",
    "changelog",
    ...article.references.map((r) => `ref-${r.id}`),
    ...article.references.map((r) => `source-${r.id}`),
  ]);

  const tokens = marked.lexer(article.content, { gfm: true });
  walkTokens(tokens, (token) => {
    if (token.type === "link") {
      const link = token as Tokens.Link;
      const safe = sanitizeHref(link.href);
      if (!safe) {
        push(
          "UNSAFE_LINK_URL",
          "error",
          `Unsafe or invalid Markdown link URL: "${link.href}".`,
        );
      } else if (safe.startsWith("#")) {
        const anchorId = safe.slice(1);
        if (!validAnchors.has(anchorId)) {
          push(
            "BROKEN_INTERNAL_ANCHOR",
            publishSeverity,
            `Internal anchor "#${anchorId}" does not match any heading or section ID.`,
          );
        }
      }
    }

    if (token.type === "image") {
      const img = token as Tokens.Image;
      const safeSrc = sanitizeAssetPath(img.href);
      if (!safeSrc) {
        push(
          "UNSAFE_IMAGE_PATH",
          "error",
          `Unsafe image path in Markdown: "${img.href}".`,
        );
      } else if (!publicAssetExists(publicRoot, safeSrc)) {
        push(
          "MISSING_INLINE_IMAGE",
          publishSeverity,
          `Inline image not found under public/: "${safeSrc}".`,
        );
      }
    }
  });

  // 8. Structured block embeds (v1 syntax)
  for (const match of article.content.matchAll(BLOCK_DIRECTIVE_RE)) {
    const kind = match[1]?.toLowerCase() ?? "table";
    const id = match[2] ?? match[3];
    const lookup: Record<string, Record<string, unknown>> = {
      recommendations: article.blocks.recommendations,
      comparison: article.blocks.comparisons,
      findings: article.blocks.findings,
      chart: article.blocks.charts,
      timeline: article.blocks.timelines,
      framework: article.blocks.frameworks,
      scorecard: article.blocks.scorecards,
      table: article.blocks.tables,
    };
    if (!lookup[kind]?.[id]) {
      push(
        "MISSING_DATA_BLOCK",
        publishSeverity,
        `Block embed "<!-- block:${kind}:${id} -->" was not found in data payload.`,
      );
    }
  }

  const hasErrors = issues.some((i) => i.severity === "error");
  return {
    slug: article.slug,
    status: article.status,
    valid: !hasErrors,
    issues,
  };
}

export function validateAllInsights({
  insightsRoot = DEFAULT_INSIGHTS_DIR,
  publicRoot = path.join(process.cwd(), "public"),
}: {
  insightsRoot?: string;
  publicRoot?: string;
} = {}): {
  valid: boolean;
  results: ArticleValidationResult[];
} {
  const slugs = getAllInsightSlugs(insightsRoot);
  const results: ArticleValidationResult[] = [];

  for (const slug of slugs) {
    const article = getInsightBySlug(slug, insightsRoot);
    if (!article) {
      results.push({
        slug,
        status: "unknown",
        valid: false,
        issues: [
          {
            slug,
            code: "LOAD_FAILED",
            severity: "error",
            message: `Failed to load article package "${slug}".`,
          },
        ],
      });
      continue;
    }
    results.push(validateInsightArticle(article, { insightsRoot, publicRoot }));
  }

  return {
    valid: results.every((r) => r.valid),
    results,
  };
}
