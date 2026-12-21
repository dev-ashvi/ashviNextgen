/**
 * Build-time Insights editorial bundle & contract validator.
 * Runs via `npm run insights:validate` and `prebuild`.
 *
 * Enforces:
 * 1. SHA-256 hash integrity against `publish-manifest.json` (CRLF→LF normalized).
 * 2. Active evidence categories from `evidence-standard.json` (rejects disabled
 *    reserved categories like `AshviTech experiment`).
 * 3. Source citation validity (including en-dash ranges like `T01–T06`).
 * 4. Explicit `{#id}` heading anchors & internal link integrity.
 * 5. Safe URLs & local asset paths.
 * 6. Pre-publication blockers & metadata gates when `status: "published"`.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const INSIGHTS_DIR = path.join(process.cwd(), "content", "insights");
const PUBLIC_DIR = path.join(process.cwd(), "public");
const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEADING_ANCHOR_RE = /\s*\{#([a-zA-Z0-9_-]+)\}\s*$/;

function sha256Lf(text) {
  return crypto
    .createHash("sha256")
    .update(text.replace(/\r\n/g, "\n"), "utf8")
    .digest("hex");
}

function slugifyHeading(text) {
  const clean = text.replace(HEADING_ANCHOR_RE, "").trim();
  return clean
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/&amp;|&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function expandSourceIds(raw) {
  const out = [];
  for (const part of raw.split(",").map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^([A-Z])(\d+)\s*[–-]\s*([A-Z])?(\d+)$/);
    if (m && (m[3] ?? m[1]) === m[1]) {
      const start = parseInt(m[2], 10);
      const end = parseInt(m[4], 10);
      const width = Math.max(m[2].length, m[4].length);
      for (let n = start; n <= end; n++) {
        out.push(`${m[1]}${String(n).padStart(width, "0")}`);
      }
    } else if (/^[A-Z]?\d+$/.test(part)) {
      out.push(part);
    }
  }
  return out;
}

function isSafeHref(raw) {
  if (!raw || typeof raw !== "string") return false;
  const compact = raw.trim().replace(/[\u0000-\u0020\u007f-\u009f]+/g, "");
  if (!compact) return false;
  if (compact.startsWith("#")) return /^#[a-zA-Z0-9_-]+$/.test(compact);
  if (compact.startsWith("/")) {
    return !compact.startsWith("//") && !compact.includes("..") && !compact.includes("\\");
  }
  try {
    const u = new URL(compact);
    return u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:";
  } catch {
    return false;
  }
}

function publicAssetExists(assetPath) {
  if (!assetPath || typeof assetPath !== "string" || !assetPath.startsWith("/")) return false;
  if (assetPath.startsWith("//") || assetPath.includes("..") || assetPath.includes("\\")) return false;
  const target = path.resolve(PUBLIC_DIR, assetPath.replace(/^\/+/, ""));
  if (!target.startsWith(path.resolve(PUBLIC_DIR))) return false;
  return fs.existsSync(target);
}

function parseMetadata(raw) {
  const parsed = matter(raw);
  if (parsed.data && Object.keys(parsed.data).length > 0) return parsed.data;
  const m = raw.match(/```json\s*([\s\S]*?)```/i);
  if (m) {
    try {
      return JSON.parse(m[1]);
    } catch {
      return {};
    }
  }
  return {};
}

function countOpenBlockers(raw) {
  let open = 0;
  for (const line of raw.split(/\r?\n/)) {
    if (/^\s*[-*]\s+\[\s\]\s+/.test(line)) open++;
  }
  const secA = raw.match(/##\s*A\.[\s\S]*?(?=\n##\s*[B-Z]\.|$)/);
  if (secA) {
    for (const line of secA[0].split(/\r?\n/)) {
      const m = line.match(/^\|\s*(B\d+)\s*\|[^|]+\|\s*([^|]+)\|/);
      if (m) {
        const st = m[2].trim().toLowerCase();
        if (
          !st.startsWith("resolved") &&
          !st.startsWith("cleared") &&
          !st.startsWith("closed") &&
          !st.startsWith("done") &&
          !st.includes("not blocking")
        ) {
          open++;
        }
      }
    }
  }
  return open;
}

if (!fs.existsSync(INSIGHTS_DIR)) {
  console.log("[insights:validate] No content/insights directory found.");
  process.exit(0);
}

let errorCount = 0;
let warningCount = 0;

for (const entry of fs.readdirSync(INSIGHTS_DIR, { withFileTypes: true })) {
  if (entry.name.startsWith(".") || entry.name.startsWith("_")) continue;
  if (!entry.isDirectory()) continue;

  const slug = entry.name;
  const dir = path.join(INSIGHTS_DIR, slug);
  const articlePath = path.join(dir, "ARTICLE.md");
  if (!fs.existsSync(articlePath)) continue;

  const articleRaw = fs.readFileSync(articlePath, "utf8");
  const articleParsed = matter(articleRaw);
  const metaPath = path.join(dir, "METADATA.md");
  const metaData = fs.existsSync(metaPath)
    ? parseMetadata(fs.readFileSync(metaPath, "utf8"))
    : {};
  const manifestPath = path.join(dir, "publish-manifest.json");
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : null;

  const status = manifest
    ? manifest.publication_approved === true
      ? "published"
      : "review"
    : String(metaData.status ?? articleParsed.data.status ?? "draft").toLowerCase();
  const isPublished = status === "published";
  const sev = isPublished ? "error" : "warning";

  const report = (severity, code, msg) => {
    if (severity === "error") errorCount++;
    else warningCount++;
    console.log(`[insights:validate] ${severity.toUpperCase()} (${slug} [${status}]) ${code}: ${msg}`);
  };

  if (!SAFE_SLUG_RE.test(slug)) report("error", "INVALID_SLUG", "Slug is not URL-safe.");

  // 1. Manifest SHA-256 verification (always hard error!)
  if (manifest) {
    if (manifest.validator !== "pass") {
      report("error", "MANIFEST_VALIDATOR", `validator="${manifest.validator}" (expected "pass").`);
    }
    for (const [role, fileEntry] of Object.entries(manifest.files ?? {})) {
      const target = path.join(dir, fileEntry.name);
      if (!fs.existsSync(target)) {
        report("error", "MANIFEST_MISSING_FILE", `Missing "${fileEntry.name}" (${role}).`);
        continue;
      }
      const actual = sha256Lf(fs.readFileSync(target, "utf8"));
      if (actual !== fileEntry.sha256) {
        report(
          "error",
          "MANIFEST_HASH_MISMATCH",
          `SHA-256 mismatch for "${fileEntry.name}" (${role}). Do not hand-edit bundle files.`,
        );
      }
    }
  }

  // 2. Evidence standard active categories
  const standardPath = path.join(dir, "evidence-standard.json");
  const activeLabels = new Set();
  const inactiveLabels = new Set();
  if (fs.existsSync(standardPath)) {
    const std = JSON.parse(fs.readFileSync(standardPath, "utf8"));
    for (const cat of std.categories ?? []) {
      if (cat.active) {
        activeLabels.add(cat.label.toLowerCase());
        activeLabels.add(cat.key.toLowerCase());
      } else {
        inactiveLabels.add(cat.label.toLowerCase());
        inactiveLabels.add(cat.key.toLowerCase());
      }
    }
  }

  // 3. comparison.json sources
  const compPath = path.join(dir, "comparison.json");
  const sourceIds = new Set();
  if (fs.existsSync(compPath)) {
    const comp = JSON.parse(fs.readFileSync(compPath, "utf8"));
    for (const src of comp.sources ?? []) sourceIds.add(src.id);
  }

  // 4. Open blockers
  const blockersPath = path.join(dir, "BLOCKERS.md");
  if (fs.existsSync(blockersPath)) {
    const openCount = countOpenBlockers(fs.readFileSync(blockersPath, "utf8"));
    if (openCount > 0) {
      report(sev, "UNRESOLVED_BLOCKERS", `${openCount} open publication blocker(s) remain in BLOCKERS.md.`);
    }
  }

  // 5. Headings `{#id}` & links & images
  const tokens = marked.lexer(articleParsed.content, { gfm: true });
  const validAnchors = new Set([
    "sources",
    "references",
    "methodology",
    "changelog",
    ...[...sourceIds].map((id) => `source-${id}`),
    ...[...sourceIds].map((id) => `ref-${id}`),
  ]);
  for (const t of tokens) {
    if (t.type === "heading" && (t.depth === 2 || t.depth === 3)) {
      const m = t.text.match(HEADING_ANCHOR_RE);
      validAnchors.add(m ? m[1] : slugifyHeading(t.text));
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

  // 6. Inline tags: verify active categories & registered sources
  const tagRe =
    /\[(Primary source|Company claim|Reported|Independent test|Individual experience|Sources disagree|Our analysis|AshviTech experiment)(?:\s*·\s*([^\]|;]+))?(?:\s*;\s*(Primary source|Company claim|Reported|Independent test|Individual experience|Sources disagree|Our analysis|AshviTech experiment)(?:\s*·\s*([^\]|;]+))?)*\]/g;
  for (const m of articleParsed.content.matchAll(tagRe)) {
    const inner = m[0].slice(1, -1);
    for (const seg of inner.split(";")) {
      const [rawLabel, rawSrc] = seg.split("·").map((s) => s.trim());
      if (inactiveLabels.has(rawLabel.toLowerCase())) {
        report("error", "INACTIVE_EVIDENCE_CATEGORY", `Reserved category "${rawLabel}" is disabled in evidence-standard.json.`);
      }
      if (rawSrc) {
        for (const id of expandSourceIds(rawSrc)) {
          if (sourceIds.size > 0 && !sourceIds.has(id)) {
            report(sev, "INVALID_SOURCE_REF", `Source "${id}" not found in comparison.json sources.`);
          }
        }
      }
    }
  }
}

console.log(
  `[insights:validate] Completed: ${errorCount} error(s), ${warningCount} warning(s).`,
);
if (errorCount > 0) process.exit(1);
