/**
 * Build-time Insights content contract validator.
 * Runs via `npm run insights:validate` (and automatically before `next build`).
 *
 * Uses vitest / Node execution cleanly without introducing extra build deps:
 * actually we execute a lightweight TypeScript-free validator? Wait — let's check
 * if Node 22 supports `--experimental-strip-types` OR if we can run vitest / ts.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const INSIGHTS_DIR = path.join(process.cwd(), "content", "insights");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const VALID_CATEGORIES = new Set(["research", "guides", "perspectives", "transformation"]);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$/;
const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BLOCK_DIRECTIVE_RE =
  /<!--\s*(?:block:(recommendations|comparison|findings|chart|timeline|framework|scorecard|table):([a-z0-9_-]+)|table:([a-z0-9_-]+))\s*-->/gi;
const KNOWN_EVIDENCE = new Set([
  "primary source", "primary-source", "primary",
  "company claim", "company-claim", "vendor",
  "reported",
  "independent test", "independent-test",
  "individual experience", "individual-experience",
  "sources disagree", "sources-disagree", "disputed",
  "our analysis", "our-analysis", "analysis",
  "ashvitech experiment", "ashvitech-experiment",
]);

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/&amp;|&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function publicAssetExists(assetPath) {
  if (!assetPath || typeof assetPath !== "string" || !assetPath.startsWith("/")) return false;
  if (assetPath.startsWith("//") || assetPath.includes("..") || assetPath.includes("\\")) return false;
  const target = path.resolve(PUBLIC_DIR, assetPath.replace(/^\/+/, ""));
  if (!target.startsWith(path.resolve(PUBLIC_DIR))) return false;
  return fs.existsSync(target);
}

function isSafeHref(raw) {
  if (!raw || typeof raw !== "string") return false;
  const compact = raw.trim().replace(/[\u0000-\u0020\u007f-\u009f]+/g, "");
  if (!compact) return false;
  if (compact.startsWith("#")) return /^#[a-zA-Z0-9_-]+$/.test(compact);
  if (compact.startsWith("/")) return !compact.startsWith("//") && !compact.includes("..") && !compact.includes("\\");
  try {
    const u = new URL(compact);
    return u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:";
  } catch {
    return false;
  }
}

function parseSources(raw) {
  const parsed = matter(raw);
  const fmRefs = parsed.data.sources ?? parsed.data.references;
  if (Array.isArray(fmRefs) && fmRefs.length > 0) {
    return fmRefs.map((r) => String(r.id).trim());
  }
  const ids = [];
  for (const section of parsed.content.split(/^###\s+/m).slice(1)) {
    const header = section.split(/\r?\n/)[0]?.trim() ?? "";
    const m = header.match(/^\[?(S?\d+)\]?\s*(.+)$/);
    if (m) ids.push(m[1].trim());
  }
  return ids;
}

if (!fs.existsSync(INSIGHTS_DIR)) {
  console.log("[insights:validate] No content/insights directory found; nothing to validate.");
  process.exit(0);
}

const entries = fs.readdirSync(INSIGHTS_DIR, { withFileTypes: true });
let errorCount = 0;
let warningCount = 0;

for (const entry of entries) {
  if (entry.name.startsWith(".") || entry.name.startsWith("_")) continue;
  const slug = entry.isDirectory() ? entry.name : entry.name.replace(/\.md$/, "");
  const dir = entry.isDirectory() ? path.join(INSIGHTS_DIR, slug) : INSIGHTS_DIR;
  const articlePath = entry.isDirectory()
    ? (fs.existsSync(path.join(dir, "ARTICLE.md")) ? path.join(dir, "ARTICLE.md") : path.join(dir, "index.md"))
    : path.join(INSIGHTS_DIR, entry.name);

  if (!fs.existsSync(articlePath)) continue;

  const isCanonical = path.basename(articlePath) === "ARTICLE.md";
  const articleParsed = matter(fs.readFileSync(articlePath, "utf8"));
  const metaPath = path.join(dir, "METADATA.md");
  const metaData = isCanonical && fs.existsSync(metaPath)
    ? matter(fs.readFileSync(metaPath, "utf8")).data
    : {};
  const fm = { ...articleParsed.data, ...metaData };

  const status = String(fm.status ?? "draft").toLowerCase();
  const isPublished = status === "published";
  const sev = isPublished ? "error" : "warning";

  const report = (severity, code, msg) => {
    if (severity === "error") errorCount++;
    else warningCount++;
    const tag = severity === "error" ? "ERROR" : "WARN";
    console.log(`[insights:validate] ${tag} (${slug} [${status}]) ${code}: ${msg}`);
  };

  if (!SAFE_SLUG_RE.test(slug)) report("error", "INVALID_SLUG", "Slug is not URL-safe.");
  if (!fm.title) report(sev, "MISSING_TITLE", "Missing title.");
  if (!fm.excerpt || String(fm.excerpt).length < 24) report(sev, "MISSING_EXCERPT", "Missing or short excerpt.");
  if (!VALID_CATEGORIES.has(String(fm.category ?? "").toLowerCase())) {
    report(sev, "INVALID_CATEGORY", `Category "${fm.category}" must be one of research|guides|perspectives|transformation.`);
  }
  if (!ISO_DATE_RE.test(String(fm.publishedAt ?? ""))) {
    report(sev, "INVALID_DATE", `Invalid publishedAt "${fm.publishedAt}".`);
  }
  if (isPublished && !fm.disclosure?.sponsorship) {
    report("error", "MISSING_DISCLOSURE", "Published articles require disclosure.sponsorship.");
  }

  // Blockers
  const blockersPath = path.join(dir, "BLOCKERS.md");
  if (isCanonical && fs.existsSync(blockersPath)) {
    const raw = fs.readFileSync(blockersPath, "utf8");
    const open = raw.split(/\r?\n/).filter((l) => /^\s*[-*]\s+\[\s\]\s+/.test(l));
    if (open.length > 0) {
      report(sev, "UNRESOLVED_BLOCKERS", `${open.length} unchecked blocker(s) remain in BLOCKERS.md.`);
    }
  }

  if (isPublished && /\[Placeholder\b/i.test(`${fm.title}\n${fm.excerpt}\n${articleParsed.content}`)) {
    report("error", "PLACEHOLDER_TEXT", "Published article still contains '[Placeholder ...]' text.");
  }

  // Assets
  if (fm.coverImage?.src && !publicAssetExists(fm.coverImage.src)) {
    report(sev, "MISSING_COVER_ASSET", `Missing cover asset "${fm.coverImage.src}".`);
  }
  if (fm.ogImage && !publicAssetExists(fm.ogImage)) {
    report(sev, "MISSING_OG_ASSET", `Missing OG image "${fm.ogImage}".`);
  }

  // Sources
  const sourceIds = new Set((fm.references ?? []).map((r) => String(r.id).trim()));
  const sourcesPath = path.join(dir, "SOURCES.md");
  if (isCanonical && fs.existsSync(sourcesPath)) {
    for (const id of parseSources(fs.readFileSync(sourcesPath, "utf8"))) sourceIds.add(id);
  }

  // Data payload
  const jsonPath = path.join(dir, isCanonical ? "comparison.json" : "data.json");
  let dataPayload = {};
  if (fs.existsSync(jsonPath)) {
    try {
      dataPayload = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    } catch (err) {
      report("error", "INVALID_JSON", `Failed to parse ${path.basename(jsonPath)}: ${err.message}`);
    }
  }
  for (const r of dataPayload.references ?? []) sourceIds.add(String(r.id).trim());

  // Headings & tokens
  const tokens = marked.lexer(articleParsed.content, { gfm: true });
  const seenHeadings = new Map();
  const validAnchors = new Set(["references", "methodology", "changelog", ...[...sourceIds].map((id) => `ref-${id}`)]);
  for (const t of tokens) {
    if (t.type === "heading" && (t.depth === 2 || t.depth === 3)) {
      const base = slugifyHeading(t.text) || "section";
      const c = seenHeadings.get(base) ?? 0;
      seenHeadings.set(base, c + 1);
      validAnchors.add(c === 0 ? base : `${base}-${c + 1}`);
    }
  }

  const walk = (list) => {
    for (const t of list) {
      if (t.type === "link") {
        if (!isSafeHref(t.href)) report("error", "UNSAFE_LINK_URL", `Unsafe link "${t.href}".`);
        else if (t.href.startsWith("#") && !validAnchors.has(t.href.slice(1))) {
          report(sev, "BROKEN_INTERNAL_ANCHOR", `Broken anchor "${t.href}".`);
        }
      }
      if (t.type === "image") {
        if (!publicAssetExists(t.href)) report(sev, "MISSING_INLINE_IMAGE", `Missing image "${t.href}".`);
      }
      if (Array.isArray(t.tokens)) walk(t.tokens);
      if (Array.isArray(t.items)) {
        for (const item of t.items) if (Array.isArray(item.tokens)) walk(item.tokens);
      }
    }
  };
  walk(tokens);

  // Inline citations & evidence tags
  const tokenRe = /(\[(?:S?\d+(?:\s*,\s*S?\d+)*)(?:\s*\|\s*[^\]|]+)?\]|\{ev:[^}]+\})/g;
  for (const m of articleParsed.content.matchAll(tokenRe)) {
    const raw = m[0];
    if (raw.startsWith("{ev:")) {
      for (const ev of raw.slice(4, -1).split(",")) {
        const k = ev.trim().toLowerCase().replace(/\s+/g, " ");
        if (k && !KNOWN_EVIDENCE.has(k)) report(sev, "UNKNOWN_EVIDENCE", `Unknown evidence category "${ev.trim()}".`);
      }
    } else {
      const inner = raw.slice(1, -1);
      const [srcPart, evPart] = inner.split("|");
      for (const s of srcPart.split(",").map((x) => x.trim()).filter(Boolean)) {
        if (!sourceIds.has(s)) report(sev, "INVALID_SOURCE_REF", `Source "[${s}]" not found in SOURCES.md.`);
      }
      if (evPart) {
        for (const ev of evPart.split(",")) {
          const k = ev.trim().toLowerCase().replace(/\s+/g, " ");
          if (k && !KNOWN_EVIDENCE.has(k)) report(sev, "UNKNOWN_EVIDENCE", `Unknown evidence category "${ev.trim()}".`);
        }
      }
    }
  }

  // Block embeds
  const idIndex = (arr) => new Set((arr ?? []).map((x) => x?.id).filter(Boolean));
  const blockMap = {
    recommendations: idIndex(dataPayload.recommendations),
    comparison: idIndex(dataPayload.comparisons),
    findings: idIndex(dataPayload.findings),
    chart: idIndex(dataPayload.charts),
    timeline: idIndex(dataPayload.timelines),
    framework: idIndex(dataPayload.frameworks),
    scorecard: idIndex(dataPayload.scorecards),
    table: idIndex(dataPayload.tables),
  };
  for (const m of articleParsed.content.matchAll(BLOCK_DIRECTIVE_RE)) {
    const kind = m[1]?.toLowerCase() ?? "table";
    const id = m[2] ?? m[3];
    if (!blockMap[kind]?.has(id)) {
      report(sev, "MISSING_DATA_BLOCK", `Block "${kind}:${id}" not found in data payload.`);
    }
  }
}

console.log(
  `[insights:validate] Completed: ${errorCount} error(s), ${warningCount} warning(s).`,
);
if (errorCount > 0) process.exit(1);
