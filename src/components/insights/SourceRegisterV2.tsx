import { sanitizeHref } from "@/lib/insights/sanitize";
import type { InsightReference } from "@/lib/insights/types";

type SourceRegisterV2Props = {
  references: InsightReference[];
};

const GROUP_ORDER: { key: string; title: string; subtitle: string }[] = [
  {
    key: "company",
    title: "Company pages",
    subtitle: "Primary sources and company claims",
  },
  {
    key: "test",
    title: "Hands-on reports",
    subtitle: "Independent evaluations, individual accounts, and excluded context",
  },
  {
    key: "report",
    title: "News coverage and reviews",
    subtitle: "Secondary reporting and reviews",
  },
  {
    key: "context",
    title: "Context (reviewed, not cited)",
    subtitle: "Background material reviewed during audit",
  },
];

function formatAttr(value?: string): string {
  if (!value) return "—";
  return value.replace(/_/g, " ");
}

/**
 * K13 — Complete source register from `comparison.json → sources`.
 * Renders sponsorship, conflict of interest, methodology quality, and checked
 * date strictly as plain text (never scores). Collapsible groups on mobile.
 */
export function SourceRegisterV2({ references }: SourceRegisterV2Props) {
  if (!references.length) return null;

  const groups = GROUP_ORDER.map((g) => ({
    ...g,
    items: references.filter((r) => (r.kind ?? "report") === g.key),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="my-8 space-y-4">
      {groups.map((group, gIdx) => (
        <details
          key={group.key}
          open={gIdx < 2}
          className="rounded-xl border border-paper-line bg-ashvi-white"
        >
          <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-2 px-5 py-4">
            <div>
              <span className="font-serif text-[1.15rem] font-medium text-ink-900">
                {group.title}
              </span>
              <span className="ml-2.5 text-[13px] text-mute">
                {group.subtitle}
              </span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
              {group.items.length} sources
            </span>
          </summary>

          <ol className="divide-y divide-paper-line border-t border-paper-line px-5">
            {group.items.map((ref) => {
              const safeUrls = (ref.urls?.length ? ref.urls : ref.url ? [ref.url] : [])
                .map((u) => sanitizeHref(u))
                .filter((u): u is string => Boolean(u));

              return (
                <li
                  key={ref.id}
                  id={`source-${ref.id}`}
                  className="scroll-anchor grid gap-2.5 py-4 sm:grid-cols-[54px_minmax(0,1fr)] sm:gap-4"
                >
                  <span className="font-mono text-[12px] font-semibold text-signal sm:pt-0.5">
                    {ref.id}
                  </span>

                  <div className="space-y-1.5 text-[14px] leading-[1.55]">
                    <p className="font-medium text-ink-900">
                      {safeUrls[0] ? (
                        <a
                          href={safeUrls[0]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-paper-line underline-offset-4 transition-colors hover:text-signal hover:decoration-signal"
                        >
                          {ref.title}
                        </a>
                      ) : (
                        ref.title
                      )}
                      {safeUrls.slice(1).map((extraUrl, i) => (
                        <a
                          key={i}
                          href={extraUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 font-mono text-[11.5px] font-normal text-signal underline underline-offset-4 hover:text-ink-900"
                        >
                          [write-up ↗]
                        </a>
                      ))}
                    </p>

                    <dl className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-mute">
                      {ref.checked ? (
                        <div>
                          <dt className="inline">Checked: </dt>
                          <dd className="inline text-ink/80">{ref.checked}</dd>
                        </div>
                      ) : null}
                      {ref.sponsorship ? (
                        <div>
                          <dt className="inline">Sponsorship: </dt>
                          <dd className="inline text-ink/80">
                            {formatAttr(ref.sponsorship)}
                          </dd>
                        </div>
                      ) : null}
                      {ref.conflictOfInterest ? (
                        <div>
                          <dt className="inline">Conflict: </dt>
                          <dd className="inline text-ink/80">
                            {formatAttr(ref.conflictOfInterest)}
                          </dd>
                        </div>
                      ) : null}
                      {ref.methodologyQuality ? (
                        <div>
                          <dt className="inline">Method: </dt>
                          <dd className="inline text-ink/80">
                            {formatAttr(ref.methodologyQuality)}
                          </dd>
                        </div>
                      ) : null}
                    </dl>

                    {ref.note ? (
                      <p className="text-[13px] leading-[1.55] text-ink/75">
                        {ref.note}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </details>
      ))}
    </div>
  );
}
