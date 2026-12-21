import type { ComparisonTableData } from "@/lib/insights/types";

type ComparisonTableProps = {
  table: ComparisonTableData;
};

/**
 * Responsive editorial comparison table.
 * Scrolls horizontally on narrow viewports with crisp hairline rules and
 * tabular numerals for effortless scanning.
 */
export function ComparisonTable({ table }: ComparisonTableProps) {
  return (
    <figure className="my-10">
      {table.title ? (
        <figcaption className="mb-3 flex items-baseline justify-between gap-4">
          <span className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-ink/70">
            {table.title}
          </span>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-mute sm:hidden">
            Scroll →
          </span>
        </figcaption>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-paper-line bg-ashvi-white shadow-[0_12px_32px_-28px_rgba(2,19,54,0.35)]">
        <table className="w-full min-w-[540px] border-collapse text-left text-[14.5px] leading-[1.55] tabular-nums">
          <thead>
            <tr className="border-b border-paper-line bg-paper/90">
              {table.columns.map((col, idx) => (
                <th
                  key={`${col}-${idx}`}
                  scope="col"
                  className={`px-4 py-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink-900 sm:px-5 ${
                    table.highlightColumn === idx
                      ? "bg-tide/[0.08] text-ink-900"
                      : ""
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line/80">
            {table.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="transition-colors hover:bg-paper/60"
              >
                {row.map((cell, cIdx) => {
                  const isRowHead = cIdx === 0;
                  const highlighted = table.highlightColumn === cIdx;
                  if (isRowHead) {
                    return (
                      <th
                        key={cIdx}
                        scope="row"
                        className="px-4 py-3.5 align-top font-medium text-ink-900 sm:px-5"
                      >
                        {cell}
                      </th>
                    );
                  }
                  return (
                    <td
                      key={cIdx}
                      className={`px-4 py-3.5 align-top text-ink/80 sm:px-5 ${
                        highlighted ? "bg-tide/[0.04] text-ink-900" : ""
                      }`}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {table.caption ? (
        <p className="mt-2.5 text-[13px] leading-relaxed text-mute">
          {table.caption}
        </p>
      ) : null}
    </figure>
  );
}
