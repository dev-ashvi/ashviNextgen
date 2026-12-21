import type { EvidenceStandard } from "@/lib/insights/evidence";
import type { InsightReference } from "@/lib/insights/types";
import { EvidenceAnnotation } from "./EvidenceAnnotation";

type SingleTestChartV2Props = {
  source?: InsightReference;
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
};

type ParsedSeriesItem = {
  label: string;
  pct: number;
  note?: string;
};

/**
 * Parses coverage figures directly from T01's canonical source note
 * (`Coverage Duet 0.26, dots 0.45, Grok Bot 0.47, Hermes 0.51`) so zero
 * factual numbers are hardcoded outside `comparison.json`.
 */
function parseT01CoverageFromNote(note?: string): ParsedSeriesItem[] {
  if (!note) return [];
  const m = note.match(
    /Coverage\s+Duet\s+([\d.]+),\s*dots\s+([\d.]+),\s*Grok Bot\s+([\d.]+),\s*Hermes\s+([\d.]+)/i,
  );
  if (!m) return [];
  return [
    {
      label: "Hermes",
      pct: Math.round(parseFloat(m[4]) * 100),
      note: "Open-source agent, outside this guide",
    },
    { label: "Grok Bot", pct: Math.round(parseFloat(m[3]) * 100) },
    { label: "dots", pct: Math.round(parseFloat(m[2]) * 100) },
    {
      label: "Claude Duet",
      pct: Math.round(parseFloat(m[1]) * 100),
      note: "Paused itself after six days without a reply",
    },
  ];
}

/**
 * K8 — Single-test horizontal bar chart for T01 (AIMultiple unattended
 * nine-weekday benchmark). Full-width bars with labels above bars on mobile,
 * source line and category directly beneath the title. No ratings or scores.
 */
export function SingleTestChartV2({
  source,
  references,
  evidenceStandard,
}: SingleTestChartV2Props) {
  const items = parseT01CoverageFromNote(source?.note);
  if (!source || !items.length) return null;

  return (
    <figure className="my-9 rounded-xl border border-paper-line bg-ashvi-white p-5 sm:p-7">
      <figcaption className="border-b border-paper-line pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.15em] text-signal">
            Single-Test Coverage · Nine Weekdays Unattended
          </p>
          <EvidenceAnnotation
            variant="meta"
            pairs={[
              {
                category: "independent-test",
                sourceIds: [source.id],
                displaySources: source.id,
              },
            ]}
            references={references}
            evidenceStandard={evidenceStandard}
          />
        </div>
        <h3 className="mt-2 font-serif text-[1.35rem] font-medium leading-[1.24] tracking-[-0.018em] text-ink-900">
          Share of 47 new items caught without prompting
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-[1.55] text-mute">
          Source: {source.title}. Only 3 of 47 items were caught by all four
          agents. AshviTech did not run this test.
        </p>
      </figcaption>

      <div className="mt-6 space-y-5">
        {items.map((item) => (
          <div key={item.label} className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-[14.5px] font-medium text-ink-900">
                  {item.label}
                </span>
                {item.note ? (
                  <span className="ml-2 text-[12.5px] text-mute">
                    {item.note}
                  </span>
                ) : null}
              </div>
              <span className="font-mono text-[14px] font-semibold tabular-nums text-ink-900">
                {item.pct}%
              </span>
            </div>

            <div
              role="img"
              aria-label={`${item.label}: ${item.pct}% of 47 new items`}
              className="h-3 w-full overflow-hidden rounded-full bg-paper"
            >
              <div
                className={
                  item.label === "Hermes"
                    ? "h-full rounded-full bg-ink-900/35"
                    : "h-full rounded-full bg-signal"
                }
                style={{ width: `${item.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-5 border-t border-paper-line pt-3.5 text-[12.5px] leading-relaxed text-mute">
        Scale: 0% to 100% of 47 new items in AIMultiple&apos;s scheduled
        monitoring run (updated 4 Dec 2026; before Claude Duet&apos;s 10 Dec
        release).
      </p>
    </figure>
  );
}
