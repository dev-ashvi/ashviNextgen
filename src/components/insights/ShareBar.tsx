"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

type ShareBarProps = {
  title: string;
  url: string;
};

export function ShareBar({ title, url }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: ignore if clipboard is unavailable in restricted contexts
    }
  };

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

  return (
    <div
      className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap"
      aria-label="Share article"
    >
      <button
        type="button"
        onClick={onCopy}
        className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-paper-line bg-ashvi-white px-3.5 text-[13px] font-medium text-ink/80 transition-colors hover:border-ink-900/25 hover:text-ink-900"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span>Link copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5 text-mute" aria-hidden="true" />
            <span>Copy link</span>
          </>
        )}
      </button>

      <a
        href={linkedInUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center rounded-full border border-paper-line bg-ashvi-white px-3.5 text-[13px] font-medium text-ink/80 transition-colors hover:border-ink-900/25 hover:text-ink-900"
      >
        LinkedIn
        <span className="sr-only"> (opens in new tab)</span>
      </a>

      <a
        href={xUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center rounded-full border border-paper-line bg-ashvi-white px-3.5 text-[13px] font-medium text-ink/80 transition-colors hover:border-ink-900/25 hover:text-ink-900"
      >
        X
        <span className="sr-only"> (opens in new tab)</span>
      </a>
    </div>
  );
}
