import type {
  InsightReference,
  QuickRecommendationsBlock,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type QuickRecommendationsProps = {
  block: QuickRecommendationsBlock;
  references: Record<string, InsightReference>;
};

/**
 * Reusable decision-oriented recommendations block with supporting evidence.
 */
export function QuickRecommendations({
  block,
  references,
}: QuickRecommendationsProps) {
  return (
    <section
      aria-label={block.title}
      className="my-10 rounded-xl border border-paper-line bg-ashvi-white p-6 sm:p-7"
    >
      <div className="border-b border-paper-line pb-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
          Quick Recommendations
        </p>
        <h3 className="mt-1.5 font-serif text-[1.45rem] font-medium leading-[1.22] tracking-[-0.018em] text-ink-900">
          {block.title}
        </h3>
        {block.subtitle ? (
          <p className="mt-2 text-[14.5px] leading-[1.6] text-ink/72">
            {block.subtitle}
          </p>
        ) : null}
      </div>

      <dl className="divide-y divide-paper-line">
        {block.items.map((item) => (
          <div
            key={item.id}
            className="grid gap-3 py-5 first:pt-5 last:pb-0 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-6"
          >
            <dt className="pt-0.5">
              <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
                {item.label}
              </span>
              <span className="mt-1 block font-serif text-[1.15rem] font-medium text-ink-900">
                {item.recommendation}
              </span>
            </dt>
            <dd className="space-y-2 text-[14.5px] leading-[1.65] text-ink/82">
              <p>
                <span className="font-medium text-ink-900">Best for: </span>
                {item.bestFor}
              </p>
              <p>{item.rationale}</p>
              {item.caveat ? (
                <p className="text-[13.5px] text-mute">
                  <span className="font-medium text-ink/75">Caveat: </span>
                  {item.caveat}
                </p>
              ) : null}
              {item.evidence?.length || item.sources?.length ? (
                <div className="pt-1">
                  <EvidenceAnnotation
                    variant="meta"
                    evidenceIds={item.evidence}
                    sourceIds={item.sources}
                    references={references}
                  />
                </div>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
