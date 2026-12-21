"use client";

import { useState } from "react";
import Link from "next/link";
import {
  INSIGHT_CATEGORIES,
  INSIGHT_CATEGORY_ORDER,
  type InsightCategory,
  type InsightSummary,
} from "@/lib/insights/types";
import { formatInsightDate } from "@/lib/insights/utils";
import { cn } from "@/lib/utils";

type InsightsIndexClientProps = {
  articles: InsightSummary[];
};

export function InsightsIndexClient({ articles }: InsightsIndexClientProps) {
  const [selected, setSelected] = useState<"all" | InsightCategory>("all");

  const filtered =
    selected === "all"
      ? articles
      : articles.filter((a) => a.category === selected);

  const featured =
    selected === "all"
      ? filtered.find((a) => a.featured) ?? filtered[0]
      : undefined;

  const listItems = featured
    ? filtered.filter((a) => a.slug !== featured.slug)
    : filtered;

  return (
    <div>
      {/* Simplified 4-pillar category filter bar */}
      <div
        role="region"
        aria-label="Filter publications by category"
        className="border-b border-paper-line pb-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={selected === "all"}
            onClick={() => setSelected("all")}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-full px-4 font-mono text-[11.5px] uppercase tracking-[0.14em] transition-colors",
              selected === "all"
                ? "bg-ink-900 text-ashvi-white"
                : "border border-paper-line bg-ashvi-white text-ink/75 hover:border-ink-900/30 hover:text-ink-900",
            )}
          >
            All
            <span className="opacity-65">{articles.length}</span>
          </button>

          {INSIGHT_CATEGORY_ORDER.map((cat) => {
            const count = articles.filter((a) => a.category === cat).length;
            const active = selected === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(cat)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full px-4 font-mono text-[11.5px] uppercase tracking-[0.14em] transition-colors",
                  active
                    ? "bg-ink-900 text-ashvi-white"
                    : "border border-paper-line bg-ashvi-white text-ink/75 hover:border-ink-900/30 hover:text-ink-900",
                )}
              >
                {INSIGHT_CATEGORIES[cat].shortLabel}
                <span className="opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured publication */}
      {featured ? (
        <article className="border-b border-paper-line py-12 md:py-16">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.16em] text-tide-deep">
                  <span className="h-px w-5 bg-tide" aria-hidden="true" />
                  {INSIGHT_CATEGORIES[featured.category].label}
                </span>
                {featured.subtype ? (
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
                    / {featured.subtype.replace(/-/g, " ")}
                  </span>
                ) : null}
              </div>

              <h2 className="mt-5 font-serif text-[clamp(1.85rem,1.2rem+1.8vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.025em] text-ink-900 [font-variation-settings:'opsz'_48]">
                <Link
                  href={`/insights/${featured.slug}`}
                  className="transition-colors hover:text-signal"
                >
                  {featured.title}
                </Link>
              </h2>

              {featured.subtitle ? (
                <p className="mt-3 font-serif text-[1.15rem] leading-[1.45] text-ink/75">
                  {featured.subtitle}
                </p>
              ) : null}

              <p className="mt-5 max-w-[36rem] text-[16.5px] leading-[1.7] text-ink/72">
                {featured.excerpt}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11.5px] uppercase tracking-[0.13em] text-mute">
                <span>{featured.author.name}</span>
                {featured.publishedAt ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <time dateTime={featured.publishedAt}>
                      {formatInsightDate(featured.publishedAt)}
                    </time>
                  </>
                ) : null}
                <span aria-hidden="true">·</span>
                <span>{featured.readingTimeMinutes} min read</span>
              </div>

              <div className="mt-7">
                <Link
                  href={`/insights/${featured.slug}`}
                  className="group inline-flex items-center gap-2 text-[15px] font-medium text-ink-900 underline decoration-tide underline-offset-[6px] transition-colors hover:text-signal"
                >
                  Read publication
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                  >
                    →
                  </span>
                </Link>
              </div>
            </div>

            {featured.coverImage ? (
              <Link
                href={`/insights/${featured.slug}`}
                className="group block overflow-hidden rounded-2xl border border-paper-line bg-ashvi-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- article cover artwork */}
                <img
                  src={featured.coverImage.src}
                  alt={featured.coverImage.alt}
                  width={featured.coverImage.width ?? 1200}
                  height={featured.coverImage.height ?? 675}
                  className="block aspect-[16/10] w-full object-cover transition-transform duration-500 ease-calm group-hover:scale-[1.015] motion-reduce:transition-none"
                />
              </Link>
            ) : null}
          </div>
        </article>
      ) : null}

      {/* Editorial list */}
      {listItems.length > 0 ? (
        <ul className="divide-y divide-paper-line">
          {listItems.map((article) => (
            <li key={article.slug} className="py-9 md:py-11">
              <article className="grid gap-4 md:grid-cols-[200px_minmax(0,1fr)] md:gap-8">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-mute md:flex-col md:items-start md:pt-1.5">
                  <span className="text-signal">
                    {INSIGHT_CATEGORIES[article.category].shortLabel}
                  </span>
                  {article.publishedAt ? (
                    <time dateTime={article.publishedAt}>
                      {formatInsightDate(article.publishedAt)}
                    </time>
                  ) : null}
                  <span>{article.readingTimeMinutes} min read</span>
                </div>

                <div>
                  <h3 className="font-serif text-[clamp(1.4rem,1.1rem+0.9vw,1.85rem)] font-medium leading-[1.2] tracking-[-0.02em] text-ink-900">
                    <Link
                      href={`/insights/${article.slug}`}
                      className="transition-colors hover:text-signal"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-3 max-w-[42rem] text-[15.5px] leading-[1.7] text-ink/72">
                    {article.excerpt}
                  </p>
                  <p className="mt-3 text-[13.5px] text-mute">
                    {article.author.name}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : !featured ? (
        <div className="py-16 md:py-20">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-signal">
            {selected === "all"
              ? "Forthcoming Publications"
              : INSIGHT_CATEGORIES[selected].label}
          </p>
          <p className="mt-3 max-w-[38rem] font-serif text-[clamp(1.5rem,1.2rem+0.9vw,2rem)] leading-[1.28] text-ink-900">
            {selected === "all"
              ? "Our first research publications and engineering guides are in editorial review."
              : `No published ${INSIGHT_CATEGORIES[selected].label.toLowerCase()} yet.`}
          </p>
          <p className="mt-3 max-w-[36rem] text-[15.5px] leading-[1.7] text-ink/72">
            {selected === "all"
              ? "Every AshviTech publication undergoes source verification, evidence classification, and methodological review before release."
              : INSIGHT_CATEGORIES[selected].description}
          </p>
        </div>
      ) : null}
    </div>
  );
}
