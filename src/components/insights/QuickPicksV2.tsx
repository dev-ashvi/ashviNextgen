import type { EvidenceStandard } from "@/lib/insights/evidence";
import type {
  InsightReference,
  PickV2Item,
  ProductV2,
} from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type QuickPicksV2Props = {
  picks: PickV2Item[];
  products: ProductV2[];
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
  /** When true (practical guide mode), uses plain strength words and omits source-code pills. */
  quietEvidence?: boolean;
};

const STRENGTH_WORDS: Record<string, string> = {
  limited: "Early evidence",
  insufficient: "Not yet independently tested",
  moderate: "Moderate evidence",
  strong: "Strong evidence",
};

function formatStrength(strength: string): string {
  const key = strength.trim().toLowerCase();
  return STRENGTH_WORDS[key] ?? capitalize(strength);
}

function formatTryFirst(ids: string[], products: ProductV2[]): string {
  const byId = new Map(products.map((p) => [p.id, p.name]));
  return ids
    .map((id) => {
      const productName = byId.get(id);
      if (productName) return productName;
      return capitalize(id);
    })
    .join(" · ");
}

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/**
 * K4 — Quick-pick cards / responsive table populated directly from
 * `comparison.json → picks`.
 *
 * Displays strength in plain words ("Early evidence", "Not yet independently
 * tested") plus basis — never stars, scores, or quantitative meters.
 */
export function QuickPicksV2({
  picks,
  products,
  references,
  evidenceStandard,
  quietEvidence = false,
}: QuickPicksV2Props) {
  if (!picks.length) return null;

  return (
    <div className="my-7">
      {/* Mobile & Tablet cards (< 1200px) */}
      <div className="grid gap-3.5 md:grid-cols-2 xl:hidden">
        {picks.map((pick, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-between rounded-xl border border-paper-line bg-ashvi-white p-5"
          >
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mute">
                If you want help with…
              </p>
              <p className="mt-1.5 text-[15.5px] font-medium leading-[1.45] text-ink-900">
                {pick.job}
              </p>
              <p className="mt-3 font-serif text-[1.2rem] font-medium leading-[1.25] text-signal">
                {formatTryFirst(pick.try_first, products)}
              </p>
            </div>

            <div className="mt-4 border-t border-paper-line pt-3">
              <p className="text-[13.5px] leading-[1.58] text-ink/80">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-900">
                  {formatStrength(pick.evidence_strength)}
                </span>
                <span aria-hidden="true" className="mx-1.5 text-mute">
                  ·
                </span>
                {pick.basis}
              </p>
              {!quietEvidence && pick.sources.length > 0 ? (
                <div className="mt-2">
                  <EvidenceAnnotation
                    variant="meta"
                    sourceIds={pick.sources}
                    references={references}
                    evidenceStandard={evidenceStandard}
                  />
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* Wide desktop table (≥ 1200px) */}
      <div className="hidden overflow-x-auto rounded-xl border border-paper-line bg-ashvi-white xl:block">
        <table className="w-full border-collapse text-left text-[14px] leading-[1.55]">
          <thead>
            <tr className="border-b border-paper-line bg-paper">
              <th
                scope="col"
                className="w-[29%] px-4 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
              >
                If you want help with…
              </th>
              <th
                scope="col"
                className="w-[22%] px-4 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
              >
                Try first
              </th>
              <th
                scope="col"
                className="px-4 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
              >
                Why &amp; how sure we are
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {picks.map((pick, idx) => (
              <tr key={idx} className="align-top hover:bg-paper/50">
                <th
                  scope="row"
                  className="px-4 py-3.5 font-medium text-ink-900"
                >
                  {pick.job}
                </th>
                <td className="px-4 py-3.5 font-serif text-[1.05rem] font-medium text-signal">
                  {formatTryFirst(pick.try_first, products)}
                </td>
                <td className="px-4 py-3.5 text-ink/82">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.07em] text-ink-900">
                    {formatStrength(pick.evidence_strength)}
                  </span>
                  <span aria-hidden="true" className="mx-1.5 text-mute">
                    ·
                  </span>
                  <span>{pick.basis}</span>
                  {!quietEvidence && pick.sources.length > 0 ? (
                    <span className="ml-1 inline-block">
                      <EvidenceAnnotation
                        variant="inline"
                        sourceIds={pick.sources}
                        references={references}
                        evidenceStandard={evidenceStandard}
                      />
                    </span>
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
