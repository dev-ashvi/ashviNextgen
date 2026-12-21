import type { TocItem } from "./types";

/**
 * Deterministic, URL-safe heading slug generator.
 */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/&amp;|&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Creates a deduplicated heading-ID allocator so TOC extraction and prose
 * heading rendering always assign identical anchor IDs.
 */
export function createHeadingIdAllocator() {
  const seen = new Map<string, number>();
  return (rawText: string): string => {
    const base = slugifyHeading(rawText) || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

/**
 * Strip markdown syntax for accurate word counting and heading labels.
 */
export function stripMarkdownText(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(markdown: string): number {
  const plain = stripMarkdownText(markdown);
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
  return new Intl.DateTimeFormat("en-US", {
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
      const clean = stripMarkdownText(token.text ?? "");
      if (!clean) continue;
      toc.push({
        id: alloc(clean),
        text: clean,
        level: token.depth,
      });
    }
  }
  return toc;
}
