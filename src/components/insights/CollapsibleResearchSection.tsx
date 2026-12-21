"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type CollapsibleResearchSectionProps = {
  id?: string;
  title: string;
  subtitle?: string;
  /** Hash IDs (or prefixes ending with `*`) that should auto-open this disclosure when targeted. */
  matchHashes?: string[];
  children: ReactNode;
};

function matchesTargetHash(hash: string, patterns: string[]): boolean {
  const clean = hash.replace(/^#/, "");
  if (!clean) return false;
  return patterns.some((p) =>
    p.endsWith("*") ? clean.startsWith(p.slice(0, -1)) : clean === p,
  );
}

/**
 * Keeps detailed research coverage, benchmark methodology, and source registers
 * out of the primary reading flow while preserving stable anchor navigation.
 */
export function CollapsibleResearchSection({
  id,
  title,
  subtitle,
  matchHashes = [],
  children,
}: CollapsibleResearchSectionProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!matchHashes.length) return;

    const syncFromHash = () => {
      if (matchesTargetHash(window.location.hash, matchHashes)) {
        setOpen(true);
        const targetId = window.location.hash.replace(/^#/, "");
        requestAnimationFrame(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [matchHashes]);

  return (
    <details
      id={id}
      open={open}
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
      className="scroll-anchor my-7 rounded-xl border border-paper-line bg-ashvi-white"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-paper/60 sm:px-6 [&::-webkit-details-marker]:hidden">
        <div>
          <span className="block font-serif text-[1.15rem] font-medium leading-[1.3] text-ink-900 sm:text-[1.25rem]">
            {title}
          </span>
          {subtitle ? (
            <span className="mt-1 block text-[13.5px] leading-[1.5] text-mute">
              {subtitle}
            </span>
          ) : null}
        </div>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-signal transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </summary>
      <div className="border-t border-paper-line px-5 py-5 sm:px-6">
        {children}
      </div>
    </details>
  );
}
