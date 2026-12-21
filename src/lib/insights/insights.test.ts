import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { activeSection, themeForPath } from "@/components/layout/nav/navData";
import { serializeJsonLd } from "@/components/seo/JsonLd";
import {
  canAccessInsightStatus,
  createPreviewCookieToken,
  isPreviewCookieValid,
  isProtectedVercelPreview,
  verifyPreviewAuthorization,
} from "./access";
import {
  EVIDENCE_CATEGORIES,
  expandSourceIds,
  formatSourceIdsCompact,
  normalizeEvidenceCategory,
  parseInlineAnnotations,
} from "./evidence";
import {
  getAllInsightSlugs,
  getAllInsightsIncludingUnpublished,
  getInsightBySlug,
  getPublishedInsights,
  getPublishedInsightSlugs,
  getRelatedInsights,
} from "./loader";
import { isValidSlug, sanitizeAssetPath, sanitizeHref } from "./sanitize";
import {
  createHeadingIdAllocator,
  estimateReadingTimeMinutes,
  parseHeadingWithAnchor,
  slugifyHeading,
} from "./utils";
import { validateInsightArticle } from "./validator";

function makeTempPackage(
  slug: string,
  files: Record<string, string>,
): { root: string; cleanup: () => void } {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "ashvi-insights-test-"));
  const dir = path.join(root, slug);
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content, "utf8");
  }
  return {
    root,
    cleanup: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}

describe("Revision 2.2 Editorial Package Integration (proactive-ai-agents)", () => {
  it("loads the unmodified Rev 2.2 bundle with verified SHA-256 hashes, Schema v2 data, and founder metadata", () => {
    expect(getAllInsightSlugs()).toContain("proactive-ai-agents");

    const article = getInsightBySlug("proactive-ai-agents");
    expect(article).not.toBeNull();
    expect(article?.packageFormat).toBe("editorial-package");
    expect(article?.schemaVersion).toBe("2");
    expect(article?.status).toBe("review");
    expect(article?.category).toBe("guides");
    expect(article?.subtype).toBe("practical-guide");
    expect(article?.lang).toBe("en-IN");
    expect(article?.author.name).toBe("Apoorv Agrawal");
    expect(article?.author.role).toBe("Founder, AshviTech");
    expect(article?.factsCheckedAt).toBe("2026-12-21");
    expect(article?.publishedAt).toBeNull();
    expect(article?.coverImage?.src).toBe(
      "/insights/proactive-ai-agents/hero-16x9.webp",
    );
    expect(article?.coverImage?.mobileSrc).toBe(
      "/insights/proactive-ai-agents/hero-4x3-mobile.webp",
    );

    // Manifest integrity gate — all 8 required roles verified
    expect(article?.manifest?.publication_approved).toBe(false);
    expect(article?.manifest?.validator).toBe("pass");
    expect(article?.manifest?.validated_at).toBe("2026-12-21T14:23:53+00:00");
    expect(Object.keys(article?.manifest?.files ?? {}).sort()).toEqual([
      "article",
      "blockers",
      "data",
      "handoff",
      "metadata",
      "sources_register",
      "standard",
      "visuals",
    ]);
    expect(article?.manifest?.files.article.sha256).toBe(
      "84927f4483e1ce38a0e9511d31ff390a089585c89c7f06fe74bfb3664c705b59",
    );
    expect(article?.manifest?.files.data.sha256).toBe(
      "3e5addcbd1fbeda533a8d25d778873355b853e9d9419bb4e169d52efc7b23da1",
    );
    expect(article?.manifest?.files.blockers.sha256).toBe(
      "895a000c486a2e84525e6f467747381212865c4b61ae185abe6099c172f85fe8",
    );
    expect(article?.manifest?.files.handoff.sha256).toBe(
      "b9dee9e417c8d15eea98bdb4636e278d193b2b0e02dedf72ff68d6a2c41fcd2d",
    );

    // Schema v2 structured data including K8 chart payload
    expect(article?.comparisonV2?.products).toHaveLength(6);
    expect(article?.comparisonV2?.timeline).toHaveLength(12);
    expect(article?.comparisonV2?.picks).toHaveLength(7);
    expect(article?.comparisonV2?.test_coverage).toHaveLength(6);
    const k8Chart = article?.comparisonV2?.test_findings.find((f) => f.chart)?.chart;
    expect(k8Chart?.id).toBe("t01-coverage");
    expect(k8Chart?.title).toBe(
      "Share of 47 new items each agent reported, nine weekdays unattended",
    );
    expect(k8Chart?.denominator).toBe(47);
    expect(k8Chart?.caught_by_all).toBe(3);
    expect(k8Chart?.values).toHaveLength(4);
    expect(k8Chart?.caption).toBeTruthy();
    expect(article?.references).toHaveLength(
      Object.keys(article?.comparisonV2?.sources ?? {}).length,
    );
    expect(article?.references.length).toBeGreaterThanOrEqual(40);

    // Evidence standard: 7 active categories, AshviTech experiment disabled
    const activeCats = (article?.evidenceStandard?.categories ?? []).filter(
      (c) => c.active,
    );
    const inactiveCats = (article?.evidenceStandard?.categories ?? []).filter(
      (c) => !c.active,
    );
    expect(activeCats).toHaveLength(7);
    expect(inactiveCats.map((c) => c.label)).toEqual(["AshviTech experiment"]);

    // Guaranteed stable anchors from METADATA.md
    const tocIds = new Set((article?.toc ?? []).map((t) => t.id));
    for (const anchor of [
      "summary",
      "quick-picks",
      "what-it-means",
      "three-questions",
      "why-now",
      "compare",
      "products",
      "tests",
      "what-the-evidence-tells-us",
      "approval",
      "when-to-use-each",
      "india",
      "limitations",
      "start-safely",
      "sources",
      "changelog",
    ]) {
      expect(tocIds.has(anchor)).toBe(true);
    }

    // Open blockers in BLOCKERS.md Section A (only B1 founder rendered-page approval remains open)
    const openBlockers = (article?.blockers ?? []).filter((b) => !b.resolved);
    const resolvedBlockers = (article?.blockers ?? []).filter((b) => b.resolved);
    expect(openBlockers.map((b) => b.id)).toEqual(["B1"]);
    expect(resolvedBlockers.map((b) => b.id)).toEqual([
      "B2",
      "B3",
      "B4",
      "B5",
      "B6",
      "B7",
      "B8",
      "B9",
    ]);

    // Validation passes cleanly (0 errors) for review status
    const validation = validateInsightArticle(article!);
    expect(validation.valid).toBe(true);
    expect(
      validation.issues.filter((i) => i.severity === "error"),
    ).toHaveLength(0);
  });

  it("fails validation with MANIFEST_HASH_MISMATCH if canonical ARTICLE.md is tampered", () => {
    const srcDir = path.join(
      process.cwd(),
      "content",
      "insights",
      "proactive-ai-agents",
    );
    const files: Record<string, string> = {};
    for (const name of fs.readdirSync(srcDir)) {
      const full = path.join(srcDir, name);
      if (fs.statSync(full).isFile()) {
        files[name] = fs.readFileSync(full, "utf8");
      }
    }
    // Tamper with ARTICLE.md
    files["ARTICLE.md"] = `${files["ARTICLE.md"]}\nTampered line.\n`;

    const tmp = makeTempPackage("proactive-ai-agents", files);
    try {
      const loaded = getInsightBySlug("proactive-ai-agents", tmp.root)!;
      const result = validateInsightArticle(loaded, { insightsRoot: tmp.root });
      expect(result.valid).toBe(false);
      expect(result.issues.some((i) => i.code === "MANIFEST_HASH_MISMATCH")).toBe(
        true,
      );
    } finally {
      tmp.cleanup();
    }
  });

  it("fails validation with MANIFEST_HASH_MISMATCH if BLOCKERS.md is tampered", () => {
    const srcDir = path.join(
      process.cwd(),
      "content",
      "insights",
      "proactive-ai-agents",
    );
    const files: Record<string, string> = {};
    for (const name of fs.readdirSync(srcDir)) {
      const full = path.join(srcDir, name);
      if (fs.statSync(full).isFile()) {
        files[name] = fs.readFileSync(full, "utf8");
      }
    }
    // Attempt to mark B1 as Resolved without rebuilding the canonical manifest
    files["BLOCKERS.md"] = files["BLOCKERS.md"].replace(
      "| Open. Rev 2.1 is approved for staging only |",
      "| Resolved by local tamper |",
    );

    const tmp = makeTempPackage("proactive-ai-agents", files);
    try {
      const loaded = getInsightBySlug("proactive-ai-agents", tmp.root)!;
      const result = validateInsightArticle(loaded, { insightsRoot: tmp.root });
      expect(result.valid).toBe(false);
      expect(
        result.issues.some(
          (i) =>
            i.code === "MANIFEST_HASH_MISMATCH" &&
            i.message.includes("BLOCKERS.md"),
        ),
      ).toBe(true);
    } finally {
      tmp.cleanup();
    }
  });

  it("rejects manifests missing required roles or missing evidence-standard.json", () => {
    const srcDir = path.join(
      process.cwd(),
      "content",
      "insights",
      "proactive-ai-agents",
    );
    const files: Record<string, string> = {};
    for (const name of fs.readdirSync(srcDir)) {
      const full = path.join(srcDir, name);
      if (fs.statSync(full).isFile()) {
        files[name] = fs.readFileSync(full, "utf8");
      }
    }
    const manifest = JSON.parse(files["publish-manifest.json"]);
    delete manifest.files.blockers;
    files["publish-manifest.json"] = JSON.stringify(manifest, null, 2);
    delete files["evidence-standard.json"];

    const tmp = makeTempPackage("proactive-ai-agents", files);
    try {
      const loaded = getInsightBySlug("proactive-ai-agents", tmp.root)!;
      const result = validateInsightArticle(loaded, { insightsRoot: tmp.root });
      expect(result.valid).toBe(false);
      const codes = new Set(result.issues.map((i) => i.code));
      expect(codes.has("MANIFEST_MISSING_ENTRY")).toBe(true);
      expect(codes.has("MISSING_EVIDENCE_STANDARD")).toBe(true);
    } finally {
      tmp.cleanup();
    }
  });

  it("maps Technical Research cleanly as a subtype of Research", () => {
    const tmp = makeTempPackage("tech-note", {
      "ARTICLE.md": "## Scope\n\nTechnical findings {ev:our-analysis}.\n",
      "METADATA.md": `---
schemaVersion: "1.0"
title: "Systems Latency Study"
excerpt: "An empirical study of tail latency in multi-step agent pipelines."
category: "technical-research"
status: "draft"
publishedAt: "2026-12-21"
---`,
    });
    try {
      const loaded = getInsightBySlug("tech-note", tmp.root);
      expect(loaded?.category).toBe("research");
      expect(loaded?.subtype).toBe("technical-research");
    } finally {
      tmp.cleanup();
    }
  });
});

describe("Evidence Taxonomy, Ranges & Inline Annotation Parser", () => {
  it("registers all 7 required evidence categories plus disabled AshviTech experiment", () => {
    const required = [
      "primary-source",
      "company-claim",
      "reported",
      "independent-test",
      "individual-experience",
      "sources-disagree",
      "our-analysis",
      "ashvitech-experiment",
    ];
    for (const id of required) {
      expect(id in EVIDENCE_CATEGORIES).toBe(true);
      expect(normalizeEvidenceCategory(id)).toBe(id);
    }
    expect(normalizeEvidenceCategory("Primary Source")).toBe("primary-source");
    expect(normalizeEvidenceCategory("AshviTech experiment")).toBe(
      "ashvitech-experiment",
    );
  });

  it("expands en-dash and hyphen source ranges (T01–T06) and formats compactly", () => {
    expect(expandSourceIds("T01–T06")).toEqual([
      "T01",
      "T02",
      "T03",
      "T04",
      "T05",
      "T06",
    ]);
    expect(expandSourceIds("S01, S03, S08, S09, S12")).toEqual([
      "S01",
      "S03",
      "S08",
      "S09",
      "S12",
    ]);
    expect(formatSourceIdsCompact(["T01", "T02", "T03", "T04", "T05", "T06"])).toBe(
      "T01–T06",
    );
  });

  it("parses Claude's inline [Label · IDs; Label · IDs] syntax and flags inactive AshviTech experiment", () => {
    const article = getInsightBySlug("proactive-ai-agents")!;
    const std = article.evidenceStandard;

    const segments = parseInlineAnnotations(
      "Three are confirmed available [Primary source · S01, S03, S08, S09, S12; Reported · R24] and tested [Independent test · T01–T06]. [Our analysis]",
      std,
    );
    const annotations = segments.filter((s) => s.type === "annotation");
    expect(annotations).toHaveLength(3);

    const first = annotations[0];
    if (first.type === "annotation") {
      expect(first.pairs).toHaveLength(2);
      expect(first.pairs[0].category).toBe("primary-source");
      expect(first.pairs[0].sourceIds).toEqual(["S01", "S03", "S08", "S09", "S12"]);
      expect(first.pairs[1].category).toBe("reported");
      expect(first.pairs[1].sourceIds).toEqual(["R24"]);
    }

    const second = annotations[1];
    if (second.type === "annotation") {
      expect(second.sourceIds).toEqual(["T01", "T02", "T03", "T04", "T05", "T06"]);
      expect(second.evidenceIds).toEqual(["independent-test"]);
    }

    // Inactive category must be flagged
    const inactiveSegs = parseInlineAnnotations(
      "First-party test [AshviTech experiment · T01].",
      std,
    );
    const inactiveAnn = inactiveSegs.find((s) => s.type === "annotation");
    expect(inactiveAnn?.type).toBe("annotation");
    if (inactiveAnn?.type === "annotation") {
      expect(inactiveAnn.inactiveEvidenceIds).toEqual(["AshviTech experiment"]);
    }
  });

  it("retains backward compatibility with Schema v1.0 [S1 | label] and {ev:label}", () => {
    const segments = parseInlineAnnotations(
      "Observed latency varied [S1, S2 | company-claim, independent-test, sources-disagree] and reflects trade-offs {ev:our-analysis}.",
    );
    const annotations = segments.filter((s) => s.type === "annotation");
    expect(annotations).toHaveLength(2);
    if (annotations[0].type === "annotation") {
      expect(annotations[0].sourceIds).toEqual(["S1", "S2"]);
      expect(annotations[0].evidenceIds).toEqual([
        "company-claim",
        "independent-test",
        "sources-disagree",
      ]);
    }
  });
});

describe("Publication Lifecycle & Hardened Preview Access Control", () => {
  it("excludes review article from public listings, static params, sitemap, and related articles", () => {
    const unpublished = getAllInsightsIncludingUnpublished();
    expect(unpublished.some((a) => a.slug === "proactive-ai-agents")).toBe(true);

    const published = getPublishedInsights();
    expect(published.some((a) => a.slug === "proactive-ai-agents")).toBe(false);
    expect(getPublishedInsightSlugs()).not.toContain("proactive-ai-agents");

    const sitemapUrls = sitemap().map((e) => e.url);
    expect(sitemapUrls).toContain("https://www.ashvi.tech/insights");
    expect(sitemapUrls).not.toContain(
      "https://www.ashvi.tech/insights/proactive-ai-agents",
    );

    const reviewArticle = getInsightBySlug("proactive-ai-agents")!;
    const related = getRelatedInsights(reviewArticle, 3);
    expect(related.every((r) => r.status === "published")).toBe(true);
  });

  it("enforces short-lived signed tokens, rejects expired cookies, and hard-blocks previews in production", () => {
    const secret = "super-secret-staging-token-2026";
    const now = Date.now();
    const validCookie = createPreviewCookieToken(secret, { nowMs: now });
    const expiredCookie = createPreviewCookieToken(secret, {
      nowMs: now - 2 * 60 * 60 * 1000, // 2 hours ago (> 1h TTL)
    });

    expect(verifyPreviewAuthorization(secret, secret, now)).toBe(true);
    expect(verifyPreviewAuthorization(validCookie, secret, now)).toBe(true);
    expect(verifyPreviewAuthorization(expiredCookie, secret, now)).toBe(false);
    expect(verifyPreviewAuthorization("wrong-secret", secret, now)).toBe(false);
    expect(verifyPreviewAuthorization("short", "short", now)).toBe(false);

    expect(isPreviewCookieValid(validCookie, secret, now)).toBe(true);
    expect(isPreviewCookieValid(expiredCookie, secret, now)).toBe(false);
    expect(isPreviewCookieValid("tampered.cookie", secret, now)).toBe(false);

    // Production deployment (`VERCEL_ENV === "production"`) ALWAYS denies unpublished previews
    expect(
      canAccessInsightStatus("review", {
        nodeEnv: "production",
        vercelEnv: "production",
        previewCookieValue: validCookie,
        envSecret: secret,
        stagingPreviewEnabled: "true",
        nowMs: now,
      }),
    ).toBe(false);

    // Protected Vercel Preview allows review access when explicitly enabled
    expect(isProtectedVercelPreview("preview", "true")).toBe(true);
    expect(isProtectedVercelPreview("production", "true")).toBe(false);

    // Non-production server with valid short-lived cookie allows review, denies missing/expired
    expect(
      canAccessInsightStatus("review", {
        nodeEnv: "production",
        vercelEnv: "preview",
        previewCookieValue: validCookie,
        envSecret: secret,
        nowMs: now,
      }),
    ).toBe(true);
    expect(
      canAccessInsightStatus("review", {
        nodeEnv: "production",
        vercelEnv: "preview",
        previewCookieValue: expiredCookie,
        envSecret: secret,
        nowMs: now,
      }),
    ).toBe(false);
    expect(
      canAccessInsightStatus("review", {
        nodeEnv: "production",
        vercelEnv: "preview",
        previewCookieValue: undefined,
        envSecret: secret,
        nowMs: now,
      }),
    ).toBe(false);
  });
});

describe("Security Hardening & Build-Time Validation", () => {
  it("sanitizes URLs, asset paths, slugs, and JSON-LD payloads", () => {
    expect(isValidSlug("proactive-ai-agents")).toBe(true);
    expect(isValidSlug("../package.json")).toBe(false);
    expect(isValidSlug("Bad_Slug")).toBe(false);

    expect(sanitizeHref("https://ashvi.tech/research")).toBe(
      "https://ashvi.tech/research",
    );
    expect(sanitizeHref("/insights/proactive-ai-agents")).toBe(
      "/insights/proactive-ai-agents",
    );
    expect(sanitizeHref("#when-to-use-each")).toBe("#when-to-use-each");
    expect(sanitizeHref("javascript:alert(1)")).toBeNull();
    expect(sanitizeHref("java\tscript:alert(1)")).toBeNull();
    expect(sanitizeHref("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeHref("//evil.example/phish")).toBeNull();
    expect(sanitizeHref("/insights/../../etc/passwd")).toBeNull();

    expect(sanitizeAssetPath("/insights/proactive-ai-agents/cover.webp")).toBe(
      "/insights/proactive-ai-agents/cover.webp",
    );
    expect(
      sanitizeAssetPath("data:image/svg+xml,<svg onload=alert(1)>"),
    ).toBeNull();
    expect(sanitizeAssetPath("/../secret.png")).toBeNull();
    expect(sanitizeAssetPath("//cdn.evil.com/x.png")).toBeNull();

    const escaped = serializeJsonLd({
      headline: "</script><script>alert(1)</script>&\u2028\u2029",
    });
    expect(escaped).not.toContain("</script>");
    expect(escaped).not.toContain("<");
    expect(escaped).not.toContain(">");
    expect(escaped).not.toContain("&");
    expect(escaped).not.toContain("\u2028");
    expect(escaped).not.toContain("\u2029");
  });

  it("blocks published articles with unresolved blockers, invalid sources, broken anchors, missing assets, or unsafe links", () => {
    const tmp = makeTempPackage("broken-published", {
      "METADATA.md": `---
schemaVersion: "1.0"
title: "Published Broken Test"
excerpt: "A deliberately malformed published article to verify build-time validation."
category: "guides"
status: "published"
publishedAt: "2026-12-21"
coverImage:
  src: "/insights/broken-published/missing-cover.webp"
  alt: "Missing cover"
---`,
      "ARTICLE.md": `## Introduction {#intro}

Claims referencing unknown source [S99 | primary-source] and unknown tag {ev:made-up-tag}.
Broken [internal link](#does-not-exist) and unsafe [XSS link](javascript:alert(1)).

<!-- block:chart:nonexistent-chart -->
`,
      "SOURCES.md": `### [S1] Valid Source
- Source: AshviTech
- Year: 2026
`,
      "BLOCKERS.md": `- [ ] Unresolved legal review
- [x] Resolved item
`,
      "VISUALS.md": `---
visuals:
  - id: "cover"
    src: "/insights/broken-published/missing-cover.webp"
    alt: "Missing"
    visualLanguage: "L3"
    approved: false
---`,
    });

    try {
      const article = getInsightBySlug("broken-published", tmp.root)!;
      const result = validateInsightArticle(article);
      expect(result.valid).toBe(false);

      const errorCodes = new Set(
        result.issues.filter((i) => i.severity === "error").map((i) => i.code),
      );
      expect(errorCodes.has("MISSING_DISCLOSURE")).toBe(true);
      expect(errorCodes.has("UNRESOLVED_BLOCKERS")).toBe(true);
      expect(errorCodes.has("MISSING_COVER_ASSET")).toBe(true);
      expect(errorCodes.has("UNAPPROVED_VISUAL")).toBe(true);
      expect(errorCodes.has("INVALID_SOURCE_REF")).toBe(true);
      expect(errorCodes.has("UNKNOWN_EVIDENCE_CATEGORY")).toBe(true);
      expect(errorCodes.has("BROKEN_INTERNAL_ANCHOR")).toBe(true);
      expect(errorCodes.has("UNSAFE_LINK_URL")).toBe(true);
      expect(errorCodes.has("MISSING_DATA_BLOCK")).toBe(true);
    } finally {
      tmp.cleanup();
    }
  });

  it("parses explicit {#id} heading anchors, preserves navigation, and excludes tables/tags from reading time", () => {
    expect(activeSection("/insights")).toBe("/insights");
    expect(activeSection("/insights/proactive-ai-agents")).toBe("/insights");
    expect(themeForPath("/insights")).toBe("light");
    expect(themeForPath("/insights/proactive-ai-agents")).toBe("light");

    expect(parseHeadingWithAnchor("8. Which one for what {#when-to-use-each}")).toEqual({
      text: "8. Which one for what",
      explicitId: "when-to-use-each",
    });

    expect(slugifyHeading("Methodology & Sources")).toBe(
      "methodology-and-sources",
    );
    const alloc = createHeadingIdAllocator();
    expect(alloc("Overview").id).toBe("overview");
    expect(alloc("Overview").id).toBe("overview-2");
    expect(alloc("Ignored Title {#custom-anchor}")).toEqual({
      id: "custom-anchor",
      text: "Ignored Title",
    });
    expect(estimateReadingTimeMinutes("short note [Primary source · S01]")).toBe(1);
  });

  it("wires the hero artwork integration slot (16:9 desktop + 4:3 mobileSrc + OG) cleanly and validates missing mobileSrc", () => {
    const tmp = makeTempPackage("hero-slot-ready", {
      "METADATA.md": `---
schemaVersion: "1.0"
title: "Hero Artwork Slot Check"
excerpt: "Verifies responsive desktop + mobile hero artwork integration and OG alt wiring."
category: "research"
status: "published"
publishedAt: "2026-12-21"
disclosureLine: "Independent review by AshviTech."
coverImage:
  src: "/insights/hero-slot-ready/hero-16x9.webp"
  mobileSrc: "/insights/hero-slot-ready/hero-4x3-mobile.webp"
  alt: "Editorial architectural schematic of an approval gate on Paper."
  width: 1600
  height: 900
ogImage:
  src: "/insights/hero-slot-ready/og-1200x630.png"
  width: 1200
  height: 630
  alt: "Social card for Proactive AI Agents guide."
---`,
      "ARTICLE.md": "## Scope\n\nArtwork integration slot test. [Our analysis]\n",
    });

    try {
      const article = getInsightBySlug("hero-slot-ready", tmp.root)!;
      expect(article.coverImage?.src).toBe(
        "/insights/hero-slot-ready/hero-16x9.webp",
      );
      expect(article.coverImage?.mobileSrc).toBe(
        "/insights/hero-slot-ready/hero-4x3-mobile.webp",
      );
      expect(article.coverImage?.width).toBe(1600);
      expect(article.coverImage?.height).toBe(900);
      expect(article.ogImage).toBe("/insights/hero-slot-ready/og-1200x630.png");
      expect(article.ogImageAlt).toBe(
        "Social card for Proactive AI Agents guide.",
      );

      // Missing files under public/ must be flagged for published articles
      const validation = validateInsightArticle(article, {
        insightsRoot: tmp.root,
      });
      expect(validation.valid).toBe(false);
      const coverIssues = validation.issues.filter(
        (i) => i.code === "MISSING_COVER_ASSET",
      );
      expect(coverIssues.length).toBe(2);
      expect(coverIssues.some((i) => i.message.includes("hero-4x3-mobile"))).toBe(
        true,
      );
      expect(
        validation.issues.some((i) => i.code === "MISSING_OG_ASSET"),
      ).toBe(true);
    } finally {
      tmp.cleanup();
    }
  });

  it("integrates approved First Move responsive hero & OG assets for proactive-ai-agents while preserving review safeguards", () => {
    const article = getInsightBySlug("proactive-ai-agents")!;
    expect(article.status).toBe("review");
    expect(article.manifest?.publication_approved).toBe(false);
    expect(article.manifest?.validated_at).toBe("2026-12-21T14:23:53+00:00");
    expect(article.coverImage?.src).toBe(
      "/insights/proactive-ai-agents/hero-16x9.webp",
    );
    expect(article.coverImage?.mobileSrc).toBe(
      "/insights/proactive-ai-agents/hero-4x3-mobile.webp",
    );
    expect(article.coverImage?.width).toBe(1600);
    expect(article.coverImage?.height).toBe(900);
    expect(article.ogImage).toBe(
      "/insights/proactive-ai-agents/og-1200x630.png",
    );
    expect(article.ogImageAlt).toBe(
      "Proactive AI agents: which one should you use, and for what? AshviTech Insights guide 001.",
    );
    expect(article.comparisonV2?.products.map((p) => p.id)).toEqual([
      "dots",
      "duet",
      "gemini",
      "muse",
      "grok",
      "instinct",
    ]);

    // Rev 2.2 client follow-up pick: Limited evidence, dots -> duet order,
    // separate qualifications + unattended-test counter-evidence, and optional
    // per-agent evidence_by_agent breakdown preserved in canonical data.
    const followUpPick = article.comparisonV2?.picks[0];
    expect(followUpPick?.try_first).toEqual(["dots", "duet"]);
    expect(followUpPick?.evidence_strength).toBe("limited");
    expect(followUpPick?.basis).toContain("dots 7 of 9");
    expect(followUpPick?.basis).toContain("Duet 6 of 9");
    expect(followUpPick?.basis).toContain("paused itself (T01)");
    expect(followUpPick?.evidence_by_agent).toHaveLength(4);
    expect(
      followUpPick?.evidence_by_agent?.some(
        (item) =>
          item.agent === "duet" &&
          item.sources.includes("T01") &&
          /paused itself/i.test(item.claim),
      ),
    ).toBe(true);
  });
});
