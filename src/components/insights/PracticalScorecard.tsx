import type {
  InsightReference,
  PracticalScorecardBlock,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type PracticalScorecardProps = {
  block: PracticalScorecardBlock;
  references: Record<string, InsightReference>;
};

export function PracticalScorecard({
  block,
  references,
}: PracticalScorecardProps) {
  return (
    <section
      aria-label={block.title}
      className="my-10 rounded-xl border border-paper-line bg-ashvi-white p-6 sm:p-7"
    >
      <div className="border-b border-paper-line pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
            Practical Scorecard
          </p>
          {block.scaleNote ? (
            <span className="font-mono text-[11px] text-mute">
              {block.scaleNote}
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
      </div>

      <div className="divide-y divide-paper-line">
        {block.criteria.map((item) => (
          <div key={item.id} className="py-5 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-serif text-[1.12rem] font-medium text-ink-900">
                {item.criterion}
              </h4>
              {item.weight ? (
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-mute">
                  Weight: {item.weight}
                </span>
              ) : null}
            </div>

            <p className="mt-1.5 text-[14.5px] leading-[1.65] text-ink/80">
              {item.guidance}
            </p>

            <dl className="mt-3.5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-paper-line bg-paper/75 px-4 py-3">
                <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-tide-deep">
                  Strong signal
                </dt>
                <dd className="mt-1 text-[13.5px] leading-[1.55] text-ink/82">
                  {item.strongSignal}
                </dd>
              </div>
              {item.warningSignal ? (
                <div className="rounded-lg border border-paper-line bg-paper/75 px-4 py-3">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mute">
                    Warning signal
                  </dt>
                  <dd className="mt-1 text-[13.5px] leading-[1.55] text-ink/82">
                    {item.warningSignal}
                  </dd>
                </div>
              ) : null}
            </dl>

            {item.evidence?.length || item.sources?.length ? (
              <div className="mt-3">
                <EvidenceAnnotation
                  variant="meta"
                  evidenceIds={item.evidence}
                  sourceIds={item.sources}
                  references={references}
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {block.caption ? (
        <p className="mt-5 border-t border-paper-line pt-3.5 text-[13px] leading-relaxed text-mute">
          {block.caption}
        </p>
      ) : null}
    </section>
  );
}
