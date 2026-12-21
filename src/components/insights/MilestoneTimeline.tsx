import type {
  InsightReference,
  MilestoneTimelineBlock,
  MilestoneType,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

const MILESTONE_TYPE_META: Record<
  MilestoneType,
  { label: string; marker: string }
> = {
  release: { label: "Release", marker: "bg-ink-900" },
  research: { label: "Research", marker: "bg-signal" },
  adoption: { label: "Adoption", marker: "bg-tide" },
  standard: { label: "Standard", marker: "bg-ink-900/60" },
  inflection: { label: "Inflection", marker: "bg-tide ring-4 ring-tide/20" },
  policy: { label: "Policy", marker: "bg-mute" },
  precedent: { label: "Precedent", marker: "bg-mute" },
  beta: { label: "Beta", marker: "bg-ink-900/55" },
  preview: { label: "Preview", marker: "bg-ink-900/65" },
  launch: { label: "Launch", marker: "bg-signal" },
  expansion: { label: "Expansion", marker: "bg-tide" },
  ga: { label: "General availability", marker: "bg-ink-900" },
  restriction: { label: "Restriction", marker: "bg-amber-700" },
};

type MilestoneTimelineProps = {
  block: MilestoneTimelineBlock;
  references: Record<string, InsightReference>;
};

export function MilestoneTimeline({
  block,
  references,
}: MilestoneTimelineProps) {
  return (
    <figure className="my-10 rounded-xl border border-paper-line bg-ashvi-white p-6 sm:p-7">
      <figcaption className="border-b border-paper-line pb-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
          Timeline
        </p>
        <h3 className="mt-1.5 font-serif text-[1.4rem] font-medium leading-[1.24] tracking-[-0.018em] text-ink-900">
          {block.title}
        </h3>
        {block.subtitle ? (
          <p className="mt-1.5 text-[14.5px] leading-[1.6] text-ink/72">
            {block.subtitle}
          </p>
        ) : null}
      </figcaption>

      <ol className="mt-6 space-y-6 border-l border-paper-line pl-6">
        {block.milestones.map((item, idx) => {
          const meta = MILESTONE_TYPE_META[item.type] ?? MILESTONE_TYPE_META.release;
          return (
            <li key={`${item.date}-${idx}`} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full ${meta.marker}`}
              />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <time className="font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-ink-900">
                  {item.date}
                </time>
                <span className="rounded border border-paper-line bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.13em] text-mute">
                  {meta.label}
                </span>
              </div>
              <h4 className="mt-1.5 font-serif text-[1.12rem] font-medium leading-[1.3] text-ink-900">
                {item.title}
              </h4>
              <p className="mt-1.5 text-[14.5px] leading-[1.65] text-ink/78">
                {item.summary}
              </p>
              {item.evidence?.length || item.sources?.length ? (
                <div className="mt-2">
                  <EvidenceAnnotation
                    variant="meta"
                    evidenceIds={item.evidence}
                    sourceIds={item.sources}
                    references={references}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {block.caption ? (
        <p className="mt-5 border-t border-paper-line pt-3.5 text-[13px] leading-relaxed text-mute">
          {block.caption}
        </p>
      ) : null}
    </figure>
  );
}
