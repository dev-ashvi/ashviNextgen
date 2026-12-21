import {
  buildEvidenceDefinitions,
  EVIDENCE_CATEGORY_ORDER,
  type EvidenceStandard,
} from "@/lib/insights/evidence";

type EvidenceKeyBoxProps = {
  standard?: EvidenceStandard;
};

/**
 * K3 — Evidence key box reading active categories & explanations directly
 * from `evidence-standard.json`. Never renders inactive/reserved categories.
 * Collapsible on mobile, open on desktop.
 */
export function EvidenceKeyBox({ standard }: EvidenceKeyBoxProps) {
  const defs = buildEvidenceDefinitions(standard);
  const activeCategories = EVIDENCE_CATEGORY_ORDER.map((id) => defs[id]).filter(
    (d) => d && d.active,
  );

  return (
    <aside
      aria-label="How to read evidence labels in this guide"
      className="my-9 rounded-xl border border-paper-line bg-ashvi-white"
    >
      {/* Mobile collapsible view */}
      <details className="md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink-900">
            How to read this guide
          </span>
          <span className="font-mono text-[11px] text-signal">
            {activeCategories.length} evidence labels ↓
          </span>
        </summary>
        <div className="border-t border-paper-line px-5 py-4">
          <p className="text-[13.5px] leading-[1.6] text-ink/80">
            Every factual statement carries an evidence label and source code.{" "}
            <strong className="font-semibold text-ink-900">
              AshviTech did not run these tests.
            </strong>
          </p>
          <dl className="mt-4 divide-y divide-paper-line">
            {activeCategories.map((cat) => (
              <div key={cat.id} className="py-2.5">
                <dt className="font-mono text-[11.5px] font-semibold text-ink-900">
                  {cat.label}
                </dt>
                <dd className="mt-1 text-[13px] leading-[1.55] text-ink/75">
                  {cat.description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      {/* Desktop always-open view */}
      <div className="hidden p-6 md:block">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-paper-line pb-3.5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
            How to read this guide
          </p>
          <p className="text-[13px] font-medium text-ink-900">
            AshviTech did not run these tests.{" "}
            <a
              href="#sources"
              className="text-signal underline decoration-signal/35 underline-offset-4 hover:text-ink-900"
            >
              View source register →
            </a>
          </p>
        </div>

        <dl className="mt-4 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
          {activeCategories.map((cat) => (
            <div key={cat.id}>
              <dt className="inline-flex items-center gap-2 font-mono text-[11.5px] font-semibold text-ink-900">
                <span
                  aria-hidden="true"
                  className={
                    cat.id === "our-analysis"
                      ? "h-2 w-2 rounded-full bg-signal"
                      : cat.id === "sources-disagree"
                        ? "h-2 w-2 rounded-full bg-amber-700"
                        : "h-2 w-2 rounded-full bg-ink-900/35"
                  }
                />
                {cat.label}
              </dt>
              <dd className="mt-1 text-[13px] leading-[1.55] text-ink/75">
                {cat.description}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
