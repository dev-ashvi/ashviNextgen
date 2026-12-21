/**
 * Security sanitization helpers for AshviTech Insights content.
 * React escaping prevents HTML injection, but URLs, image paths, slugs, and
 * JSON-LD payloads still require strict allowlist validation.
 */

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Strip ASCII control characters and whitespace when inspecting URL schemes
// to defeat obfuscations like `java\tscript:alert(1)`.
const CONTROL_AND_SPACE_RE = /[\u0000-\u0020\u007f-\u009f]+/g;

export function isValidSlug(slug: string): boolean {
  return SAFE_SLUG_RE.test(slug);
}

/**
 * Sanitizes a hyperlink `href` for Markdown links, source references, and author profiles.
 * Allows:
 * - Same-document anchors (`#section`)
 * - Same-origin relative paths (`/insights/...`, excluding protocol-relative `//...`)
 * - `https:`, `http:`, and `mailto:` URLs
 *
 * Returns `null` if the URL is unsafe or malformed.
 */
export function sanitizeHref(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const compact = trimmed.replace(CONTROL_AND_SPACE_RE, "");
  if (!compact) return null;

  // Fragment anchor
  if (compact.startsWith("#")) {
    return /^#[a-zA-Z0-9_-]+$/.test(compact) ? compact : null;
  }

  // Same-origin absolute path (reject protocol-relative `//evil.com` and traversal `..`)
  if (compact.startsWith("/")) {
    if (compact.startsWith("//") || compact.includes("\\") || compact.includes("..")) {
      return null;
    }
    return trimmed;
  }

  // Explicit protocol allowlist
  try {
    const parsed = new URL(compact);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Sanitizes an image or visual asset path.
 * Restricts assets to safe local `/...` paths (no `..`, no `//`, no `data:` SVG XSS).
 * Optionally allows `https:` when `allowExternalHttps` is explicitly true.
 */
export function sanitizeAssetPath(
  raw: string | undefined | null,
  { allowExternalHttps = false }: { allowExternalHttps?: boolean } = {},
): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const compact = trimmed.replace(CONTROL_AND_SPACE_RE, "");
  if (!compact) return null;

  if (compact.startsWith("/")) {
    if (
      compact.startsWith("//") ||
      compact.includes("\\") ||
      compact.includes("..") ||
      /[<>'"]/.test(compact)
    ) {
      return null;
    }
    return trimmed;
  }

  if (allowExternalHttps) {
    try {
      const parsed = new URL(compact);
      if (parsed.protocol === "https:") return parsed.toString();
    } catch {
      return null;
    }
  }

  return null;
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
