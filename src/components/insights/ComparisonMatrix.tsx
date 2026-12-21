import type {
  ComparisonMatrixBlock,
  InsightReference,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type ComparisonMatrixProps = {
  block: ComparisonMatrixBlock;
  references: Record<string, InsightReference>;
};

/**
 * Generic, data-driven comparison matrix (L2 structural visualisation).
 * Works for tools, architectures, models, or operating models without
 * hardcoding any specific subjects.
 */
export function ComparisonMatrix({ block, references }: ComparisonMatrixProps) {
  return (
    <figure className="my-10">
      <figcaption className="mb-3.5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
            Comparison Matrix
          </p>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mute sm:hidden">
            Scroll →
          </span>
        </div>
        <h3 className="mt-1 font-serif text-[1.45rem] font-medium leading-[1.22] tracking-[-0.018em] text-ink-900">
          {block.title}
        </h3>
        {block.subtitle ? (
          <p className="mt-1.5 text-[14.5px] leading-[1.6] text-ink/72">
            {block.subtitle}
          </p>
        ) : null}
      </figcaption>

      <div className="overflow-x-auto rounded-xl border border-paper-line bg-ashvi-white shadow-[0_12px_32px_-28px_rgba(2,19,54,0.35)]">
        <table className="w-full min-w-[600px] border-collapse text-left text-[14px] leading-[1.55] tabular-nums">
          <thead>
            <tr className="border-b border-paper-line bg-paper/90">
              <th
                scope="col"
                className="w-[180px] px-4 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-mute sm:px-5"
              >
                Dimension
              </th>
              {block.subjects.map((subj) => (
                <th
                  key={subj.id}
                  scope="col"
                  className={`px-4 py-3.5 align-top sm:px-5 ${
                    subj.highlight ? "bg-tide/[0.07]" : ""
                  }`}
                >
                  <span className="block font-serif text-[1rem] font-medium text-ink-900">
                    {subj.name}
                  </span>
                  {subj.category ? (
                    <span className="mt-0.5 block font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">
                      {subj.category}
                    </span>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line/80">
            {block.dimensions.map((dim) => (
              <tr key={dim.key} className="transition-colors hover:bg-paper/50">
                <th
                  scope="row"
                  className="px-4 py-3.5 align-top font-medium text-ink-900 sm:px-5"
                >
                  <span className="block">{dim.label}</span>
                  {dim.description ? (
                    <span className="mt-0.5 block text-[12px] font-normal text-mute">
                      {dim.description}
                    </span>
                  ) : null}
                </th>
                {block.subjects.map((subj) => {
                  const rawCell = block.cells[subj.id]?.[dim.key];
                  const cell =
                    typeof rawCell === "string"
                      ? { value: rawCell }
                      : rawCell ?? { value: "—" };

                  return (
                    <td
                      key={subj.id}
                      className={`px-4 py-3.5 align-top text-ink/82 sm:px-5 ${
                        subj.highlight ? "bg-tide/[0.03]" : ""
                      }`}
                    >
                      <span className="block">{cell.value}</span>
                      {cell.note ? (
                        <span className="mt-1 block text-[12.5px] text-mute">
                          {cell.note}
                        </span>
                      ) : null}
                      {cell.evidence?.length || cell.sources?.length ? (
                        <span className="mt-1.5 block">
                          <EvidenceAnnotation
                            variant="meta"
                            evidenceIds={cell.evidence}
                            sourceIds={cell.sources}
                            references={references}
                          />
                        </span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {block.caption ? (
        <p className="mt-2.5 text-[13px] leading-relaxed text-mute">
          {block.caption}
        </p>
      ) : null}
    </figure>
  );
}
