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

type IndiaStatusStripV2Props = {
  products: ProductV2[];
  unresolvedMarker?: string;
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
  quietEvidence?: boolean;
};

function statusBadge(field: ProductFieldV2, unresolvedMarker: string): {
  label: string;
  className: string;
} {
  const v = field.value.toLowerCase();
  if (field.status === "unconfirmed" || field.value === unresolvedMarker) {
    return {
      label: "Not confirmed",
      className:
        "border-dashed border-ink-900/45 bg-paper text-ink-900",
    };
  }
  if (v.startsWith("yes")) {
    return {
      label: "Available",
      className: "border-signal/40 bg-signal/[0.06] text-signal",
    };
  }
  if (v.startsWith("no")) {
    return {
      label: "Not available",
      className: "border-paper-line bg-paper text-mute",
    };
  }
  return {
    label: "Limited",
    className: "border-amber-700/40 bg-amber-50/90 text-amber-950",
  };
}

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
 * K10 — India status strip (6 tiles: Available / Not available / Not confirmed / Limited)
 * populated from `comparison.json → products.india_*` with `checked` dates on
 * `reverify: true` fields.
 */
export function IndiaStatusStripV2({
  products,
  unresolvedMarker = "Not confirmed",
  references,
  evidenceStandard,
  quietEvidence = false,
}: IndiaStatusStripV2Props) {
  if (!products.length) return null;

  return (
    <div className="my-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const badge = statusBadge(product.india_available, unresolvedMarker);
        const priceUnconfirmed =
          product.india_price.status === "unconfirmed" ||
          product.india_price.value === unresolvedMarker;
        const checkedDate =
          product.india_price.reverify && product.india_price.checked
            ? product.india_price.checked
            : product.india_available.reverify && product.india_available.checked
              ? product.india_available.checked
              : null;

        return (
          <article
            key={product.id}
            className="flex flex-col justify-between rounded-xl border border-paper-line bg-ashvi-white p-4 sm:p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-[1.15rem] font-medium text-ink-900">
                  {product.name}
                </h3>
                <span
                  className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.09em] ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>

              <p className="mt-2.5 text-[13.5px] leading-[1.5] text-ink/82">
                {product.india_available.value}
              </p>

              <div className="mt-3 border-t border-paper-line pt-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-mute">
                  India pricing
                </p>
                {priceUnconfirmed ? (
                  <p className="mt-1">
                    <span className="inline-block rounded border border-dashed border-ink-900/40 bg-paper px-2 py-0.5 font-mono text-[11px] font-medium text-ink-900">
                      {product.india_price.value}
                    </span>
                    {product.india_price.note ? (
                      <span className="mt-1 block text-[12.5px] text-mute">
                        {product.india_price.note}
                      </span>
                    ) : null}
                  </p>
                ) : (
                  <p className="mt-1 text-[13.5px] leading-[1.5] text-ink/85">
                    {product.india_price.value}
                  </p>
                )}
              </div>
            </div>

            {!quietEvidence || checkedDate ? (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-paper-line pt-2.5">
                {!quietEvidence ? (
                  <EvidenceAnnotation
                    variant="meta"
                    pairs={pairsFor(product.india_price)}
                    references={references}
                    evidenceStandard={evidenceStandard}
                  />
                ) : (
                  <span />
                )}
                {checkedDate ? (
                  <span className="font-mono text-[10px] text-mute">
                    Checked {checkedDate}
                  </span>
                ) : null}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
