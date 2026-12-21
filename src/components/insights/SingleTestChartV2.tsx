import {
  formatSourceIdsCompact,
  normalizeEvidenceCategory,
  type EvidenceStandard,
  type InlineEvidencePair,
} from "@/lib/insights/evidence";
import type {
  InsightReference,
  TestFindingV2,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type SingleTestChartV2Props = {
  finding?: TestFindingV2;
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
};

/**
 * K8 — Data-driven single-test horizontal bar chart populated strictly from
 * `comparison.json → test_findings[*].chart`.
 *
 * - Zero hardcoded article-specific research wording or regex parsing of notes.
 * - Full-width bars with labels above bars on mobile.
 * - Source line and evidence category rendered directly beneath the title.
 */
export function SingleTestChartV2({
  finding,
  references,
  evidenceStandard,
}: SingleTestChartV2Props) {
  const chart = finding?.chart;
  if (!finding || !chart || !chart.values?.length) return null;

  const category = normalizeEvidenceCategory(finding.label);
  const pairs: InlineEvidencePair[] = category
    ? [
        {
          category,
          sourceIds: finding.sources,
          displaySources: formatSourceIdsCompact(finding.sources),
        },
      ]
    : [];

  const primarySource = finding.sources[0]
    ? references[finding.sources[0]]
    : undefined;

  return (
    <figure
      id={`chart-${chart.id}`}
      className="my-9 rounded-xl border border-paper-line bg-ashvi-white p-5 sm:p-7"
    >
      <figcaption className="border-b border-paper-line pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
            Single-Test Chart
          </p>
          {pairs.length > 0 ? (
            <EvidenceAnnotation
              variant="meta"
              pairs={pairs}
              references={references}
              evidenceStandard={evidenceStandard}
            />
          ) : null}
        </div>

        <h3 className="mt-2 font-serif text-[1.35rem] font-medium leading-[1.24] tracking-[-0.018em] text-ink-900">
          {chart.title}
        </h3>

        {primarySource ? (
          <p className="mt-1.5 text-[13.5px] leading-[1.55] text-mute">
            Source: {primarySource.title}
            {typeof chart.caught_by_all === "number" && chart.denominator
              ? ` · ${chart.caught_by_all} of ${chart.denominator} items reported by all ${chart.values.length} agents.`
              : "."}
          </p>
        ) : null}
      </figcaption>

      <div className="mt-6 space-y-5">
        {chart.values.map((item) => {
          const pct =
            chart.unit === "share"
              ? Math.round(item.value * 100)
              : Math.round(item.value);
          return (
            <div key={item.agent} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-[14.5px] font-medium text-ink-900">
                    {item.agent}
                  </span>
                  {!item.in_guide ? (
                    <span className="rounded border border-paper-line bg-paper px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-mute">
                      Outside this guide
                    </span>
                  ) : null}
                </div>
                <span className="font-mono text-[14px] font-semibold tabular-nums text-ink-900">
                  {pct}%
                </span>
              </div>

              <div
                role="img"
                aria-label={`${item.agent}: ${pct}% of ${chart.denominator} items`}
                className="h-3 w-full overflow-hidden rounded-full bg-paper"
              >
                <div
                  className={
                    item.in_guide
                      ? "h-full rounded-full bg-signal"
                      : "h-full rounded-full bg-ink-900/35"
                  }
                  style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {chart.caption ? (
        <p className="mt-5 border-t border-paper-line pt-3.5 text-[12.5px] leading-relaxed text-mute">
          {chart.caption}
        </p>
      ) : null}
    </figure>
  );
}
