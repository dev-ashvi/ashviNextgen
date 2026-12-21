"use client";

import { Printer } from "lucide-react";

export type ObservationalMeasure = {
  measure: string;
  whatToCount: string;
  whatItTellsYou: string;
};

type ObservationalScorecardProps = {
  measures: ObservationalMeasure[];
};

/**
 * K12 — Seven-measure observational scorecard.
 * Deliberately carries NO weights, NO composite score, and NO rating scale.
 * Printable via clean A4 `@media print` stylesheet.
 */
export function ObservationalScorecard({
  measures,
}: ObservationalScorecardProps) {
  if (!measures.length) return null;

  return (
    <section
      aria-label="One-week observational trial scorecard"
      className="insights-scorecard my-9 rounded-xl border border-paper-line bg-ashvi-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-paper-line pb-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
            Five-Day Observational Scorecard · No Weights or Composite Scores
          </p>
          <h3 className="mt-1.5 font-serif text-[1.35rem] font-medium leading-[1.24] text-ink-900">
            Seven measures for your one-week trial
          </h3>
          <p className="mt-1 text-[13.5px] leading-[1.55] text-mute">
            Score only opportunities the agent had access to see. Record plain
            counts and honest minutes — do not average them into a score.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="insights-no-print inline-flex h-9 items-center gap-1.5 rounded-full border border-paper-line bg-paper px-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-ink-900 transition-colors hover:border-signal hover:text-signal"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print scorecard (A4)
        </button>
      </div>

      {/* Print-friendly header fields (visible in print & subtle on screen) */}
      <div className="mt-4 grid gap-3 rounded-lg border border-paper-line bg-paper/65 p-3.5 font-mono text-[11.5px] text-ink/80 sm:grid-cols-3">
        <div>
          <span className="text-mute">Agent tested:</span> _________________
        </div>
        <div>
          <span className="text-mute">One job:</span> ______________________
        </div>
        <div>
          <span className="text-mute">Week starting:</span> _________________
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-[14px] leading-[1.55]">
          <thead>
            <tr className="border-b border-paper-line bg-paper">
              <th
                scope="col"
                className="w-[26%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                Measure
              </th>
              <th
                scope="col"
                className="w-[38%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                What to count
              </th>
              <th
                scope="col"
                className="w-[24%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                What it tells you
              </th>
              <th
                scope="col"
                className="w-[14%] whitespace-nowrap px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-signal"
              >
                Your log
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {measures.map((row, idx) => (
              <tr key={idx} className="align-top">
                <th
                  scope="row"
                  className="px-3.5 py-3 font-medium text-ink-900"
                >
                  {row.measure}
                </th>
                <td className="px-3.5 py-3 text-ink/82">{row.whatToCount}</td>
                <td className="px-3.5 py-3 text-ink/78">{row.whatItTellsYou}</td>
                <td
                  aria-label="Blank box for manual count"
                  className="px-3.5 py-3 align-middle"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-6 w-14 rounded border border-ink-900/25 bg-paper/50"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
