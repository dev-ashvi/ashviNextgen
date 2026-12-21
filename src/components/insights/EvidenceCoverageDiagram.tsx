"use client";

import { useState } from "react";
import type {
  InsightReference,
  TestCoverageV2Row,
} from "@/lib/insights/types";
import { cn } from "@/lib/utils";

type EvidenceCoverageDiagramProps = {
  rows: TestCoverageV2Row[];
  coverageNote: string;
  references: Record<string, InsightReference>;
};

const BAYS: {
  key: "intelligence" | "initiative" | "responsibility";
  title: string;
  question: string;
}[] = [
  {
    key: "intelligence",
    title: "Intelligence",
    question: "Can it do the work when asked?",
  },
  {
    key: "initiative",
    title: "Initiative",
    question: "Can it tell when work is needed?",
  },
  {
    key: "responsibility",
    title: "Responsibility",
    question: "Can it own an ongoing job?",
  },
];

const LEVEL_META: Record<
  string,
  {
    label: string;
    meaning: string;
    chipClass: string;
  }
> = {
  measured: {
    label: "Measured",
    meaning: "The test looked at this. Not that the agents did well.",
    chipClass: "border-signal bg-signal/[0.14] text-ink-900 border-solid",
  },
  "partly measured": {
    label: "Partly measured",
    meaning: "Looked at in part, e.g. one kind of job or one agent.",
    chipClass:
      "border-signal text-ink-900 border-solid [background-image:repeating-linear-gradient(-45deg,rgba(0,56,118,0.12)_0px,rgba(0,56,118,0.12)_4px,transparent_4px,transparent_8px)]",
  },
  "observed, not scored": {
    label: "Observed, not scored",
    meaning: "Noticed and reported, but not measured.",
    chipClass: "border-ink-900/55 bg-ashvi-white text-ink-900 border-dotted",
  },
  "not measured": {
    label: "Not measured",
    meaning:
      "The test didn't look. A gap in the evidence, not a missing capability.",
    chipClass: "border-ink-900/35 bg-paper/60 text-mute border-dashed",
  },
};

/**
 * K6 — Signature L2 architectural elevation: "Where the evidence is built".
 *
 * Maps what the six reviewed tests (T01–T06) looked at across three equal-width,
 * equal-height bays on a single ground line. Encodes ONLY coverage level via
 * line style/fill (no bar heights, no stacking, no good/bad colours, no product names).
 */
export function EvidenceCoverageDiagram({
  rows,
  coverageNote,
  references,
}: EvidenceCoverageDiagramProps) {
  const [selected, setSelected] = useState<{
    bay: "intelligence" | "initiative" | "responsibility";
    test: string;
  } | null>(
    rows[0] ? { bay: "initiative", test: rows[0].test } : null,
  );

  if (!rows.length) return null;

  const selectedRow = selected
    ? rows.find((r) => r.test === selected.test)
    : null;
  const selectedCell =
    selected && selectedRow ? selectedRow[selected.bay] : null;
  const selectedRef = selected ? references[selected.test] : undefined;

  return (
    <figure
      aria-label="Where the evidence is built: what six independent tests looked at"
      className="my-10 rounded-xl border border-paper-line bg-ashvi-white p-5 sm:p-7"
    >
      <figcaption className="border-b border-paper-line pb-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
          Evidence Coverage · Six independent tests
        </p>
        <h3 className="mt-1.5 font-serif text-[1.45rem] font-medium leading-[1.2] tracking-[-0.02em] text-ink-900">
          Where the evidence is built
        </h3>
        <p className="mt-1.5 text-[14.5px] leading-[1.58] text-ink/78">
          What six independent tests looked at. Not what the agents can do.
        </p>
      </figcaption>

      {/* Legend (the four line styles) */}
      <dl className="mt-4 grid gap-3 border-b border-paper-line pb-4 text-[12.5px] sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(LEVEL_META).map(([key, meta]) => (
          <div key={key} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 inline-block h-4 w-6 shrink-0 rounded-[3px] border-[1.5px]",
                meta.chipClass,
              )}
            />
            <div>
              <dt className="font-mono text-[11px] font-semibold text-ink-900">
                {meta.label}
              </dt>
              <dd className="mt-0.5 leading-[1.4] text-mute">{meta.meaning}</dd>
            </div>
          </div>
        ))}
      </dl>

      {/* Desktop / Tablet Elevation (≥ 640px): three equal bays on one ground line */}
      <div className="mt-6 hidden sm:block">
        <div className="grid grid-cols-3 gap-4 border-b-2 border-ink-900 pb-4">
          {BAYS.map((bay) => (
            <div
              key={bay.key}
              className="flex flex-col justify-between rounded-lg border border-paper-line bg-paper/55 p-4"
            >
              <div>
                <p className="font-serif text-[1.1rem] font-medium text-ink-900">
                  {bay.title}
                </p>
                <p className="mt-0.5 font-serif text-[13px] italic text-ink/75">
                  {bay.question}
                </p>
              </div>

              {/* Six identical-height architectural columns — line style only */}
              <div className="mt-5 grid grid-cols-6 gap-1.5">
                {rows.map((row) => {
                  const cell = row[bay.key];
                  const levelKey = cell.level.toLowerCase();
                  const meta = LEVEL_META[levelKey] ?? LEVEL_META["not measured"];
                  const isSelected =
                    selected?.bay === bay.key && selected?.test === row.test;

                  return (
                    <button
                      key={row.test}
                      type="button"
                      onClick={() =>
                        setSelected({ bay: bay.key, test: row.test })
                      }
                      aria-pressed={isSelected}
                      aria-label={`${bay.title}, ${row.test}: ${meta.label}`}
                      className={cn(
                        "group flex flex-col items-center gap-1.5 rounded p-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                        isSelected && "ring-2 ring-signal ring-offset-1",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "block h-20 w-full rounded-[3px] border-[1.5px] transition-transform group-hover:-translate-y-0.5",
                          meta.chipClass,
                        )}
                      />
                      <span className="font-mono text-[10px] font-medium text-ink-900">
                        {row.test}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile (< 640px): three stacked bay cards with six labelled row chips */}
      <div className="mt-5 space-y-4 sm:hidden">
        {BAYS.map((bay) => (
          <div
            key={bay.key}
            className="rounded-lg border border-paper-line bg-paper/60 p-4"
          >
            <p className="font-serif text-[1.1rem] font-medium text-ink-900">
              {bay.title}
            </p>
            <p className="mt-0.5 font-serif text-[13px] italic text-ink/75">
              {bay.question}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {rows.map((row) => {
                const cell = row[bay.key];
                const meta =
                  LEVEL_META[cell.level.toLowerCase()] ??
                  LEVEL_META["not measured"];
                const isSelected =
                  selected?.bay === bay.key && selected?.test === row.test;
                return (
                  <button
                    key={row.test}
                    type="button"
                    onClick={() => setSelected({ bay: bay.key, test: row.test })}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex flex-col items-start gap-0.5 rounded border-[1.5px] px-2.5 py-2 text-left font-mono",
                      meta.chipClass,
                      isSelected && "ring-2 ring-signal ring-offset-1",
                    )}
                  >
                    <span className="text-[11px] font-semibold text-ink-900">
                      {row.test}
                    </span>
                    <span className="text-[10px] leading-snug">
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive detail inspection box */}
      {selected && selectedCell ? (
        <div
          aria-live="polite"
          className="mt-4 rounded-lg border border-paper-line bg-paper px-4 py-3 text-[13.5px] leading-[1.55]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-signal">
              {selected.test} ·{" "}
              {BAYS.find((b) => b.key === selected.bay)?.title} —{" "}
              {selectedCell.level}
            </p>
            <a
              href={`#source-${selected.test}`}
              className="font-mono text-[11px] text-signal underline underline-offset-4 hover:text-ink-900"
            >
              Source {selected.test} →
            </a>
          </div>
          {selectedRef ? (
            <p className="mt-1 font-medium text-ink-900">{selectedRef.title}</p>
          ) : null}
          <p className="mt-1 text-ink/78">
            {selectedCell.detail ||
              "Not measured in this evaluation (gap in the evidence, not a statement about product capability)."}
          </p>
        </div>
      ) : null}

      <p className="mt-4 text-[13px] leading-relaxed text-mute">
        {coverageNote}
      </p>
    </figure>
  );
}
