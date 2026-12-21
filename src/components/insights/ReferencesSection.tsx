import type { InsightReference } from "@/lib/insights/types";

type ReferencesSectionProps = {
  references: InsightReference[];
};

export function ReferencesSection({ references }: ReferencesSectionProps) {
  if (!references.length) return null;

  return (
    <section
      id="references"
      aria-labelledby="references-heading"
      className="scroll-anchor mt-14 border-t border-paper-line pt-10"
    >
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-mute">
        Evidence &amp; Sources
      </p>
      <h2
        id="references-heading"
        className="mt-2 font-serif text-[1.5rem] font-medium tracking-[-0.02em] text-ink-900"
      >
        References
      </h2>

      <ol className="mt-6 space-y-4">
        {references.map((ref) => (
          <li
            key={ref.id}
            id={`ref-${ref.id}`}
            className="scroll-anchor grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 text-[14.5px] leading-[1.6] text-ink/78"
          >
            <span className="font-mono text-[12px] font-medium text-tide-deep pt-0.5">
              [{ref.id}]
            </span>
            <div>
              <p className="text-ink-900">
                {ref.url ? (
                  <a
                    href={ref.url}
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
                {ref.note ? ` — ${ref.note}` : ""}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
