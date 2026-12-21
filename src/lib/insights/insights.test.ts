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
  verifyPreviewSecret,
} from "./access";
import {
  EVIDENCE_CATEGORIES,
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

describe("Canonical Editorial Package Adapter (Schema v1.0)", () => {
  it("loads proactive-ai-agents directly from ARTICLE.md + METADATA.md + SOURCES.md + comparison.json", () => {
    expect(getAllInsightSlugs()).toContain("proactive-ai-agents");

    const article = getInsightBySlug("proactive-ai-agents");
    expect(article).not.toBeNull();
    expect(article?.packageFormat).toBe("editorial-package");
    expect(article?.schemaVersion).toBe("1.0");
    expect(article?.category).toBe("guides");
    expect(article?.status).toBe("placeholder");
    expect(article?.coverImage?.visualLanguage).toBe("L3");
    expect(article?.disclosure?.sponsorship).toBeTruthy();
    expect(article?.methodology?.limitations.length).toBeGreaterThanOrEqual(2);
    expect(article?.references.map((r) => r.id)).toEqual(["S1", "S2", "S3"]);
    expect(article?.blockers.length).toBeGreaterThanOrEqual(3);
    expect(article?.blockers.every((b) => !b.resolved)).toBe(true);
    expect(article?.changelog.length).toBeGreaterThanOrEqual(1);

    // Structured data-driven blocks
    expect(Object.keys(article?.blocks.recommendations ?? {})).toContain(
      "quick-recommendations-placeholder",
    );
    expect(Object.keys(article?.blocks.comparisons ?? {})).toContain(
      "system-matrix-placeholder",
    );
    expect(Object.keys(article?.blocks.findings ?? {})).toContain(
      "core-findings-placeholder",
    );
    expect(Object.keys(article?.blocks.charts ?? {})).toContain(
      "evidence-signal-placeholder",
    );
    expect(Object.keys(article?.blocks.timelines ?? {})).toContain(
      "milestone-timeline-placeholder",
    );
    expect(Object.keys(article?.blocks.frameworks ?? {})).toContain(
      "operating-model-placeholder",
    );
    expect(Object.keys(article?.blocks.scorecards ?? {})).toContain(
      "readiness-scorecard-placeholder",
    );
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

describe("Evidence Taxonomy & Inline Annotation Parser", () => {
  it("registers all 7 required evidence categories plus AshviTech experiment", () => {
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

  it("supports multiple sources and multiple evidence classifications on the same claim", () => {
    const segments = parseInlineAnnotations(
      "Observed latency varied [S1, S2 | company-claim, independent-test, sources-disagree] and reflects design trade-offs {ev:our-analysis}.",
    );
    const annotations = segments.filter((s) => s.type === "annotation");
    expect(annotations).toHaveLength(2);

    const first = annotations[0];
    if (first.type === "annotation") {
      expect(first.sourceIds).toEqual(["S1", "S2"]);
      expect(first.evidenceIds).toEqual([
        "company-claim",
        "independent-test",
        "sources-disagree",
      ]);
      expect(first.unknownEvidenceIds).toEqual([]);
    }

    const second = annotations[1];
    if (second.type === "annotation") {
      expect(second.sourceIds).toEqual([]);
      expect(second.evidenceIds).toEqual(["our-analysis"]);
    }
  });

  it("merges adjacent source citations and evidence tags into one claim annotation", () => {
    const segments = parseInlineAnnotations(
      "Verified against docs [S1, S2] {ev:primary-source, ashvitech-experiment}.",
    );
    const annotations = segments.filter((s) => s.type === "annotation");
    expect(annotations).toHaveLength(1);
    if (annotations[0].type === "annotation") {
      expect(annotations[0].sourceIds).toEqual(["S1", "S2"]);
      expect(annotations[0].evidenceIds).toEqual([
        "primary-source",
        "ashvitech-experiment",
      ]);
    }
  });
});

describe("Publication Lifecycle & Protected Access Control", () => {
  it("excludes unpublished states from public listings, static params, sitemap, and related articles", () => {
    const unpublished = getAllInsightsIncludingUnpublished();
    expect(unpublished.some((a) => a.slug === "proactive-ai-agents")).toBe(true);

    // Since proactive-ai-agents is currently `placeholder`, it must NOT leak publicly
    const published = getPublishedInsights();
    expect(published.some((a) => a.slug === "proactive-ai-agents")).toBe(false);
    expect(getPublishedInsightSlugs()).not.toContain("proactive-ai-agents");

    const sitemapUrls = sitemap().map((e) => e.url);
    expect(sitemapUrls).toContain("https://www.ashvi.tech/insights");
    expect(sitemapUrls).not.toContain(
      "https://www.ashvi.tech/insights/proactive-ai-agents",
    );

    const placeholderArticle = getInsightBySlug("proactive-ai-agents")!;
    const related = getRelatedInsights(placeholderArticle, 3);
    expect(related.every((r) => r.status === "published")).toBe(true);
  });

  it("enforces server-side preview authentication for unpublished states in production", () => {
    const secret = "super-secret-staging-token-2026";
    const validCookie = createPreviewCookieToken(secret);

    expect(verifyPreviewSecret(secret, secret)).toBe(true);
    expect(verifyPreviewSecret("wrong-secret", secret)).toBe(false);
    expect(verifyPreviewSecret("short", "short")).toBe(false);
    expect(isPreviewCookieValid(validCookie, secret)).toBe(true);
    expect(isPreviewCookieValid("tampered-cookie", secret)).toBe(false);

    // Published is always publicly accessible
    expect(
      canAccessInsightStatus("published", { nodeEnv: "production" }),
    ).toBe(true);

    // Unpublished states are DENIED in production without valid cookie
    for (const status of [
      "placeholder",
      "draft",
      "review",
      "archived",
    ] as const) {
      expect(
        canAccessInsightStatus(status, {
          nodeEnv: "production",
          previewCookieValue: undefined,
          envSecret: secret,
        }),
      ).toBe(false);

      expect(
        canAccessInsightStatus(status, {
          nodeEnv: "production",
          previewCookieValue: "invalid",
          envSecret: secret,
        }),
      ).toBe(false);

      // Allowed ONLY with valid HMAC cookie
      expect(
        canAccessInsightStatus(status, {
          nodeEnv: "production",
          previewCookieValue: validCookie,
          envSecret: secret,
        }),
      ).toBe(true);

      // Allowed in local development
      expect(
        canAccessInsightStatus(status, {
          nodeEnv: "development",
        }),
      ).toBe(true);
    }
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
    expect(sanitizeHref("#methodology")).toBe("#methodology");
    expect(sanitizeHref("javascript:alert(1)")).toBeNull();
    expect(sanitizeHref("java\tscript:alert(1)")).toBeNull();
    expect(sanitizeHref("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeHref("//evil.example/phish")).toBeNull();
    expect(sanitizeHref("/insights/../../etc/passwd")).toBeNull();

    expect(sanitizeAssetPath("/insights/proactive-ai-agents/cover.webp")).toBe(
      "/insights/proactive-ai-agents/cover.webp",
    );
    expect(sanitizeAssetPath("data:image/svg+xml,<svg onload=alert(1)>")).toBeNull();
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
      "ARTICLE.md": `## Introduction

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

  it("validates navigation, heading IDs, and reading time cleanly", () => {
    expect(activeSection("/insights")).toBe("/insights");
    expect(activeSection("/insights/proactive-ai-agents")).toBe("/insights");
    expect(themeForPath("/insights")).toBe("light");
    expect(themeForPath("/insights/proactive-ai-agents")).toBe("light");

    expect(slugifyHeading("Methodology & Sources")).toBe(
      "methodology-and-sources",
    );
    const alloc = createHeadingIdAllocator();
    expect(alloc("Overview")).toBe("overview");
    expect(alloc("Overview")).toBe("overview-2");
    expect(estimateReadingTimeMinutes("short note")).toBe(1);
  });
});
