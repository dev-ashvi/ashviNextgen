import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleChangelog } from "@/components/insights/ArticleChangelog";
import { ArticleProse } from "@/components/insights/ArticleProse";
import { AuthorProfileCard } from "@/components/insights/AuthorProfileCard";
import { MethodologySourcesSection } from "@/components/insights/MethodologySourcesSection";
import { RelatedArticles } from "@/components/insights/RelatedArticles";
import { ShareBar } from "@/components/insights/ShareBar";
import { TableOfContents } from "@/components/insights/TableOfContents";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  canAccessInsightStatus,
  isPreviewEnvironment,
} from "@/lib/insights/access";
import {
  getAllInsightsIncludingUnpublished,
  getInsightBySlug,
  getPublishedInsightSlugs,
  getRelatedInsights,
} from "@/lib/insights/loader";
import { INSIGHT_CATEGORIES, type InsightStatus } from "@/lib/insights/types";
import { countWords, formatInsightDate } from "@/lib/insights/utils";
import {
  absoluteUrl,
  articleJsonLd,
  breadcrumbJsonLd,
  buildArticleMetadata,
} from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const UNPUBLISHED_LABELS: Record<Exclude<InsightStatus, "published">, string> = {
  placeholder: "Placeholder Preview",
  draft: "Draft Preview",
  review: "Editorial Review Preview",
  archived: "Archived Record",
};

/**
 * On Production, ONLY `published` articles are statically pre-rendered (and
 * unpublished slugs always return HTTP 404).
 * On Vercel Preview (`VERCEL_ENV === "preview"`), `draft` and `review` slugs
 * are also pre-rendered so direct preview URLs resolve reliably without
 * runtime filesystem/env dependencies, while remaining excluded from `/insights`
 * listings, `/sitemap.xml`, and search indexing (`noindex`).
 */
export function generateStaticParams() {
  const slugs = isPreviewEnvironment()
    ? getAllInsightsIncludingUnpublished()
        .filter(
          (article) =>
            article.status === "published" ||
            article.status === "draft" ||
            article.status === "review",
        )
        .map((article) => article.slug)
    : getPublishedInsightSlugs();

  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) return {};

  if (!canAccessInsightStatus(article.status)) return {};

  const categoryLabel = INSIGHT_CATEGORIES[article.category].label;
  const baseMeta = buildArticleMetadata({
    title: article.seoTitle ?? article.title,
    description: article.excerpt,
    path: `/insights/${article.slug}`,
    publishedAt: article.publishedAt ?? undefined,
    updatedAt: article.updatedAt ?? undefined,
    authorName: article.author.name,
    section: categoryLabel,
    tags: article.tags,
    ogImage: article.ogImage,
    ogImageAlt: article.ogImageAlt ?? article.coverImage?.alt ?? article.title,
  });

  if (article.status !== "published") {
    return {
      ...baseMeta,
      robots: { index: false, follow: false },
    };
  }

  return baseMeta;
}

/**
 * Concept C type-only hero headline treatment (approved temporary staging
 * treatment until original hero artwork is supplied separately).
 * Splits on `: ` so the hinge clause renders in Newsreader Italic.
 */
function HeroTitle({ title }: { title: string }) {
  const idx = title.indexOf(": ");
  if (idx === -1) return <>{title}</>;
  const lead = title.slice(0, idx + 1);
  const hinge = title.slice(idx + 2);
  return (
    <>
      <span>{lead} </span>
      <em className="font-normal italic text-ink-900">{hinge}</em>
    </>
  );
}

export default async function InsightArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) notFound();

  if (!canAccessInsightStatus(article.status)) notFound();

  const categoryMeta = INSIGHT_CATEGORIES[article.category];
  const canonicalUrl = absoluteUrl(`/insights/${article.slug}`);
  const related = getRelatedInsights(article, 3);
  const wordCount = countWords(article.content);
  const isUnpublished = article.status !== "published";
  const isV2Package = Boolean(article.comparisonV2);

  // Build TOC without duplicating #sources or #changelog already inside ARTICLE.md.
  // In practical-guide mode (evidenceLabels === false), simplify TOC to main H2 sections.
  const existingIds = new Set(article.toc.map((t) => t.id));
  const tocItems =
    article.evidenceLabels === false
      ? article.toc.filter((t) => t.level === 2 && t.id !== "changelog")
      : [...article.toc];
  if (!isV2Package) {
    if ((article.methodology || article.disclosure) && !existingIds.has("methodology")) {
      tocItems.push({
        id: "methodology",
        text: "Methodology & Disclosure",
        level: 2,
      });
    }
    if (article.references.length > 0 && !existingIds.has("references")) {
      tocItems.push({ id: "references", text: "References", level: 2 });
    }
    if (article.changelog.length > 0 && !existingIds.has("changelog")) {
      tocItems.push({ id: "changelog", text: "Changelog", level: 2 });
    }
  }

  return (
    <div lang={article.lang ?? "en-IN"} className="bg-paper text-ink">
      {!isUnpublished && article.publishedAt ? (
        <JsonLd
          data={[
            articleJsonLd({
              title: article.title,
              description: article.excerpt,
              path: `/insights/${article.slug}`,
              publishedAt: article.publishedAt,
              updatedAt: article.updatedAt ?? undefined,
              authorName: article.author.name,
              authorRole: article.author.role,
              authorUrl: article.author.url,
              authorType: "Person",
              inLanguage: article.lang ?? "en-IN",
              section: categoryMeta.label,
              tags: article.tags,
              image: article.ogImage,
              wordCount,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Insights", path: "/insights" },
              { name: article.title, path: `/insights/${article.slug}` },
            ]),
          ]}
        />
      ) : null}

      <article className="pt-[calc(84px+1.75rem)] pb-20 md:pt-[calc(84px+3rem)] md:pb-28">
        <div className="insights-shell">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="insights-no-print flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-mute"
          >
            <Link
              href="/insights"
              className="transition-colors hover:text-ink-900"
            >
              Insights
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-signal">
              {categoryMeta.label}
              {article.publicationNumber ? ` ${article.publicationNumber}` : null}
            </span>
            {article.subtype ? (
              <>
                <span aria-hidden="true">/</span>
                <span>{article.subtype.replace(/-/g, " ")}</span>
              </>
            ) : null}
          </nav>

          {/* Preview/dev status banner */}
          {article.status !== "published" ? (
            <div
              role="status"
              data-staging-banner="true"
              className="insights-no-print mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-paper-line bg-ashvi-white px-5 py-3 text-[13px] text-ink"
            >
              <div>
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.15em] text-signal">
                  {UNPUBLISHED_LABELS[article.status]}
                </span>
                <p className="mt-0.5 text-ink/78">
                  Preview build only. Noindex, uncached, and inaccessible in
                  production.
                </p>
              </div>
            </div>
          ) : null}

          {/* K1 — Paper-theme Editorial Hero (Concept C type-only staging treatment when coverImage absent) */}
          <header className="mt-6 max-w-[49rem] border-b border-paper-line pb-6 md:mt-8 md:pb-8">
            <h1 className="font-serif text-[clamp(2rem,1.2rem+2.7vw,3.35rem)] font-medium leading-[1.09] tracking-[-0.026em] text-ink-900 [font-variation-settings:'opsz'_72]">
              <HeroTitle title={article.title} />
            </h1>

            {article.subtitle ? (
              <p className="mt-3.5 max-w-[44rem] font-serif text-[clamp(1.08rem,0.96rem+0.45vw,1.35rem)] leading-[1.48] text-ink/78">
                {article.subtitle}
              </p>
            ) : null}

            {/* Prominent reader shortcuts near the top — Quick Picks, practical workflows, and first-agent setup */}
            {existingIds.has("quick-picks") ||
            existingIds.has("workflows") ||
            existingIds.has("first-agent") ||
            existingIds.has("compare") ? (
              <nav
                aria-label="Quick navigation"
                className="insights-no-print mt-4 flex flex-wrap items-center gap-2.5"
              >
                {existingIds.has("quick-picks") ? (
                  <a
                    href="#quick-picks"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-signal/45 bg-signal/[0.06] px-4 py-1.5 text-[13.5px] font-semibold text-signal transition-colors hover:border-signal hover:bg-signal/[0.11]"
                  >
                    <span>Quick picks</span>
                    <span aria-hidden="true">→</span>
                  </a>
                ) : null}
                {existingIds.has("workflows") ? (
                  <a
                    href="#workflows"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-paper-line bg-ashvi-white px-4 py-1.5 text-[13.5px] font-medium text-ink-900 transition-colors hover:border-signal hover:text-signal"
                  >
                    <span>Copy-and-paste jobs</span>
                    <span aria-hidden="true">→</span>
                  </a>
                ) : null}
                {existingIds.has("first-agent") ? (
                  <a
                    href="#first-agent"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-paper-line bg-ashvi-white px-4 py-1.5 text-[13.5px] font-medium text-ink-900 transition-colors hover:border-signal hover:text-signal"
                  >
                    <span>20-minute setup</span>
                    <span aria-hidden="true">→</span>
                  </a>
                ) : existingIds.has("compare") ? (
                  <a
                    href="#compare"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-paper-line bg-ashvi-white px-4 py-1.5 text-[13.5px] font-medium text-ink-900 transition-colors hover:border-signal hover:text-signal"
                  >
                    <span>Compare all six</span>
                    <span aria-hidden="true">→</span>
                  </a>
                ) : null}
              </nav>
            ) : null}

            {/* Metadata & Share Row */}
            <div className="mt-5 flex flex-col gap-3.5 border-t border-paper-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13.5px]">
                <div>
                  <dt className="sr-only">Author</dt>
                  <dd className="font-medium text-ink-900">
                    {article.bylineAffiliation ? (
                      <>
                        <a
                          href="#author"
                          className="underline decoration-signal/35 underline-offset-4 transition-colors hover:text-signal hover:decoration-signal"
                        >
                          {article.author.name}
                        </a>
                        <span className="font-normal text-mute">
                          {" "}
                          · {article.bylineAffiliation}
                        </span>
                      </>
                    ) : (
                      <>
                        By {article.author.name}
                        {article.author.role ? (
                          <span className="font-normal text-mute">
                            , {article.author.role}
                          </span>
                        ) : null}
                      </>
                    )}
                  </dd>
                </div>

                {article.factsCheckedAt && !article.methodologyAnchor ? (
                  <div>
                    <dt className="sr-only">Facts checked</dt>
                    <dd className="text-mute">
                      Facts checked{" "}
                      <time dateTime={article.factsCheckedAt}>
                        {formatInsightDate(article.factsCheckedAt)}
                      </time>
                    </dd>
                  </div>
                ) : null}

                {article.publishedAt ? (
                  <div>
                    <dt className="sr-only">Published</dt>
                    <dd className="text-mute">
                      Published{" "}
                      <time dateTime={article.publishedAt}>
                        {formatInsightDate(article.publishedAt)}
                      </time>
                    </dd>
                  </div>
                ) : article.methodologyAnchor && isUnpublished ? (
                  <div>
                    <dt className="sr-only">Published</dt>
                    <dd className="text-mute">Date set on publication</dd>
                  </div>
                ) : null}

                {article.updatedAt &&
                article.updatedAt !== article.publishedAt ? (
                  <div>
                    <dt className="sr-only">Last updated</dt>
                    <dd className="text-mute">
                      Updated{" "}
                      <time dateTime={article.updatedAt}>
                        {formatInsightDate(article.updatedAt)}
                      </time>
                    </dd>
                  </div>
                ) : null}

                <div>
                  <dt className="sr-only">Reading time</dt>
                  <dd className="font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-signal">
                    {article.readingTimeMinutes} min read
                  </dd>
                </div>
              </dl>

              <div className="insights-no-print">
                <ShareBar title={article.title} url={canonicalUrl} />
              </div>
            </div>

            {article.methodologyAnchor ? (
              <p className="insights-no-print mt-3 text-[13px]">
                <a
                  href={`#${article.methodologyAnchor}`}
                  className="inline-block py-1 text-mute underline decoration-signal/35 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-ink-900"
                >
                  Research methodology and disclosures
                </a>
              </p>
            ) : article.disclosureLine ? (
              <p className="mt-3 font-mono text-[11.5px] tracking-[0.02em] text-mute">
                {article.disclosureLine}
              </p>
            ) : null}
          </header>

          {/* Hero Artwork Slot (Paper container throughout — supports 16:9 desktop + optional 4:3 mobile crop via <picture>; hidden cleanly until original artwork is supplied) */}
          {article.coverImage ? (
            <figure
              data-hero-artwork-slot="true"
              className="mt-5 max-w-[49rem] md:mt-7"
            >
              <div className="overflow-hidden rounded-2xl border border-paper-line bg-ashvi-white">
                <picture>
                  {article.coverImage.mobileSrc ? (
                    <source
                      media="(max-width: 639px)"
                      srcSet={article.coverImage.mobileSrc}
                    />
                  ) : null}
                  <img
                    src={article.coverImage.src}
                    alt={article.coverImage.alt}
                    width={article.coverImage.width ?? 1600}
                    height={article.coverImage.height ?? 900}
                    fetchPriority="high"
                    className={
                      article.coverImage.mobileSrc
                        ? "block aspect-[4/3] w-full object-cover sm:aspect-[16/9]"
                        : "block aspect-[16/9] w-full object-cover"
                    }
                  />
                </picture>
              </div>
              {article.coverImage.caption || article.coverImage.credit ? (
                <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-[13.5px] leading-relaxed text-mute">
                  <span>{article.coverImage.caption}</span>
                  {article.coverImage.credit ? (
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
                      {article.coverImage.credit}
                    </span>
                  ) : null}
                </figcaption>
              ) : null}
            </figure>
          ) : null}

          {/* Reading Body + Sticky TOC Rail (prose stays at comfortable measure; `.insights-wide` research components use the full column width) */}
          <div className="mt-8 grid items-start gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_215px] lg:gap-10 xl:gap-12">
            <div className="min-w-0">
              {/* Mobile / Tablet Collapsible TOC */}
              <div className="insights-no-print max-w-[44rem]">
                <TableOfContents items={tocItems} variant="mobile" />
              </div>

              {/* Optional Key Findings Callout Summary (for v1 articles) */}
              {article.keyFindings.length > 0 ? (
                <aside
                  aria-label="Key findings"
                  className="mb-10 rounded-xl border border-paper-line border-l-[3px] border-l-signal bg-ashvi-white px-6 py-6 sm:px-7"
                >
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
                    Key Findings
                  </p>
                  <ul className="mt-3.5 list-disc space-y-2.5 pl-5 text-[15.5px] leading-[1.65] text-ink/84 marker:text-tide">
                    {article.keyFindings.map((finding, idx) => (
                      <li key={idx}>{finding}</li>
                    ))}
                  </ul>
                </aside>
              ) : null}

              {/* Markdown Editorial Body + Structured Paper-Theme Components */}
              <ArticleProse
                markdown={article.content}
                blocks={article.blocks}
                references={article.references}
                comparisonV2={article.comparisonV2}
                evidenceStandard={article.evidenceStandard}
                evidenceLabels={article.evidenceLabels}
                imageSizes={article.imageSizes}
              />

              {/* Tags */}
              {article.tags.length > 0 ? (
                <div className="insights-no-print mt-12 flex flex-wrap items-center gap-2 border-t border-paper-line pt-7">
                  <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.15em] text-mute">
                    Topics
                  </span>
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-paper-line bg-ashvi-white px-3 py-1 font-mono text-[11px] text-ink/78"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* For v1 articles without built-in #sources/#changelog in ARTICLE.md */}
              {!isV2Package ? (
                <>
                  <MethodologySourcesSection
                    disclosure={article.disclosure}
                    methodology={article.methodology}
                    usedEvidenceCategories={article.usedEvidenceCategories}
                    references={article.references}
                  />
                  <ArticleChangelog entries={article.changelog} />
                </>
              ) : null}

              {/* Author Profile */}
              <div className="insights-no-print">
                <AuthorProfileCard author={article.author} />
              </div>
            </div>

            {/* Desktop Sticky TOC */}
            <div className="insights-no-print">
              <TableOfContents items={tocItems} variant="desktop" />
            </div>
          </div>
        </div>
      </article>

      {/* Related Insights (published only) */}
      <div className="insights-no-print">
        <RelatedArticles articles={related} />
      </div>
    </div>
  );
}
