import {
  normalizeEvidenceCategory,
  type EvidenceStandard,
} from "@/lib/insights/evidence";
import type {
  InsightReference,
  TimelineV2Item,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

const TYPE_STYLES: Record<
  string,
  { label: string; dot: string; pill: string }
> = {
  precedent: {
    label: "Precedent",
    dot: "bg-mute",
    pill: "border-paper-line bg-paper text-mute",
  },
  beta: {
    label: "Beta",
    dot: "bg-ink-900/55",
    pill: "border-paper-line bg-paper text-ink/80",
  },
  preview: {
    label: "Preview",
    dot: "bg-ink-900/65",
    pill: "border-paper-line bg-paper text-ink/80",
  },
  launch: {
    label: "Launch",
    dot: "bg-signal",
    pill: "border-signal/35 bg-signal/[0.06] text-signal",
  },
  ga: {
    label: "General availability",
    dot: "bg-ink-900",
    pill: "border-ink-900/25 bg-ink-900/[0.05] text-ink-900",
  },
  expansion: {
    label: "Expansion",
    dot: "bg-tide",
    pill: "border-ink-900/20 bg-ashvi-white text-ink-900",
  },
  restriction: {
    label: "Restriction",
    dot: "bg-amber-700",
    pill: "border-amber-700/40 bg-amber-50 text-amber-950",
  },
};

type EditorialTimelineV2Props = {
  items: TimelineV2Item[];
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
};

/**
 * K9 — Milestone timeline from `comparison.json → timeline`.
 * Supports beta, preview, launch, expansion, general availability, precedent,
 * and restriction milestone types cleanly across mobile and desktop.
 */
export function EditorialTimelineV2({
  items,
  references,
  evidenceStandard,
}: EditorialTimelineV2Props) {
  if (!items.length) return null;

  return (
    <figure className="my-8 rounded-xl border border-paper-line bg-ashvi-white p-5 sm:p-7">
      <figcaption className="border-b border-paper-line pb-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
          Timeline · Sep 2025 – Dec 2026
        </p>
        <p className="mt-1 text-[14px] leading-[1.58] text-ink/75">
          Different kinds of milestone — betas, previews, launches, expansions,
          and platform restrictions — not one race.
        </p>
      </figcaption>

      <ol className="mt-6 space-y-5 border-l border-paper-line pl-5 sm:pl-6">
        {items.map((item, idx) => {
          const meta = TYPE_STYLES[item.type] ?? TYPE_STYLES.launch;
          const cat = normalizeEvidenceCategory(item.label);
          return (
            <li key={`${item.date}-${idx}`} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[25px] sm:-left-[29px] top-1.5 h-2.5 w-2.5 rounded-full ${meta.dot}`}
              />
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <time className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-ink-900">
                  {item.date}
                </time>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${meta.pill}`}
                >
                  {meta.label}
                </span>
              </div>
              <p className="mt-1 text-[15px] leading-[1.55] text-ink/88">
                {item.event}
                {cat ? (
                  <EvidenceAnnotation
                    variant="inline"
                    pairs={[
                      {
                        category: cat,
                        sourceIds: item.sources,
                        displaySources: item.sources.join(", "),
                      },
                    ]}
                    references={references}
                    evidenceStandard={evidenceStandard}
                  />
                ) : null}
              </p>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
