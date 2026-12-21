"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  EVIDENCE_CATEGORIES,
  type CoreEvidenceCategory,
} from "@/lib/insights/evidence";
import type { InsightReference } from "@/lib/insights/types";
import { cn } from "@/lib/utils";

type EvidenceAnnotationProps = {
  sourceIds?: string[];
  evidenceIds?: CoreEvidenceCategory[];
  references: Record<string, InsightReference>;
  /** `inline` fits naturally inside prose; `meta` fits inside structured blocks */
  variant?: "inline" | "meta";
};

/**
 * Restrained, touch- and keyboard-accessible inline evidence & citation trigger.
 *
 * Separates evidence classification from source provenance while allowing
 * multiple sources and multiple evidence classifications on the same claim.
 * Opens on click/tap (never hover-only) so desktop and mobile readers get the
 * same clear explanation and source navigation.
 */
export function EvidenceAnnotation({
  sourceIds = [],
  evidenceIds = [],
  references,
  variant = "inline",
}: EvidenceAnnotationProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  if (!sourceIds.length && !evidenceIds.length) return null;

  const isContested = evidenceIds.includes("sources-disagree");
  const resolvedSources = sourceIds.map((id) => ({
    id,
    ref: references[id],
  }));

  const primaryEvidence = evidenceIds[0]
    ? EVIDENCE_CATEGORIES[evidenceIds[0]]
    : null;

  const triggerLabelParts: string[] = [];
  if (primaryEvidence) {
    triggerLabelParts.push(
      evidenceIds.length > 1
        ? `${primaryEvidence.shortLabel} +${evidenceIds.length - 1}`
        : primaryEvidence.shortLabel,
    );
  }
  if (sourceIds.length) {
    triggerLabelParts.push(sourceIds.join(", "));
  }
  const ariaSummary = [
    evidenceIds.length
      ? `Evidence: ${evidenceIds.map((id) => EVIDENCE_CATEGORIES[id]?.label ?? id).join(", ")}`
      : "",
    sourceIds.length ? `Sources: ${sourceIds.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <span ref={rootRef} className="relative inline-block align-baseline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${ariaSummary}. Open evidence and source details`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex items-center gap-1 rounded border font-mono leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide",
          variant === "inline"
            ? "ml-1 px-1.5 py-[3px] text-[10.5px] tracking-[0.04em] align-[0.14em]"
            : "px-2 py-1 text-[10.5px] uppercase tracking-[0.08em]",
          isContested
            ? "border-ink-900/35 bg-ink-900/[0.06] text-ink-900 hover:border-ink-900"
            : "border-paper-line bg-ashvi-white text-ink/75 hover:border-ink-900/35 hover:text-ink-900",
        )}
      >
        {primaryEvidence ? (
          <span className="text-ink-900/80">
            {primaryEvidence.shortLabel}
            {evidenceIds.length > 1 ? ` +${evidenceIds.length - 1}` : ""}
          </span>
        ) : null}
        {primaryEvidence && sourceIds.length ? (
          <span aria-hidden="true" className="text-paper-line">
            |
          </span>
        ) : null}
        {sourceIds.length ? (
          <span className="text-tide-deep">[{sourceIds.join(", ")}]</span>
        ) : null}
      </button>

      {open ? (
        <span
          id={panelId}
          role="dialog"
          aria-label="Evidence classification and source citations"
          className="fixed inset-x-4 bottom-4 z-50 block max-h-[75vh] overflow-y-auto rounded-xl border border-paper-line bg-ashvi-white p-4 text-left font-sans text-[13.5px] leading-[1.55] text-ink shadow-[0_20px_50px_-15px_rgba(2,19,54,0.28)] sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-[340px]"
        >
          <span className="flex items-center justify-between gap-2 border-b border-paper-line pb-2.5">
            <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.15em] text-mute">
              Evidence &amp; Sources
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded px-1.5 py-0.5 font-mono text-[11px] text-mute hover:bg-paper hover:text-ink-900"
            >
              Close
            </button>
          </span>

          {evidenceIds.length > 0 ? (
            <span className="mt-3 block space-y-2.5">
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Evidence classification
              </span>
              {evidenceIds.map((id) => {
                const def = EVIDENCE_CATEGORIES[id];
                if (!def) return null;
                return (
                  <span key={id} className="block">
                    <span className="font-medium text-ink-900">
                      {def.label}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] text-ink/72">
                      {def.description}
                    </span>
                  </span>
                );
              })}
            </span>
          ) : null}

          {resolvedSources.length > 0 ? (
            <span
              className={cn(
                "block space-y-2",
                evidenceIds.length > 0
                  ? "mt-3.5 border-t border-paper-line pt-3"
                  : "mt-3",
              )}
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Cited sources
              </span>
              {resolvedSources.map(({ id, ref }) => (
                <span key={id} className="block text-[12.5px]">
                  <a
                    href={`#ref-${id}`}
                    onClick={() => setOpen(false)}
                    className="font-mono text-[11px] font-medium text-tide-deep underline decoration-tide/50 underline-offset-2 hover:text-ink-900"
                  >
                    [{id}]
                  </a>{" "}
                  {ref ? (
                    <>
                      <span className="font-medium text-ink-900">
                        {ref.title}
                      </span>
                      <span className="text-mute">
                        {" "}
                        — {ref.source}
                        {ref.year ? ` (${ref.year})` : ""}
                      </span>
                    </>
                  ) : (
                    <span className="text-mute">Source details in References</span>
                  )}
                </span>
              ))}
            </span>
          ) : null}

          <span className="mt-3.5 block border-t border-paper-line pt-2.5">
            <a
              href="#methodology"
              onClick={() => setOpen(false)}
              className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal hover:underline"
            >
              View methodology &amp; evidence guide →
            </a>
          </span>
        </span>
      ) : null}
    </span>
  );
}
