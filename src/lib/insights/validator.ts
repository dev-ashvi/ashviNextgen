import fs from "node:fs";
import path from "node:path";
import { marked, type Token, type Tokens } from "marked";
import { parseInlineAnnotations } from "./evidence";
import {
  DEFAULT_INSIGHTS_DIR,
  getAllInsightSlugs,
  getInsightBySlug,
} from "./loader";
import { isValidSlug, sanitizeAssetPath, sanitizeHref } from "./sanitize";
import {
  INSIGHT_CATEGORIES,
  INSIGHTS_SCHEMA_VERSION,
  type InsightArticle,
} from "./types";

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
  { publicRoot = path.join(process.cwd(), "public") }: { publicRoot?: string } = {},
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

  // 1. Slug & Schema version
  if (!isValidSlug(article.slug)) {
    push("INVALID_SLUG", "error", `Slug "${article.slug}" is not URL-safe.`);
  }
  if (article.schemaVersion !== INSIGHTS_SCHEMA_VERSION) {
    push(
      "UNSUPPORTED_SCHEMA",
      publishSeverity,
      `Schema version "${article.schemaVersion}" does not match expected "${INSIGHTS_SCHEMA_VERSION}".`,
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
  if (!ISO_DATE_RE.test(article.publishedAt)) {
    push(
      "INVALID_DATE",
      publishSeverity,
      `Invalid publishedAt date "${article.publishedAt}" (expected YYYY-MM-DD).`,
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
  if (isPublished && !article.disclosure?.sponsorship?.trim()) {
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
      `${unresolvedBlockers.length} unresolved publication blocker(s) in BLOCKERS.md: ${unresolvedBlockers
        .map((b) => `"${b.text}"`)
        .join("; ")}`,
    );
  }

  // 4. Placeholder markers cannot ship in published articles
  if (isPublished && /\[Placeholder\b/i.test(`${article.title}\n${article.excerpt}\n${article.content}`)) {
    push(
      "PLACEHOLDER_TEXT_IN_PUBLISHED",
      "error",
      "Published article still contains '[Placeholder ...]' copy.",
    );
  }

  // 5. Missing visual assets (cover, ogImage, VISUALS.md, Markdown images)
  if (article.coverImage?.src && !publicAssetExists(publicRoot, article.coverImage.src)) {
    push(
      "MISSING_COVER_ASSET",
      publishSeverity,
      `Cover image not found under public/: "${article.coverImage.src}".`,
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

  // 6. Source reference validation & inline evidence check
  const knownSourceIds = new Set(article.references.map((r) => r.id));

  const checkSourceIds = (ids: string[] | undefined, context: string) => {
    for (const id of ids ?? []) {
      if (!knownSourceIds.has(id)) {
        push(
          "INVALID_SOURCE_REF",
          publishSeverity,
          `Source citation "[${id}]" in ${context} does not exist in SOURCES.md / references.`,
        );
      }
    }
  };

  for (const seg of parseInlineAnnotations(article.content)) {
    if (seg.type !== "annotation") continue;
    checkSourceIds(seg.sourceIds, "ARTICLE.md");
    for (const unknownEv of seg.unknownEvidenceIds) {
      push(
        "UNKNOWN_EVIDENCE_CATEGORY",
        publishSeverity,
        `Unknown evidence category "${unknownEv}" in "${seg.raw}".`,
      );
    }
  }

  // Check structured block source references
  for (const rec of Object.values(article.blocks.recommendations)) {
    for (const item of rec.items) {
      checkSourceIds(item.sources, `recommendations:${rec.id}`);
    }
  }
  for (const comp of Object.values(article.blocks.comparisons)) {
    for (const row of Object.values(comp.cells)) {
      for (const cell of Object.values(row)) {
        if (typeof cell !== "string") {
          checkSourceIds(cell.sources, `comparison:${comp.id}`);
        }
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
    "methodology",
    "changelog",
    ...article.references.map((r) => `ref-${r.id}`),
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

  // 8. Structured block embed directives must resolve to real data blocks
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
        `Block embed "<!-- block:${kind}:${id} -->" was not found in comparison.json / data.json.`,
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
    results.push(validateInsightArticle(article, { publicRoot }));
  }

  return {
    valid: results.every((r) => r.valid),
    results,
  };
}
