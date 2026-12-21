import type {
  HorizontalEvidenceChartBlock,
  InsightReference,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type HorizontalEvidenceChartProps = {
  block: HorizontalEvidenceChartBlock;
  references: Record<string, InsightReference>;
};

/**
 * L2 evidence-driven horizontal bar chart with optional uncertainty ranges,
 * tabular numerals, and inline source/evidence attributions.
 */
export function HorizontalEvidenceChart({
  block,
  references,
}: HorizontalEvidenceChartProps) {
  const max = block.scaleMax > 0 ? block.scaleMax : 100;

  return (
    <figure className="my-10 rounded-xl border border-paper-line bg-ashvi-white p-6 sm:p-7">
      <figcaption className="border-b border-paper-line pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
            Evidence Chart
          </p>
          {block.unit ? (
            <span className="font-mono text-[11px] text-mute">
              Unit: {block.unit}
            </span>
          ) : null}
        </div>
        <h3 className="mt-1.5 font-serif text-[1.4rem] font-medium leading-[1.24] tracking-[-0.018em] text-ink-900">
          {block.title}
        </h3>
        {block.subtitle ? (
          <p className="mt-1.5 text-[14.5px] leading-[1.6] text-ink/72">
            {block.subtitle}
          </p>
        ) : null}
      </figcaption>

      <div className="mt-6 space-y-5">
        {block.items.map((item, idx) => {
          const pct = Math.max(0, Math.min(100, (item.value / max) * 100));
          const rangeMinPct =
            typeof item.rangeMin === "number"
              ? Math.max(0, Math.min(100, (item.rangeMin / max) * 100))
              : null;
          const rangeMaxPct =
            typeof item.rangeMax === "number"
              ? Math.max(0, Math.min(100, (item.rangeMax / max) * 100))
              : null;

          return (
            <div key={`${item.label}-${idx}`} className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="min-w-0">
                  <span className="text-[14.5px] font-medium text-ink-900">
                    {item.label}
                  </span>
                  {item.sublabel ? (
                    <span className="ml-2 text-[13px] text-mute">
                      {item.sublabel}
                    </span>
                  ) : null}
                </div>
                <span className="font-mono text-[13.5px] font-medium tabular-nums text-ink-900">
                  {item.displayValue}
                </span>
              </div>

              <div
                role="img"
                aria-label={`${item.label}: ${item.displayValue}`}
                className="relative h-2.5 w-full overflow-hidden rounded-full bg-paper"
              >
                <div
                  className={`h-full rounded-full ${
                    item.highlight ? "bg-tide" : "bg-ink-900"
                  }`}
                  style={{ width: `${pct}%` }}
                />
                {rangeMinPct !== null && rangeMaxPct !== null ? (
                  <div
                    aria-hidden="true"
                    className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-signal"
                    style={{
                      left: `${rangeMinPct}%`,
                      width: `${Math.max(1, rangeMaxPct - rangeMinPct)}%`,
                    }}
                  />
                ) : null}
              </div>

              {item.evidence?.length || item.sources?.length ? (
                <div>
                  <EvidenceAnnotation
                    variant="meta"
                    evidenceIds={item.evidence}
                    sourceIds={item.sources}
                    references={references}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {block.caption ? (
        <p className="mt-5 border-t border-paper-line pt-3.5 text-[13px] leading-relaxed text-mute">
          {block.caption}
        </p>
      ) : null}
    </figure>
  );
}
