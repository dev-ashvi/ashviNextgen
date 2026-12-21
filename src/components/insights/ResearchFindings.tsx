import type {
  InsightReference,
  ResearchFindingsBlock,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type ResearchFindingsProps = {
  block: ResearchFindingsBlock;
  references: Record<string, InsightReference>;
};

export function ResearchFindings({ block, references }: ResearchFindingsProps) {
  return (
    <section
      aria-label={block.title}
      className="my-10 border-y border-paper-line py-8"
    >
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
        Research Findings
      </p>
      <h3 className="mt-1.5 font-serif text-[1.45rem] font-medium leading-[1.22] tracking-[-0.018em] text-ink-900">
        {block.title}
      </h3>
      {block.subtitle ? (
        <p className="mt-2 text-[14.5px] leading-[1.6] text-ink/72">
          {block.subtitle}
        </p>
      ) : null}

      <ol className="mt-6 space-y-6">
        {block.items.map((item, idx) => (
          <li
            key={item.id}
            className="grid gap-2.5 sm:grid-cols-[44px_minmax(0,1fr)] sm:gap-4"
          >
            <span className="font-mono text-[12px] font-medium tracking-[0.12em] text-tide-deep sm:pt-1">
              {item.code ?? String(idx + 1).padStart(2, "0")}
            </span>
            <div className="space-y-1.5">
              <h4 className="font-serif text-[1.15rem] font-medium leading-[1.3] text-ink-900">
                {item.headline}
              </h4>
              <p className="text-[15px] leading-[1.68] text-ink/80">
                {item.summary}
              </p>
              {item.implication ? (
                <p className="text-[14px] leading-[1.6] text-mute">
                  <span className="font-medium text-ink/75">Implication: </span>
                  {item.implication}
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
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
