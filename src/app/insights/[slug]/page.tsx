import type { Metadata } from "next";
import { cookies, draftMode } from "next/headers";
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
  PREVIEW_COOKIE_NAME,
} from "@/lib/insights/access";
import {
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
 * Only `published` articles are statically pre-rendered at build time.
 * Unpublished slugs execute dynamically on demand and are strictly gated by
 * server-side preview authorization (`canAccessInsightStatus`) — returning 404
 * for unauthorized requests in production.
 */
export function generateStaticParams() {
  return getPublishedInsightSlugs().map((slug) => ({ slug }));
}

async function authorizeArticleAccess(status: InsightStatus): Promise<boolean> {
  // Fast path: published articles never read draftMode or cookies, preserving SSG.
  if (status === "published") return true;
  if (process.env.NODE_ENV === "development") return true;

  // draftMode() is statically safe in Next.js 15; when disabled, return false
  // immediately (HTTP 404) without triggering DYNAMIC_SERVER_USAGE.
  const { isEnabled: isDraftMode } = await draftMode();
  if (!isDraftMode) return false;

  // Defense-in-depth: also verify the constant-time HMAC preview cookie.
  const cookieStore = await cookies();
  const token = cookieStore.get(PREVIEW_COOKIE_NAME)?.value;
  return canAccessInsightStatus(status, { previewCookieValue: token });
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) return {};

  const allowed = await authorizeArticleAccess(article.status);
  if (!allowed) return {};

  const categoryLabel = INSIGHT_CATEGORIES[article.category].label;
  const baseMeta = buildArticleMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/insights/${article.slug}`,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    authorName: article.author.name,
    section: categoryLabel,
    tags: article.tags,
    ogImage: article.ogImage,
    ogImageAlt: article.coverImage?.alt ?? article.title,
  });

  if (article.status !== "published") {
    return {
      ...baseMeta,
      robots: { index: false, follow: false },
    };
  }

  return baseMeta;
}

export default async function InsightArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) notFound();

  const allowed = await authorizeArticleAccess(article.status);
  if (!allowed) notFound();

  const categoryMeta = INSIGHT_CATEGORIES[article.category];
  const canonicalUrl = absoluteUrl(`/insights/${article.slug}`);
  const related = getRelatedInsights(article, 3);
  const wordCount = countWords(article.content);
  const isUnpublished = article.status !== "published";
  const isDimensionalCover = article.coverImage?.visualLanguage === "L3";

  const tocItems = [...article.toc];
  if (article.methodology || article.disclosure) {
    tocItems.push({
      id: "methodology",
      text: "Methodology & Disclosure",
      level: 2,
    });
  }
  if (article.references.length > 0) {
    tocItems.push({ id: "references", text: "References", level: 2 });
  }
  if (article.changelog.length > 0) {
    tocItems.push({ id: "changelog", text: "Changelog", level: 2 });
  }

  return (
    <div className="bg-paper text-ink">
      {!isUnpublished ? (
        <JsonLd
          data={[
            articleJsonLd({
              title: article.title,
              description: article.excerpt,
              path: `/insights/${article.slug}`,
              publishedAt: article.publishedAt,
              updatedAt: article.updatedAt,
              authorName: article.author.name,
              authorUrl: article.author.url,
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

      <article className="pt-[calc(84px+2.5rem)] pb-20 md:pt-[calc(84px+4rem)] md:pb-28">
        <div className="shell">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.15em] text-mute"
          >
            <Link
              href="/insights"
              className="transition-colors hover:text-ink-900"
            >
              Insights
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-tide-deep">{categoryMeta.label}</span>
            {article.subtype ? (
              <>
                <span aria-hidden="true">/</span>
                <span>{article.subtype.replace(/-/g, " ")}</span>
              </>
            ) : null}
          </nav>

          {/* Authorized staging/dev status indicator (never used as access control) */}
          {article.status !== "published" ? (
            <div
              role="status"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-900/15 bg-ashvi-white px-5 py-3.5 text-[13.5px] text-ink"
            >
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-tide-deep">
                  {UNPUBLISHED_LABELS[article.status]}
                </span>
                <p className="mt-0.5 text-ink/75">
                  Authorized preview only. This route returns HTTP 404 publicly
                  and is excluded from listings, sitemaps, and search indexing.
                </p>
              </div>
              <a
                href="/api/insights/preview?exit=1"
                className="font-mono text-[11px] uppercase tracking-[0.13em] text-signal underline underline-offset-4 hover:text-ink-900"
              >
                Exit preview
              </a>
            </div>
          ) : null}

          {/* Article Header (L1 Editorial Typography) */}
          <header className="mt-8 max-w-[48rem]">
            <h1 className="font-serif text-[clamp(2.1rem,1.25rem+2.8vw,3.45rem)] font-medium leading-[1.08] tracking-[-0.028em] text-ink-900 [font-variation-settings:'opsz'_72]">
              {article.title}
            </h1>

            {article.subtitle ? (
              <p className="mt-5 font-serif text-[clamp(1.2rem,1.02rem+0.55vw,1.5rem)] leading-[1.42] text-ink/75">
                {article.subtitle}
              </p>
            ) : null}

            {/* Metadata & Share Row */}
            <div className="mt-8 flex flex-col gap-5 border-y border-paper-line py-5 sm:flex-row sm:items-center sm:justify-between">
              <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13.5px]">
                <div>
                  <dt className="sr-only">Author</dt>
                  <dd className="font-medium text-ink-900">
                    {article.author.name}
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">Published</dt>
                  <dd className="text-mute">
                    Published{" "}
                    <time dateTime={article.publishedAt}>
                      {formatInsightDate(article.publishedAt)}
                    </time>
                  </dd>
                </div>
                {article.updatedAt && article.updatedAt !== article.publishedAt ? (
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
                  <dd className="font-mono text-[12px] uppercase tracking-[0.12em] text-tide-deep">
                    {article.readingTimeMinutes} min read
                  </dd>
                </div>
              </dl>

              <ShareBar title={article.title} url={canonicalUrl} />
            </div>
          </header>

          {/* Cover Artwork (supports L3 dimensional framing as well as L1/L2) */}
          {article.coverImage ? (
            <figure className="mt-10 md:mt-12">
              <div
                className={
                  isDimensionalCover
                    ? "overflow-hidden rounded-2xl border border-ink-900/20 bg-ink-900 shadow-[0_24px_60px_-32px_rgba(2,19,54,0.55)]"
                    : "overflow-hidden rounded-2xl border border-paper-line bg-ashvi-white"
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- article cover artwork */}
                <img
                  src={article.coverImage.src}
                  alt={article.coverImage.alt}
                  width={article.coverImage.width ?? 1600}
                  height={article.coverImage.height ?? 900}
                  fetchPriority="high"
                  className="block aspect-[16/9] w-full object-cover"
                />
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

          {/* Reading Body + Sticky TOC Rail */}
          <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16">
            <div className="min-w-0 max-w-[44rem]">
              {/* Mobile / Tablet Collapsible TOC */}
              <TableOfContents items={tocItems} variant="mobile" />

              {/* Optional Key Findings Callout Summary */}
              {article.keyFindings.length > 0 ? (
                <aside
                  aria-label="Key findings"
                  className="mb-10 rounded-xl border border-paper-line border-l-[3px] border-l-tide bg-ashvi-white px-6 py-6 sm:px-7"
                >
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
                    Key Findings
                  </p>
                  <ul className="mt-3.5 list-disc space-y-2.5 pl-5 text-[15.5px] leading-[1.65] text-ink/82 marker:text-tide">
                    {article.keyFindings.map((finding, idx) => (
                      <li key={idx}>{finding}</li>
                    ))}
                  </ul>
                </aside>
              ) : null}

              {/* Markdown Editorial Body + Structured L2 Components */}
              <ArticleProse
                markdown={article.content}
                blocks={article.blocks}
                references={article.references}
              />

              {/* Tags */}
              {article.tags.length > 0 ? (
                <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-paper-line pt-7">
                  <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.15em] text-mute">
                    Topics
                  </span>
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-paper-line bg-ashvi-white px-3 py-1 font-mono text-[11px] text-ink/75"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Methodology, Disclosure, Evidence Guide & Numbered Sources */}
              <MethodologySourcesSection
                disclosure={article.disclosure}
                methodology={article.methodology}
                usedEvidenceCategories={article.usedEvidenceCategories}
                references={article.references}
              />

              {/* Transparent Revision Changelog */}
              <ArticleChangelog entries={article.changelog} />

              {/* Author Profile */}
              <AuthorProfileCard author={article.author} />
            </div>

            {/* Desktop Sticky TOC */}
            <TableOfContents items={tocItems} variant="desktop" />
          </div>
        </div>
      </article>

      {/* Related Insights (published only) */}
      <RelatedArticles articles={related} />
    </div>
  );
}
