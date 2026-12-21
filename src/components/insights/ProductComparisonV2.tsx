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

type ProductComparisonV2Props = {
  products: ProductV2[];
  unresolvedMarker?: string;
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
  quietEvidence?: boolean;
};

const ROWS: { key: keyof ProductV2; label: string }[] = [
  { key: "where", label: "Where it lives" },
  { key: "initiative", label: "How it takes initiative" },
  { key: "approval_claim", label: "What it says about asking first" },
  { key: "price_us", label: "Price (US)" },
  { key: "india_available", label: "In India?" },
];

function fieldPairs(field: ProductFieldV2): InlineEvidencePair[] {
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

function ProductFieldCell({
  field,
  unresolvedMarker,
  references,
  evidenceStandard,
  quietEvidence = false,
}: {
  field: ProductFieldV2;
  unresolvedMarker: string;
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
  quietEvidence?: boolean;
}) {
  const isUnconfirmed =
    field.status === "unconfirmed" || field.value === unresolvedMarker;
  const pairs = quietEvidence ? [] : fieldPairs(field);

  return (
    <div className="space-y-1.5">
      {isUnconfirmed ? (
        <span className="inline-block rounded border border-dashed border-ink-900/40 bg-paper px-2 py-0.5 font-mono text-[11.5px] font-medium text-ink-900">
          {field.value}
        </span>
      ) : (
        <span className="block text-[13.5px] leading-[1.5] text-ink/86">
          {field.value}
        </span>
      )}

      {field.note ? (
        <span className="block text-[12px] leading-[1.45] text-mute">
          {field.note}
        </span>
      ) : null}

      <div className="flex flex-wrap items-center gap-1">
        {pairs.length > 0 ? (
          <EvidenceAnnotation
            variant="meta"
            pairs={pairs}
            references={references}
            evidenceStandard={evidenceStandard}
          />
        ) : null}
        {field.reverify && field.checked ? (
          <span className="font-mono text-[10px] text-mute">
            Checked {field.checked}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * K5 — Data-driven product comparison component reading `comparison.json → products`.
 * - Mobile (< 768px): clean single-column product cards.
 * - Desktop (≥ 768px): uses the reusable wide-content container (`.insights-wide`)
 *   so all six products fit side-by-side cleanly on wide desktop without shrinking
 *   typography, while preserving a sticky first column and horizontal scroll on
 *   narrower tablets/laptops.
 */
export function ProductComparisonV2({
  products,
  unresolvedMarker = "Not confirmed",
  references,
  evidenceStandard,
  quietEvidence = false,
}: ProductComparisonV2Props) {
  if (!products.length) return null;

  return (
    <div className="insights-wide my-7">
      {/* Mobile product jump index + cards (< 768px) */}
      <div className="md:hidden">
        <nav
          aria-label="Jump to an agent in this comparison"
          className="insights-no-print mb-4 rounded-xl border border-paper-line bg-ashvi-white p-3.5"
        >
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-mute">
            Jump to agent
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {products.map((product) => (
              <li key={product.id}>
                <a
                  href={`#compare-product-${product.id}`}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-paper-line bg-paper px-3 py-1 text-[13px] font-medium text-ink-900 transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                >
                  {product.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* html sets scroll-padding-top: var(--site-header-scroll-margin) (108px) so anchors land 24px below the 84px sticky header without doubling */}
        <div className="space-y-4">
          {products.map((product) => (
            <article
              key={product.id}
              id={`compare-product-${product.id}`}
              className="rounded-xl border border-paper-line bg-ashvi-white p-5"
            >
            <header className="flex items-baseline justify-between gap-2 border-b border-paper-line pb-3">
              <h3 className="font-serif text-[1.35rem] font-medium text-ink-900">
                {product.name}
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                {product.maker}
              </span>
            </header>

            <dl className="divide-y divide-paper-line">
              {ROWS.map((row) => {
                const field = product[row.key] as ProductFieldV2;
                return (
                  <div key={row.key} className="py-3 last:pb-0">
                    <dt className="mb-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute">
                      {row.label}
                    </dt>
                    <dd>
                      <ProductFieldCell
                        field={field}
                        unresolvedMarker={unresolvedMarker}
                        references={references}
                        evidenceStandard={evidenceStandard}
                        quietEvidence={quietEvidence}
                      />
                    </dd>
                  </div>
                );
              })}
              <div className="pt-3">
                <dt className="mb-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute">
                  Independently tested?
                </dt>
                <dd className="text-[13.5px] font-medium text-ink-900">
                  {product.independent_tests === "several"
                    ? "Yes — several tests"
                    : "None found"}
                </dd>
              </div>
            </dl>
          </article>
        ))}
        </div>
      </div>

      {/* Desktop wide comparison table (≥ 768px) */}
      <div className="hidden md:block">
        <p className="mb-2 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.13em] text-mute xl:hidden">
          <span>Six proactive agents · sticky first column</span>
          <span>Scroll table horizontally to view all 6 →</span>
        </p>
        <div className="overflow-x-auto rounded-xl border border-paper-line bg-ashvi-white shadow-[0_12px_32px_-28px_rgba(2,19,54,0.3)]">
          <table className="w-full min-w-[920px] border-collapse text-left tabular-nums">
            <thead>
              <tr className="border-b border-paper-line bg-paper">
                <th
                  scope="col"
                  className="sticky left-0 z-10 w-[132px] border-r border-paper-line bg-paper px-3 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.13em] text-mute"
                >
                  Attribute
                </th>
                {products.map((product) => (
                  <th
                    key={product.id}
                    scope="col"
                    className="min-w-[132px] px-3 py-3 align-top"
                  >
                    <span className="block font-serif text-[1.05rem] font-medium leading-tight text-ink-900">
                      {product.name}
                    </span>
                    <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.11em] text-mute">
                      {product.maker}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-line">
              {ROWS.map((row) => (
                <tr key={row.key} className="align-top hover:bg-paper/45">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-r border-paper-line bg-ashvi-white px-3 py-3 font-mono text-[10.5px] font-medium uppercase leading-snug tracking-[0.1em] text-ink-900"
                  >
                    {row.label}
                  </th>
                  {products.map((product) => (
                    <td key={product.id} className="px-3 py-3">
                      <ProductFieldCell
                        field={product[row.key] as ProductFieldV2}
                        unresolvedMarker={unresolvedMarker}
                        references={references}
                        evidenceStandard={evidenceStandard}
                        quietEvidence={quietEvidence}
                      />
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="align-top hover:bg-paper/45">
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-r border-paper-line bg-ashvi-white px-3 py-3 font-mono text-[10.5px] font-medium uppercase leading-snug tracking-[0.1em] text-ink-900"
                >
                  Independently tested?
                </th>
                {products.map((product) => (
                  <td
                    key={product.id}
                    className="px-3 py-3 text-[13.5px] font-medium text-ink-900"
                  >
                    {product.independent_tests === "several"
                      ? "Yes — several tests"
                      : "None found"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
