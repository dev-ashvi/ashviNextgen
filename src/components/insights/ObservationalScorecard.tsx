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

/**
 * K12 — Seven-measure observational scorecard.
 *
 * - Deliberately carries NO weights, NO composite score, and NO rating scale.
 * - Interactive plain-text write-in log fields on screen (local client state
 *   only, never persisted or summed) that print identically clean on A4 whether
 *   filled in or left blank.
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
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-paper-line pb-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
            Five-Day Observational Scorecard · No Weights or Composite Scores
          </p>
          <h3 className="mt-1.5 font-serif text-[1.35rem] font-medium leading-[1.24] text-ink-900">
            Seven measures for your one-week trial
          </h3>
          <p className="mt-1 text-[13.5px] leading-[1.55] text-mute">
            Score only opportunities the agent had access to see. Type plain
            counts or minutes directly on screen before printing, or print blank
            on A4 — never average them into a score.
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
        {measures.map((row, idx) => (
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
            <label className="mt-2.5 block">
              <span className="sr-only">Your log for {row.measure}</span>
              <input
                type="text"
                value={logs[idx] ?? ""}
                onChange={(e) => updateLog(idx, e.target.value)}
                placeholder="Your count / minutes"
                className="w-full rounded border border-paper-line bg-ashvi-white px-2.5 py-2 font-mono text-[13px] text-ink-900 placeholder:text-mute/55 focus:border-signal focus:outline-none"
              />
            </label>
          </div>
        ))}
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
                className="w-[38%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                What to count
              </th>
              <th
                scope="col"
                className="w-[22%] px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-mute"
              >
                What it tells you
              </th>
              <th
                scope="col"
                className="w-[16%] whitespace-nowrap px-3.5 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.13em] text-signal"
              >
                Your log
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {measures.map((row, idx) => (
              <tr key={idx} className="align-middle">
                <th
                  scope="row"
                  className="px-3.5 py-3 font-medium text-ink-900"
                >
                  {row.measure}
                </th>
                <td className="px-3.5 py-3 text-ink/82">{row.whatToCount}</td>
                <td className="px-3.5 py-3 text-ink/78">{row.whatItTellsYou}</td>
                <td className="px-3.5 py-2.5">
                  <input
                    type="text"
                    aria-label={`Your log for ${row.measure}`}
                    value={logs[idx] ?? ""}
                    onChange={(e) => updateLog(idx, e.target.value)}
                    placeholder="Count / min"
                    className="w-full rounded border border-ink-900/20 bg-paper/45 px-2 py-1 font-mono text-[12.5px] text-ink-900 placeholder:text-mute/50 focus:border-signal focus:bg-ashvi-white focus:outline-none print:h-7 print:border-ink-900/45 print:bg-white print:placeholder:text-transparent"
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
