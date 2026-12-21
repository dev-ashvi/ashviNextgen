"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  buildEvidenceDefinitions,
  formatSourceIdsCompact,
  type CoreEvidenceCategory,
  type EvidenceStandard,
  type InlineEvidencePair,
} from "@/lib/insights/evidence";
import type { InsightReference } from "@/lib/insights/types";
import { cn } from "@/lib/utils";

type EvidenceAnnotationProps = {
  /** Preferred structured pairs: one restrained pill per `{category, sourceIds}` pair */
  pairs?: InlineEvidencePair[];
  /** Legacy flat inputs (still supported for v1 blocks) */
  sourceIds?: string[];
  evidenceIds?: CoreEvidenceCategory[];
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
  variant?: "inline" | "meta";
};

function pillToneClass(category: CoreEvidenceCategory): string {
  if (category === "our-analysis") {
    // Distinct Ashvi Blue outline per VISUALS.md / CURSOR_HANDOFF.md
    return "border-signal/45 bg-ashvi-white text-signal hover:border-signal hover:bg-signal/[0.04]";
  }
  if (category === "sources-disagree") {
    // Restrained amber outline with WCAG AA contrast on Paper
    return "border-amber-700/45 bg-amber-50/90 text-amber-950 hover:border-amber-800";
  }
  // Neutral hairline on Paper — never teal text on light background
  return "border-paper-line bg-ashvi-white text-ink/82 hover:border-ink-900/35 hover:text-ink-900";
}

/**
 * K2 — Restrained, touch- & keyboard-accessible inline evidence tag.
 *
 * - Renders one quiet pill per `{category, sources}` pair using labels and
 *   explanations read from `evidence-standard.json`.
 * - Click/tap opens an accessible sheet (bottom sheet on mobile, anchored
 *   popover on desktop) with full category explanation and clickable links
 *   to each expanded source row (`#source-S01`, `#source-T01`, ...).
 */
export function EvidenceAnnotation({
  pairs,
  sourceIds = [],
  evidenceIds = [],
  references,
  evidenceStandard,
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

  const defs = buildEvidenceDefinitions(evidenceStandard);

  const normalizedPairs: InlineEvidencePair[] =
    pairs && pairs.length > 0
      ? pairs
      : evidenceIds.length > 0
        ? evidenceIds.map((category, idx) => ({
            category,
            sourceIds: idx === 0 ? sourceIds : [],
            displaySources: idx === 0 ? formatSourceIdsCompact(sourceIds) : "",
          }))
        : [];

  const allSourceIds = Array.from(
    new Set([
      ...sourceIds,
      ...normalizedPairs.flatMap((p) => p.sourceIds),
    ]),
  );

  if (!normalizedPairs.length && !allSourceIds.length) return null;

  const ariaParts = normalizedPairs.map((p) => {
    const label = defs[p.category]?.label ?? p.category;
    return p.displaySources ? `${label} (${p.displaySources})` : label;
  });
  const ariaLabel = `${ariaParts.join("; ") || `Sources ${allSourceIds.join(", ")}`}. Show evidence explanation and sources`;

  return (
    <span ref={rootRef} className="relative inline-flex flex-wrap items-baseline gap-1 align-baseline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex flex-wrap items-center gap-1 text-left align-baseline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
          variant === "inline" ? "ml-1" : "",
        )}
      >
        {normalizedPairs.length > 0 ? (
          normalizedPairs.map((pair, idx) => {
            const def = defs[pair.category];
            const label = def?.label ?? pair.category;
            const compactSrc =
              pair.displaySources || formatSourceIdsCompact(pair.sourceIds);
            return (
              <span
                key={`${pair.category}-${idx}`}
                className={cn(
                  "inline-flex items-center gap-1 rounded border font-mono leading-tight transition-colors",
                  variant === "inline"
                    ? "px-1.5 py-[2px] text-[10.5px] tracking-[0.02em]"
                    : "px-2 py-[3px] text-[10.5px] tracking-[0.03em]",
                  pillToneClass(pair.category),
                )}
              >
                <span>{label}</span>
                {compactSrc ? (
                  <>
                    <span aria-hidden="true" className="opacity-45">
                      ·
                    </span>
                    <span className="font-medium text-ink-900">
                      {compactSrc}
                    </span>
                  </>
                ) : null}
              </span>
            );
          })
        ) : (
          <span className="inline-flex items-center rounded border border-paper-line bg-ashvi-white px-1.5 py-[2px] font-mono text-[10.5px] text-signal">
            {formatSourceIdsCompact(allSourceIds)}
          </span>
        )}
      </button>

      {open ? (
        <span
          id={panelId}
          role="dialog"
          aria-label="Evidence classification and source citations"
          className="fixed inset-x-3 bottom-3 z-50 block max-h-[75vh] overflow-y-auto rounded-xl border border-paper-line bg-ashvi-white p-4 text-left font-sans text-[13.5px] leading-[1.55] text-ink shadow-[0_24px_60px_-16px_rgba(2,19,54,0.32)] sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-[360px]"
        >
          <span className="flex items-center justify-between gap-2 border-b border-paper-line pb-2.5">
            <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute">
              Evidence &amp; Sources
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded border border-paper-line px-2 py-0.5 font-mono text-[11px] text-ink/80 hover:bg-paper hover:text-ink-900"
            >
              Close
            </button>
          </span>

          {normalizedPairs.length > 0 ? (
            <span className="mt-3 block space-y-2.5">
              {normalizedPairs.map((pair, idx) => {
                const def = defs[pair.category];
                if (!def) return null;
                return (
                  <span key={`${pair.category}-${idx}`} className="block">
                    <span className="font-medium text-ink-900">
                      {def.label}
                    </span>
                    <span className="mt-0.5 block text-[12.5px] text-ink/75">
                      {def.description}
                    </span>
                  </span>
                );
              })}
            </span>
          ) : null}

          {allSourceIds.length > 0 ? (
            <span
              className={cn(
                "block space-y-2",
                normalizedPairs.length > 0
                  ? "mt-3.5 border-t border-paper-line pt-3"
                  : "mt-3",
              )}
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Cited sources ({allSourceIds.length})
              </span>
              {allSourceIds.map((id) => {
                const ref = references[id];
                return (
                  <span key={id} className="block text-[12.5px]">
                    <a
                      href={`#source-${id}`}
                      onClick={() => setOpen(false)}
                      className="font-mono text-[11px] font-semibold text-signal underline decoration-signal/40 underline-offset-2 hover:text-ink-900"
                    >
                      {id}
                    </a>{" "}
                    {ref ? (
                      <>
                        <span className="font-medium text-ink-900">
                          {ref.title}
                        </span>
                        {ref.checked ? (
                          <span className="text-mute">
                            {" "}
                            · Checked {ref.checked}
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <span className="text-mute">See source register</span>
                    )}
                  </span>
                );
              })}
            </span>
          ) : null}

          <span className="mt-3.5 block border-t border-paper-line pt-2.5">
            <a
              href="#sources"
              onClick={() => setOpen(false)}
              className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal hover:underline"
            >
              Jump to full source register →
            </a>
          </span>
        </span>
      ) : null}
    </span>
  );
}
