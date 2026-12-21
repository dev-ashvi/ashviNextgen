import {
  EVIDENCE_CATEGORIES,
  EVIDENCE_CATEGORY_ORDER,
  type CoreEvidenceCategory,
} from "@/lib/insights/evidence";
import { sanitizeHref } from "@/lib/insights/sanitize";
import type {
  ArticleDisclosure,
  ArticleMethodology,
  EvidenceStrengthLevel,
  InsightReference,
} from "@/lib/insights/types";

const STRENGTH_LABELS: Record<EvidenceStrengthLevel, string> = {
  high: "High — corroborated across primary & independent evidence",
  strong: "Strong — multiple independent evaluations agree",
  moderate: "Moderate — grounded in primary documentation & field reports",
  limited: "Limited — narrow or single-test evidence base",
  insufficient: "Insufficient — no independent evaluation found",
  emerging: "Emerging — rapidly evolving systems with partial independent testing",
  preliminary: "Preliminary — directional synthesis awaiting deeper verification",
};

type MethodologySourcesSectionProps = {
  disclosure?: ArticleDisclosure;
  methodology?: ArticleMethodology;
  usedEvidenceCategories: CoreEvidenceCategory[];
  references: InsightReference[];
};

/**
 * Separates article-level epistemic metadata (sponsorship/disclosure,
 * methodology limitations, evidence strength) from inline evidence categories
 * and the numbered bibliographic source registry.
 */
export function MethodologySourcesSection({
  disclosure,
  methodology,
  usedEvidenceCategories,
  references,
}: MethodologySourcesSectionProps) {
  const legendCategories =
    usedEvidenceCategories.length > 0
      ? EVIDENCE_CATEGORY_ORDER.filter((id) =>
          usedEvidenceCategories.includes(id),
        )
      : EVIDENCE_CATEGORY_ORDER.slice(0, 7);

  return (
    <div className="mt-14 space-y-12 border-t border-paper-line pt-10">
      {/* Methodology, Limitations, Strength & Sponsorship */}
      {methodology || disclosure ? (
        <section
          id="methodology"
          aria-labelledby="methodology-heading"
          className="scroll-anchor"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-mute">
            Research Standards
          </p>
          <h2
            id="methodology-heading"
            className="mt-2 font-serif text-[1.5rem] font-medium tracking-[-0.02em] text-ink-900"
          >
            Methodology, Limitations &amp; Disclosure
          </h2>

          <div className="mt-6 grid gap-5">
            {methodology ? (
              <div className="rounded-xl border border-paper-line bg-ashvi-white p-5 sm:p-6">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-tide-deep">
                  Methodology
                </p>
                <p className="mt-2 text-[14.5px] leading-[1.68] text-ink/82">
                  {methodology.summary}
                </p>

                {methodology.evidenceStrength ? (
                  <div className="mt-4 border-t border-paper-line pt-4">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-mute">
                      Overall Evidence Strength
                    </p>
                    <p className="mt-1 text-[14px] font-medium text-ink-900">
                      {STRENGTH_LABELS[methodology.evidenceStrength]}
                    </p>
                    {methodology.evidenceStrengthNote ? (
                      <p className="mt-1 text-[13.5px] leading-[1.6] text-ink/75">
                        {methodology.evidenceStrengthNote}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {methodology.limitations.length > 0 ? (
                  <div className="mt-4 border-t border-paper-line pt-4">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-mute">
                      Methodology Limitations
                    </p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-[1.6] text-ink/78 marker:text-tide">
                      {methodology.limitations.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

            {disclosure ? (
              <div className="rounded-xl border border-paper-line bg-paper/75 p-5 sm:p-6">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.15em] text-mute">
                  Sponsorship &amp; Disclosure
                </p>
                <p className="mt-2 text-[14px] leading-[1.65] text-ink/82">
                  {disclosure.sponsorship}
                </p>
                {disclosure.conflictsOfInterest ? (
                  <p className="mt-2 text-[13.5px] leading-[1.6] text-mute">
                    <span className="font-medium text-ink/75">
                      Conflicts of interest:{" "}
                    </span>
                    {disclosure.conflictsOfInterest}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Evidence Taxonomy Legend */}
          <details className="mt-5 rounded-xl border border-paper-line bg-ashvi-white">
            <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-ink-900">
              <span>Evidence classification guide</span>
              <span className="text-mute">
                {legendCategories.length} categories
              </span>
            </summary>
            <dl className="divide-y divide-paper-line border-t border-paper-line px-5 py-2">
              {legendCategories.map((id) => {
                const def = EVIDENCE_CATEGORIES[id];
                return (
                  <div
                    key={id}
                    className="grid gap-1 py-3 sm:grid-cols-[175px_minmax(0,1fr)] sm:gap-4"
                  >
                    <dt className="font-mono text-[11.5px] font-medium text-ink-900">
                      {def.label}
                    </dt>
                    <dd className="text-[13.5px] leading-[1.55] text-ink/75">
                      {def.description}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </details>
        </section>
      ) : null}

      {/* Bibliographic Sources */}
      {references.length > 0 ? (
        <section
          id="references"
          aria-labelledby="references-heading"
          className="scroll-anchor"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-mute">
            Sources
          </p>
          <h2
            id="references-heading"
            className="mt-2 font-serif text-[1.5rem] font-medium tracking-[-0.02em] text-ink-900"
          >
            References
          </h2>

          <ol className="mt-6 space-y-4">
            {references.map((ref) => {
              const safeUrl = sanitizeHref(ref.url);
              const evDef = ref.evidenceType
                ? EVIDENCE_CATEGORIES[ref.evidenceType]
                : null;
              return (
                <li
                  key={ref.id}
                  id={`ref-${ref.id}`}
                  className="scroll-anchor grid grid-cols-[2.75rem_minmax(0,1fr)] gap-3 text-[14.5px] leading-[1.6] text-ink/78"
                >
                  <span className="pt-0.5 font-mono text-[12px] font-medium text-tide-deep">
                    [{ref.id}]
                  </span>
                  <div>
                    <p className="text-ink-900">
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-ink-900 underline decoration-paper-line underline-offset-4 transition-colors hover:text-signal hover:decoration-tide"
                        >
                          {ref.title}
                        </a>
                      ) : (
                        <span className="font-medium">{ref.title}</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[13.5px] text-mute">
                      {ref.source}
                      {ref.year ? ` (${ref.year})` : ""}
                      {evDef ? ` · ${evDef.label}` : ""}
                      {ref.accessedAt ? ` · Accessed ${ref.accessedAt}` : ""}
                    </p>
                    {ref.note ? (
                      <p className="mt-1 text-[13px] leading-[1.55] text-ink/70">
                        {ref.note}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
