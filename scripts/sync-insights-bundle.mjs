import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Deterministic editorial bundle transport script.
 * Copies a validated editorial bundle from AshviContent into
 * `content/insights/<slug>/` unchanged and verifies SHA-256 hashes (UTF-8,
 * CRLF normalized to LF) for all eight required files in `publish-manifest.json`.
 *
 * Usage:
 *   npm run insights:sync -- --slug proactive-ai-agents [--source <AshviContentPath>]
 *   node scripts/sync-insights-bundle.mjs proactive-ai-agents [AshviContentPath]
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
];

function parseArgs(argv) {
  let slug = null;
  let sourceRoot = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--slug" && argv[i + 1]) {
      slug = argv[++i];
    } else if (arg.startsWith("--slug=")) {
      slug = arg.slice("--slug=".length);
    } else if (arg === "--source" && argv[i + 1]) {
      sourceRoot = argv[++i];
    } else if (arg.startsWith("--source=")) {
      sourceRoot = arg.slice("--source=".length);
    } else if (!arg.startsWith("--")) {
      if (!slug) slug = arg;
      else if (!sourceRoot) sourceRoot = arg;
    }
  }
  return {
    slug,
    sourceRoot:
      sourceRoot ||
      process.env.ASHVI_CONTENT_ROOT ||
      path.resolve(process.cwd(), "..", "AshviContent"),
  };
}

function sha256Lf(filePath) {
  const bytes = fs.readFileSync(filePath);
  // Normalize CRLF -> LF identically to build_package.py:
  // hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()
  const normalized = Buffer.from(bytes.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

const { slug, sourceRoot } = parseArgs(process.argv.slice(2));

if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(
    "Usage: npm run insights:sync -- --slug <slug> [--source <AshviContentPath>]",
  );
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
  console.error(`ERROR: Editorial bundle not found at: ${srcArticleDir}`);
  process.exit(1);
}

const srcManifestPath = path.join(srcArticleDir, "publish-manifest.json");
if (!fs.existsSync(srcManifestPath)) {
  console.error(`ERROR: publish-manifest.json is missing at: ${srcManifestPath}`);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(srcManifestPath, "utf8"));
if (manifest.validator !== "pass") {
  console.error(
    `ERROR: publish-manifest.json validator="${manifest.validator}" (expected "pass").`,
  );
  process.exit(1);
}

// Verify all 8 required manifest roles exist before copying
const manifestFiles = manifest.files ?? {};
const missingRoles = REQUIRED_MANIFEST_ROLES.filter(
  (role) => !manifestFiles[role]?.name || !manifestFiles[role]?.sha256,
);
if (missingRoles.length > 0) {
  console.error(
    `ERROR: publish-manifest.json is missing required file role(s): ${missingRoles.join(", ")}`,
  );
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });

// Copy publish-manifest.json plus every file declared in manifest.files
fs.copyFileSync(srcManifestPath, path.join(destDir, "publish-manifest.json"));

console.log(
  `Syncing "${slug}" (validated_at: ${manifest.validated_at}, publication_approved: ${manifest.publication_approved})`,
);

for (const [role, entry] of Object.entries(manifestFiles)) {
  const from =
    role === "standard"
      ? srcStandard
      : path.join(srcArticleDir, entry.name);
  const to = path.join(destDir, entry.name);

  if (!fs.existsSync(from)) {
    console.error(`ERROR: Source file missing for role "${role}": ${from}`);
    process.exit(1);
  }

  fs.copyFileSync(from, to);

  const digest = sha256Lf(to);
  if (digest !== entry.sha256) {
    console.error(
      `ERROR: SHA-256 mismatch for ${entry.name} (${role}):\n  got:      ${digest}\n  expected: ${entry.sha256}`,
    );
    process.exit(1);
  }
  console.log(`  [OK] ${role.padEnd(16)} ${entry.name.padEnd(24)} ${digest}`);
}

console.log(
  `Bundle "${slug}" synced and verified (${Object.keys(manifestFiles).length}/8 manifest files matched).`,
);
