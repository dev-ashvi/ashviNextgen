import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Deterministic editorial bundle transport script.
 * Copies a validated editorial bundle from AshviContent into
 * `content/insights/<slug>/` unchanged and verifies SHA-256 hashes against
 * `publish-manifest.json`.
 *
 * Usage:
 *   node scripts/sync-insights-bundle.mjs proactive-ai-agents [sourceRoot]
 */

const slug = process.argv[2];
const sourceRoot =
  process.argv[3] ||
  process.env.ASHVI_CONTENT_ROOT ||
  path.resolve(process.cwd(), "..", "AshviContent");

if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error("Usage: node scripts/sync-insights-bundle.mjs <slug> [AshviContentPath]");
  process.exit(1);
}

const srcArticleDir = path.join(sourceRoot, "content", "insights", slug);
const srcStandard = path.join(
  sourceRoot,
  "creative",
  "editorial",
  "evidence-standard.json",
);
const destDir = path.join(process.cwd(), "content", "insights", slug);

if (!fs.existsSync(srcArticleDir)) {
  console.error(`Editorial bundle not found at: ${srcArticleDir}`);
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });

const filesToCopy = [
  "ARTICLE.md",
  "comparison.json",
  "METADATA.md",
  "SOURCES.md",
  "VISUALS.md",
  "BLOCKERS.md",
  "CURSOR_HANDOFF.md",
  "publish-manifest.json",
];

for (const file of filesToCopy) {
  const from = path.join(srcArticleDir, file);
  const to = path.join(destDir, file);
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, to);
    console.log(`Copied ${file}`);
  }
}

if (fs.existsSync(srcStandard)) {
  fs.copyFileSync(srcStandard, path.join(destDir, "evidence-standard.json"));
  console.log("Copied evidence-standard.json");
}

// Verify SHA-256 manifest hashes (LF-normalized UTF-8)
const manifestPath = path.join(destDir, "publish-manifest.json");
if (!fs.existsSync(manifestPath)) {
  console.error("ERROR: publish-manifest.json is missing from the bundle.");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
if (manifest.validator !== "pass") {
  console.error(`ERROR: publish-manifest.json validator="${manifest.validator}" (expected "pass").`);
  process.exit(1);
}

for (const [role, entry] of Object.entries(manifest.files ?? {})) {
  const target = path.join(destDir, entry.name);
  if (!fs.existsSync(target)) {
    console.error(`ERROR: Manifest file missing: ${entry.name} (${role})`);
    process.exit(1);
  }
  const normalized = fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n");
  const digest = crypto.createHash("sha256").update(normalized, "utf8").digest("hex");
  if (digest !== entry.sha256) {
    console.error(
      `ERROR: SHA-256 mismatch for ${entry.name}: got ${digest}, expected ${entry.sha256}`,
    );
    process.exit(1);
  }
  console.log(`Verified SHA-256 (${role}): ${entry.name} ✓`);
}

console.log(`Bundle "${slug}" synced and verified cleanly.`);
