"use client";

import { useState } from "react";
import { Printer } from "lucide-react";

export type ObservationalMeasure = {
  measure: string;
  whatToCount: string;
  whatItTellsYou: string;
};

type ObservationalScorecardProps = {
  measures: ObservationalMeasure[];
};

function measureUnit(measure: string, index: number): {
  short: string;
  full: string;
  placeholder: string;
} {
  // First five measures are plain counts; final two time measures are minutes.
  const isMinutes = /\btime\b/i.test(measure) || index >= 5;
  if (isMinutes) {
    return { short: "min", full: "minutes", placeholder: "0" };
  }
  return { short: "count", full: "count", placeholder: "0" };
}

/**
 * K12 — Seven-measure observational scorecard.
 *
 * - Deliberately carries NO weights, NO composite score, and NO rating scale.
 * - Explicit units: count for the first five measures, minutes for the final two.
 * - Entries live strictly in temporary client memory (never saved or sent);
 *   disclosed clearly above the fields. Prints cleanly on A4 blank or completed.
 */
export function ObservationalScorecard({
  measures,
}: ObservationalScorecardProps) {
  const [agentTested, setAgentTested] = useState("");
  const [oneJob, setOneJob] = useState("");
  const [weekStarting, setWeekStarting] = useState("");
  const [logs, setLogs] = useState<Record<number, string>>({});

  if (!measures.length) return null;

  const updateLog = (idx: number, value: string) => {
    setLogs((prev) => ({ ...prev, [idx]: value }));
  };

  return (
    <section
      aria-label="One-week observational trial scorecard"
      className="insights-scorecard insights-wide my-9 rounded-xl border border-paper-line bg-ashvi-white p-5 sm:p-7"
    >
      <div className="flex flex-col items-start gap-4 border-b border-paper-line pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 sm:flex-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
            Seven-Day Trial Scorecard · No Weights or Composite Scores
          </p>
          <h3 className="mt-1.5 font-serif text-[1.35rem] font-medium leading-[1.24] text-ink-900">
            {measures.length === 6
              ? "Six measures for your first week"
              : "Seven measures for your one-week trial"}
          </h3>
          <p className="mt-1 text-[13.5px] leading-[1.55] text-mute">
            Score only opportunities the agent had access to see. Record plain
            counts (measures 1–5) and{" "}
            {measures.length === 6
              ? "net minutes (measure 6)"
              : "minutes (measures 6–7)"}{" "}
            — never average them into a composite score.
          </p>
          <p
            role="note"
            className="insights-no-print mt-2 font-mono text-[11px] leading-relaxed text-ink/75"
          >
            Temporary entries only — nothing typed here is saved or sent
            anywhere. Refreshing clears the form; print to A4 (blank or filled)
            to keep a copy.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="insights-no-print inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-paper-line bg-paper px-4 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-ink-900 transition-colors hover:border-signal hover:text-signal"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print scorecard (A4)
        </button>
      </div>

      {/* Interactive + printable header fields */}
      <div className="mt-4 grid gap-3 rounded-lg border border-paper-line bg-paper/65 p-3.5 sm:grid-cols-3">
        <label className="block">
          <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">
            Agent tested
          </span>
          <input
            type="text"
            value={agentTested}
            onChange={(e) => setAgentTested(e.target.value)}
            placeholder="e.g. Claude Duet"
            className="mt-1 w-full rounded border border-paper-line bg-ashvi-white px-2.5 py-1.5 font-sans text-[13.5px] text-ink-900 placeholder:text-mute/55 focus:border-signal focus:outline-none print:rounded-none print:border-0 print:border-b print:border-ink-900/45 print:bg-transparent print:px-0 print:placeholder:text-transparent"
          />
        </label>
        <label className="block">
          <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">
            One job
          </span>
          <input
            type="text"
            value={oneJob}
            onChange={(e) => setOneJob(e.target.value)}
            placeholder="e.g. Overdue client follow-ups"
            className="mt-1 w-full rounded border border-paper-line bg-ashvi-white px-2.5 py-1.5 font-sans text-[13.5px] text-ink-900 placeholder:text-mute/55 focus:border-signal focus:outline-none print:rounded-none print:border-0 print:border-b print:border-ink-900/45 print:bg-transparent print:px-0 print:placeholder:text-transparent"
          />
        </label>
        <label className="block">
          <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-mute">
            Week starting
          </span>
          <input
            type="text"
            value={weekStarting}
            onChange={(e) => setWeekStarting(e.target.value)}
            placeholder="YYYY-MM-DD"
            className="mt-1 w-full rounded border border-paper-line bg-ashvi-white px-2.5 py-1.5 font-mono text-[13px] text-ink-900 placeholder:text-mute/55 focus:border-signal focus:outline-none print:rounded-none print:border-0 print:border-b print:border-ink-900/45 print:bg-transparent print:px-0 print:placeholder:text-transparent"
          />
        </label>
      </div>

      {/* Mobile stacked cards (< 640px) */}
      <div className="mt-5 space-y-3 sm:hidden print:hidden">
        {measures.map((row, idx) => {
          const unit = measureUnit(row.measure, idx);
          return (
            <div
              key={idx}
              className="rounded-lg border border-paper-line bg-paper/40 p-4"
            >
              <p className="text-[14.5px] font-semibold text-ink-900">
                {row.measure}
              </p>
              <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-signal">
                Tells you: {row.whatItTellsYou}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-[1.5] text-ink/82">
                {row.whatToCount}
              </p>
              <label className="mt-2.5 flex items-center gap-2">
                <span className="sr-only">
                  Your log for {row.measure} ({unit.full})
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={logs[idx] ?? ""}
                  onChange={(e) => updateLog(idx, e.target.value)}
                  placeholder={unit.placeholder}
                  className="w-full rounded border border-paper-line bg-ashvi-white px-2.5 py-2 font-mono text-[13px] text-ink-900 placeholder:text-mute/55 focus:border-signal focus:outline-none"
                />
                <span className="w-16 shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-mute">
                  {unit.full}
                </span>
              </label>
            </div>
          );
        })}
      </div>

      {/* Desktop & Print table (≥ 640px and @media print) */}
      <div className="mt-5 hidden overflow-x-auto sm:block print:block">
        <table className="w-full border-collapse text-left text-[14px] leading-[1.55]">
          <thead>
            <tr className="border-b border-paper-line bg-paper">
              <th
                scope="col"
                className="w-[24%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                Measure
              </th>
              <th
                scope="col"
                className="w-[36%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                What to count
              </th>
              <th
                scope="col"
                className="w-[21%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                What it tells you
              </th>
              <th
                scope="col"
                className="w-[19%] whitespace-nowrap px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-signal"
              >
                Your log (unit)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {measures.map((row, idx) => {
              const unit = measureUnit(row.measure, idx);
              return (
                <tr key={idx} className="align-middle">
                  <th
                    scope="row"
                    className="px-3.5 py-3 font-medium text-ink-900"
                  >
                    {row.measure}
                  </th>
                  <td className="px-3.5 py-3 text-ink/82">{row.whatToCount}</td>
                  <td className="px-3.5 py-3 text-ink/78">
                    {row.whatItTellsYou}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        aria-label={`Your log for ${row.measure} (${unit.full})`}
                        value={logs[idx] ?? ""}
                        onChange={(e) => updateLog(idx, e.target.value)}
                        placeholder={unit.placeholder}
                        className="w-[4.75rem] shrink-0 rounded border border-ink-900/20 bg-paper/45 px-2 py-1 font-mono text-[12.5px] text-ink-900 placeholder:text-mute/50 focus:border-signal focus:bg-ashvi-white focus:outline-none print:h-7 print:border-ink-900/45 print:bg-white print:placeholder:text-transparent"
                      />
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute">
                        {unit.short}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
