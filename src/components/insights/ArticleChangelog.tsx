import type { ChangelogEntry } from "@/lib/insights/types";
import { formatInsightDate } from "@/lib/insights/utils";

const TYPE_LABELS: Record<ChangelogEntry["type"], string> = {
  published: "Published",
  update: "Update",
  correction: "Correction",
  "data-refresh": "Data refresh",
  draft: "Draft",
};

type ArticleChangelogProps = {
  entries: ChangelogEntry[];
};

export function ArticleChangelog({ entries }: ArticleChangelogProps) {
  if (!entries.length) return null;

  return (
    <section
      id="changelog"
      aria-labelledby="changelog-heading"
      className="scroll-anchor mt-12 border-t border-paper-line pt-9"
    >
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-mute">
        Revision History
      </p>
      <h2
        id="changelog-heading"
        className="mt-2 font-serif text-[1.35rem] font-medium tracking-[-0.018em] text-ink-900"
      >
        Article Changelog
      </h2>

      <ol className="mt-5 divide-y divide-paper-line border-y border-paper-line">
        {entries.map((entry, idx) => (
          <li
            key={`${entry.date}-${idx}`}
            className="grid gap-2 py-3.5 text-[14px] sm:grid-cols-[155px_minmax(0,1fr)] sm:gap-5"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-mute sm:flex-col sm:items-start sm:gap-1">
              <time dateTime={entry.date} className="text-ink-900">
                {formatInsightDate(entry.date)}
              </time>
              <span>
                {TYPE_LABELS[entry.type]}
                {entry.version ? ` · v${entry.version}` : ""}
              </span>
            </div>
            <p className="leading-[1.6] text-ink/80">{entry.summary}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
