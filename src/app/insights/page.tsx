import type { Metadata } from "next";
import Link from "next/link";
import { InsightsIndexClient } from "@/components/insights/InsightsIndexClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllInsights } from "@/lib/insights/loader";
import {
  INSIGHT_CATEGORIES,
  INSIGHT_CATEGORY_ORDER,
} from "@/lib/insights/types";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildPageMetadata,
  SITE_NAME,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Insights",
  description:
    "Research publications, technical guides, founder perspectives, and business transformation analysis from AshviTech.",
  path: "/insights",
  ogTitle: "Insights | AshviTech",
});

export default function InsightsPage() {
  const articles = getAllInsights();

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SITE_NAME} Insights`,
    description:
      "Editorial publications, technical research, practical guides, and founder perspectives from AshviTech.",
    url: absoluteUrl("/insights"),
    hasPart: articles.map((article) => ({
      "@type": "Article",
      headline: article.title,
      url: absoluteUrl(`/insights/${article.slug}`),
      datePublished: article.publishedAt,
    })),
  };

  return (
    <div className="bg-paper text-ink">
      <JsonLd
        data={[
          collectionJsonLd,
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Insights", path: "/insights" },
          ]),
        ]}
      />

      {/* Editorial Header */}
      <section className="pt-[calc(84px+3.5rem)] pb-12 md:pt-[calc(84px+5rem)] md:pb-16">
        <div className="shell">
          <p className="inline-flex items-center gap-3 font-mono text-[11.5px] uppercase tracking-[0.18em] text-tide-deep">
            <span className="h-px w-6 bg-tide" aria-hidden="true" />
            AshviTech Editorial &amp; Research
          </p>

          <h1 className="mt-6 max-w-[18ch] font-serif text-[clamp(2.5rem,1.4rem+3.8vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.03em] text-ink-900 [font-variation-settings:'opsz'_72]">
            Insights
          </h1>

          <p className="mt-6 max-w-[40rem] text-[clamp(1.05rem,0.98rem+0.35vw,1.22rem)] leading-[1.68] text-ink/75">
            Long-form research, engineering guides, and operating perspectives on
            building AI-native businesses and deploying intelligent systems that
            hold up in production.
          </p>
        </div>
      </section>

      {/* Filterable Publications Index */}
      <section
        aria-label="Publications"
        className="pb-20 md:pb-28"
      >
        <div className="shell">
          <InsightsIndexClient articles={articles} />
        </div>
      </section>

      {/* Editorial Scope Band */}
      <section
        aria-labelledby="editorial-scope-heading"
        className="border-t border-paper-line bg-ashvi-white py-16 md:py-20"
      >
        <div className="shell">
          <div className="max-w-[36rem]">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-mute">
              Publishing Streams
            </p>
            <h2
              id="editorial-scope-heading"
              className="mt-2 font-serif text-[clamp(1.5rem,1.15rem+1vw,2rem)] font-medium tracking-[-0.02em] text-ink-900"
            >
              Five lenses on intelligent systems
            </h2>
          </div>

          <dl className="mt-10 grid gap-x-10 gap-y-8 border-t border-paper-line pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {INSIGHT_CATEGORY_ORDER.map((key) => {
              const meta = INSIGHT_CATEGORIES[key];
              return (
                <div key={key}>
                  <dt className="font-serif text-[1.15rem] font-medium text-ink-900">
                    {meta.label}
                  </dt>
                  <dd className="mt-2 text-[14.5px] leading-[1.65] text-ink/70">
                    {meta.description}
                  </dd>
                </div>
              );
            })}
            <div className="flex flex-col justify-between rounded-xl border border-paper-line bg-paper p-5">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-tide-deep">
                  Collaborate
                </dt>
                <dd className="mt-2 text-[14.5px] leading-[1.6] text-ink/75">
                  Exploring a technical problem or domain-specific AI venture?
                </dd>
              </div>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink-900 underline decoration-tide underline-offset-4 hover:text-signal"
              >
                Start a conversation →
              </Link>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
