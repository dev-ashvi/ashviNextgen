import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleProse } from "@/components/insights/ArticleProse";
import { AuthorProfileCard } from "@/components/insights/AuthorProfileCard";
import { ReferencesSection } from "@/components/insights/ReferencesSection";
import { RelatedArticles } from "@/components/insights/RelatedArticles";
import { ShareBar } from "@/components/insights/ShareBar";
import { TableOfContents } from "@/components/insights/TableOfContents";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getAllInsightSlugs,
  getInsightBySlug,
  getRelatedInsights,
} from "@/lib/insights/loader";
import { INSIGHT_CATEGORIES } from "@/lib/insights/types";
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

export function generateStaticParams() {
  return getAllInsightSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) return {};

  const categoryLabel = INSIGHT_CATEGORIES[article.category].label;

  return buildArticleMetadata({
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
}

export default async function InsightArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) notFound();

  const categoryMeta = INSIGHT_CATEGORIES[article.category];
  const canonicalUrl = absoluteUrl(`/insights/${article.slug}`);
  const related = getRelatedInsights(article, 3);
  const wordCount = countWords(article.content);

  const tocWithRefs =
    article.references.length > 0
      ? [
          ...article.toc,
          { id: "references", text: "References", level: 2 as const },
        ]
      : article.toc;

  return (
    <div className="bg-paper text-ink">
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
          </nav>

          {/* Clearly labelled placeholder notice when awaiting approved editorial package */}
          {article.status === "placeholder" ? (
            <div
              role="note"
              className="mt-6 rounded-xl border border-tide/45 bg-tide/[0.08] px-5 py-4 text-[14px] leading-relaxed text-ink-900"
            >
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-tide-deep">
                Placeholder Content — Preview Only
              </span>
              <p className="mt-1 text-ink/80">
                This article route is pre-configured with clearly labelled
                placeholder copy, tables, and diagrams to verify layout and
                typography. Approved research content and assets will replace
                these placeholders before production release.
              </p>
            </div>
          ) : null}

          {/* Article Header */}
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

          {/* Cover Artwork */}
          {article.coverImage ? (
            <figure className="mt-10 md:mt-12">
              <div className="overflow-hidden rounded-2xl border border-paper-line bg-ink-900">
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
              {article.coverImage.caption ? (
                <figcaption className="mt-3 max-w-[46rem] text-[13.5px] leading-relaxed text-mute">
                  {article.coverImage.caption}
                </figcaption>
              ) : null}
            </figure>
          ) : null}

          {/* Reading Body + Sticky TOC Rail */}
          <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16">
            <div className="min-w-0 max-w-[44rem]">
              {/* Mobile / Tablet Collapsible TOC */}
              <TableOfContents items={tocWithRefs} variant="mobile" />

              {/* Optional Key Findings Callout Summary */}
              {article.keyFindings.length > 0 ? (
                <aside
                  aria-label="Key findings"
                  className="mb-10 rounded-xl border border-paper-line border-l-[3px] border-l-tide bg-ashvi-white px-6 py-6 sm:px-7"
                >
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
                    Key Findings
                  </p>
                  <ul className="mt-3.5 space-y-2.5 pl-5 text-[15.5px] leading-[1.65] text-ink/82 list-disc marker:text-tide">
                    {article.keyFindings.map((finding, idx) => (
                      <li key={idx}>{finding}</li>
                    ))}
                  </ul>
                </aside>
              ) : null}

              {/* Markdown Editorial Body */}
              <ArticleProse
                markdown={article.content}
                tables={article.tables}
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

              {/* Evidence & Source References */}
              <ReferencesSection references={article.references} />

              {/* Author Profile */}
              <AuthorProfileCard author={article.author} />
            </div>

            {/* Desktop Sticky TOC */}
            <TableOfContents items={tocWithRefs} variant="desktop" />
          </div>
        </div>
      </article>

      {/* Related Insights */}
      <RelatedArticles articles={related} />
    </div>
  );
}
