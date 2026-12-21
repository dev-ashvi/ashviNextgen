import Link from "next/link";
import {
  INSIGHT_CATEGORIES,
  type InsightSummary,
} from "@/lib/insights/types";
import { formatInsightDate } from "@/lib/insights/utils";

type RelatedArticlesProps = {
  articles: InsightSummary[];
};

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  return (
    <section
      aria-labelledby="related-insights-heading"
      className="border-t border-paper-line bg-ashvi-white py-16 md:py-20"
    >
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-mute">
              Continue Reading
            </p>
            <h2
              id="related-insights-heading"
              className="mt-2 font-serif text-[clamp(1.6rem,1.2rem+1vw,2.1rem)] font-medium tracking-[-0.02em] text-ink-900"
            >
              Related Insights
            </h2>
          </div>

          <Link
            href="/insights"
            className="text-[14.5px] font-medium text-ink-900 underline decoration-tide underline-offset-[6px] transition-colors hover:text-signal"
          >
            View all insights →
          </Link>
        </div>

        {articles.length > 0 ? (
          <div className="mt-10 grid gap-8 border-t border-paper-line pt-8 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((item) => (
              <article key={item.slug} className="flex flex-col">
                <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-signal">
                  {INSIGHT_CATEGORIES[item.category].shortLabel}
                </p>
                <h3 className="mt-2.5 font-serif text-[1.3rem] font-medium leading-[1.25] tracking-[-0.015em] text-ink-900">
                  <Link
                    href={`/insights/${item.slug}`}
                    className="transition-colors hover:text-signal"
                  >
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-2.5 flex-1 text-[14.5px] leading-[1.65] text-ink/72">
                  {item.excerpt}
                </p>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.13em] text-mute">
                  {item.publishedAt ? (
                    <>
                      <time dateTime={item.publishedAt}>
                        {formatInsightDate(item.publishedAt)}
                      </time>{" "}
                      ·{" "}
                    </>
                  ) : null}
                  {item.readingTimeMinutes} min read
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 border-t border-paper-line pt-8 md:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-signal">
                Research &amp; Inquiry
              </p>
              <h3 className="mt-2 font-serif text-[1.3rem] font-medium text-ink-900">
                <Link href="/research" className="hover:text-signal">
                  Explore AshviTech Research
                </Link>
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.65] text-ink/72">
                See the long-term questions shaping our technical inquiry across
                intelligent systems, human-AI collaboration, and applied reliability.
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-signal">
                Venture &amp; Transformation
              </p>
              <h3 className="mt-2 font-serif text-[1.3rem] font-medium text-ink-900">
                <Link href="/transform" className="hover:text-signal">
                  How we transform existing businesses
                </Link>
              </h3>
              <p className="mt-2 text-[14.5px] leading-[1.65] text-ink/72">
                Learn how AshviTech applies research-backed engineering to
                redesign core operational workflows.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
