import {
  formatSourceIdsCompact,
  normalizeEvidenceCategory,
  type EvidenceStandard,
  type InlineEvidencePair,
} from "@/lib/insights/evidence";
import type {
  InsightReference,
  ProductFieldV2,
  ProductV2,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type ClaimVsObservedV2Props = {
  products: ProductV2[];
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
  quietEvidence?: boolean;
};

function pairsFor(field: ProductFieldV2): InlineEvidencePair[] {
  if (field.evidence?.length) {
    return field.evidence
      .map((ev) => {
        const cat = normalizeEvidenceCategory(ev.label);
        if (!cat) return null;
        return {
          category: cat,
          sourceIds: ev.sources,
          displaySources: formatSourceIdsCompact(ev.sources),
        };
      })
      .filter((x): x is InlineEvidencePair => Boolean(x));
  }
  const cat = normalizeEvidenceCategory(field.label);
  if (!cat) return [];
  return [
    {
      category: cat,
      sourceIds: field.sources,
      displaySources: formatSourceIdsCompact(field.sources),
    },
  ];
}

/**
 * K7 — Claim vs Observed table from `comparison.json → products.approval_*`.
 * Two stacked blocks per agent on mobile; clean side-by-side table on desktop.
 */
export function ClaimVsObservedV2({
  products,
  references,
  evidenceStandard,
  quietEvidence = false,
}: ClaimVsObservedV2Props) {
  if (!products.length) return null;

  return (
    <div className="my-8">
      {/* Mobile: stacked blocks per product */}
      <div className="space-y-3.5 md:hidden">
        {products.map((product) => (
          <article
            key={product.id}
            className="rounded-xl border border-paper-line bg-ashvi-white p-5"
          >
            <h3 className="font-serif text-[1.2rem] font-medium text-ink-900">
              {product.name}
            </h3>
            <dl className="mt-3.5 space-y-3.5">
              <div className="rounded-lg border border-paper-line bg-paper/70 p-3.5">
                <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute">
                  What the company says
                </dt>
                <dd className="mt-1.5 text-[14px] leading-[1.55] text-ink/86">
                  {product.approval_claim.value}
                  {!quietEvidence ? (
                    <div className="mt-2">
                      <EvidenceAnnotation
                        variant="meta"
                        pairs={pairsFor(product.approval_claim)}
                        references={references}
                        evidenceStandard={evidenceStandard}
                      />
                    </div>
                  ) : null}
                </dd>
              </div>
              <div className="rounded-lg border border-paper-line bg-ashvi-white p-3.5">
                <dt className="font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-signal">
                  What testers saw
                </dt>
                <dd className="mt-1.5 text-[14px] leading-[1.55] text-ink/86">
                  {product.approval_observed.value}
                  {!quietEvidence ? (
                    <div className="mt-2">
                      <EvidenceAnnotation
                        variant="meta"
                        pairs={pairsFor(product.approval_observed)}
                        references={references}
                        evidenceStandard={evidenceStandard}
                      />
                    </div>
                  ) : null}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      {/* Desktop side-by-side table */}
      <div className="hidden overflow-x-auto rounded-xl border border-paper-line bg-ashvi-white md:block">
        <table className="w-full border-collapse text-left text-[14px] leading-[1.55]">
          <thead>
            <tr className="border-b border-paper-line bg-paper">
              <th
                scope="col"
                className="w-[18%] px-4 py-3.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
              >
                Agent
              </th>
              <th
                scope="col"
                className="w-[41%] px-4 py-3.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
              >
                What the company says
              </th>
              <th
                scope="col"
                className="w-[41%] px-4 py-3.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-signal"
              >
                What testers saw
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {products.map((product) => (
              <tr key={product.id} className="align-top hover:bg-paper/45">
                <th
                  scope="row"
                  className="px-4 py-4 font-serif text-[1.05rem] font-medium text-ink-900"
                >
                  {product.name}
                </th>
                <td className="px-4 py-4 text-ink/84">
                  <p>{product.approval_claim.value}</p>
                  {!quietEvidence ? (
                    <div className="mt-2">
                      <EvidenceAnnotation
                        variant="meta"
                        pairs={pairsFor(product.approval_claim)}
                        references={references}
                        evidenceStandard={evidenceStandard}
                      />
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-4 text-ink/84">
                  <p>{product.approval_observed.value}</p>
                  {!quietEvidence ? (
                    <div className="mt-2">
                      <EvidenceAnnotation
                        variant="meta"
                        pairs={pairsFor(product.approval_observed)}
                        references={references}
                        evidenceStandard={evidenceStandard}
                      />
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
