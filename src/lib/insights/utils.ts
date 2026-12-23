import type { TocItem } from "./types";

const HEADING_ANCHOR_RE = /\s*\{#([a-zA-Z0-9_-]+)\}\s*$/;

/**
 * Extracts Pandoc / markdown-it-attrs explicit anchor `{#id}` from a heading
 * and returns both the clean visible label and explicit anchor ID (if present).
 */
export function parseHeadingWithAnchor(rawText: string): {
  text: string;
  explicitId: string | null;
} {
  const match = rawText.match(HEADING_ANCHOR_RE);
  if (!match) return { text: rawText.trim(), explicitId: null };
  return {
    text: rawText.slice(0, match.index).trim(),
    explicitId: match[1],
  };
}

/**
 * Deterministic, URL-safe heading slug generator.
 */
export function slugifyHeading(text: string): string {
  const { text: clean } = parseHeadingWithAnchor(text);
  return clean
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/&amp;|&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Creates a deduplicated heading-ID allocator that honors explicit `{#id}`
 * heading anchors first, falling back to deterministic slugification.
 */
export function createHeadingIdAllocator() {
  const seen = new Map<string, number>();
  return (rawText: string): { id: string; text: string } => {
    const { text, explicitId } = parseHeadingWithAnchor(rawText);
    const base = explicitId || slugifyHeading(text) || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return {
      id: count === 0 ? base : `${base}-${count + 1}`,
      text,
    };
  };
}

/**
 * Strip markdown syntax and inline evidence tags for word counting and heading labels.
 */
export function stripMarkdownText(text: string): string {
  return text
    .replace(HEADING_ANCHOR_RE, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\[(?:Primary source|Company claim|Reported|Independent test|Individual experience|Sources disagree|Our analysis|AshviTech experiment)[^\]]*\]/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(markdown: string): number {
  // Exclude pipe tables for accurate editorial reading-time estimation
  const withoutTables = markdown.replace(/^\|.*\|$/gm, " ");
  const plain = stripMarkdownText(withoutTables);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export function estimateReadingTimeMinutes(markdown: string): number {
  const words = countWords(markdown);
  return Math.max(1, Math.ceil(words / 220));
}

export function formatInsightDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function extractTocFromTokens(
  tokens: Array<{ type: string; depth?: number; text?: string }>,
): TocItem[] {
  const alloc = createHeadingIdAllocator();
  const toc: TocItem[] = [];

  for (const token of tokens) {
    if (token.type === "heading" && (token.depth === 2 || token.depth === 3)) {
      const { id, text } = alloc(token.text ?? "");
      // Keep hyphens inside words ("Switch-Off"), which stripMarkdownText would drop.
      const clean = stripMarkdownText(text.replace(/(\w)-(?=\w)/g, "$1\u2011")).replace(/\u2011/g, "-");
      if (!clean) continue;
      toc.push({
        id,
        text: clean,
        level: token.depth,
      });
    }
  }
  return toc;
}
