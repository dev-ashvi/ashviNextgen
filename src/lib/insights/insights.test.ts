import { describe, expect, it } from "vitest";
import { activeSection, themeForPath } from "@/components/layout/nav/navData";
import {
  getAllInsightSlugs,
  getAllInsights,
  getInsightBySlug,
} from "./loader";
import {
  createHeadingIdAllocator,
  estimateReadingTimeMinutes,
  slugifyHeading,
} from "./utils";
import { articleJsonLd, buildArticleMetadata } from "@/lib/seo";
import sitemap from "@/app/sitemap";

describe("Insights content architecture", () => {
  it("discovers and loads the proactive-ai-agents placeholder route", () => {
    const slugs = getAllInsightSlugs();
    expect(slugs).toContain("proactive-ai-agents");

    const article = getInsightBySlug("proactive-ai-agents");
    expect(article).not.toBeNull();
    expect(article?.title).toBe("Proactive AI Agents");
    expect(article?.status).toBe("placeholder");
    expect(article?.category).toBe("research-publication");
    expect(article?.author.name).toBe("AshviTech Research");
    expect(article?.toc.length).toBeGreaterThanOrEqual(4);
    expect(article?.tables["agent-comparison-placeholder"]).toBeDefined();
    expect(article?.references.length).toBe(2);
    expect(article?.keyFindings.length).toBe(3);
  });

  it("rejects path traversal slugs safely", () => {
    expect(getInsightBySlug("../package.json")).toBeNull();
    expect(getInsightBySlug("does-not-exist")).toBeNull();
  });

  it("returns sorted insight summaries for the landing page", () => {
    const items = getAllInsights();
    expect(items.length).toBeGreaterThanOrEqual(1);
    expect(items.some((i) => i.slug === "proactive-ai-agents")).toBe(true);
  });

  it("generates deterministic, deduplicated heading anchor IDs", () => {
    expect(slugifyHeading("Methodology & Sources")).toBe(
      "methodology-and-sources",
    );
    const alloc = createHeadingIdAllocator();
    expect(alloc("Overview")).toBe("overview");
    expect(alloc("Overview")).toBe("overview-2");
    expect(alloc("Overview")).toBe("overview-3");
  });

  it("estimates reading time cleanly", () => {
    expect(estimateReadingTimeMinutes("short note")).toBe(1);
    const words = Array.from({ length: 450 }, () => "word").join(" ");
    expect(estimateReadingTimeMinutes(words)).toBe(3);
  });

  it("integrates Insights routes into navigation, sitemap, metadata, and JSON-LD", () => {
    expect(activeSection("/insights")).toBe("/insights");
    expect(activeSection("/insights/proactive-ai-agents")).toBe("/insights");
    expect(themeForPath("/insights")).toBe("light");
    expect(themeForPath("/insights/proactive-ai-agents")).toBe("light");

    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toContain("https://www.ashvi.tech/insights");
    expect(urls).toContain(
      "https://www.ashvi.tech/insights/proactive-ai-agents",
    );

    const meta = buildArticleMetadata({
      title: "Proactive AI Agents",
      description: "Test excerpt",
      path: "/insights/proactive-ai-agents",
      publishedAt: "2026-12-21",
      authorName: "AshviTech Research",
      section: "Research Publication",
    });
    expect(meta.alternates?.canonical).toBe(
      "https://www.ashvi.tech/insights/proactive-ai-agents",
    );

    const ld = articleJsonLd({
      title: "Proactive AI Agents",
      description: "Test excerpt",
      path: "/insights/proactive-ai-agents",
      publishedAt: "2026-12-21",
      authorName: "AshviTech Research",
      section: "Research Publication",
    });
    expect(ld["@type"]).toBe("Article");
    expect(ld.url).toBe("https://www.ashvi.tech/insights/proactive-ai-agents");
  });
});
