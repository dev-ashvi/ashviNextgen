"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

type CopyablePromptBlockProps = {
  text: string;
  label?: string;
};

function renderWithPlaceholders(text: string) {
  const parts = text.split(/(\[[^\]\n]+\])/g);
  return parts.map((part, idx) =>
    part.startsWith("[") && part.endsWith("]") ? (
      <span
        key={idx}
        className="rounded bg-signal/[0.09] px-1 py-0.5 font-medium text-signal"
      >
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

/**
 * Paper-theme copyable prompt block for `#workflows` and `#first-agent`.
 * Wraps cleanly at 390px mobile without horizontal scrolling, highlights
 * `[bracketed]` placeholders, and provides a one-tap Copy button.
 */
export function CopyablePromptBlock({
  text,
  label = "Prompt",
}: CopyablePromptBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <figure className="mt-2.5 mb-7 overflow-hidden rounded-xl border border-paper-line bg-ashvi-white">
      <div className="flex items-center justify-between gap-2 border-b border-paper-line bg-paper/75 px-4 py-2">
        <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Prompt copied" : "Copy prompt to clipboard"}
          className="insights-no-print inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-paper-line bg-ashvi-white px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-signal transition-colors hover:border-signal hover:bg-signal/[0.05]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="whitespace-pre-wrap break-words px-4 py-3.5 font-sans text-[15px] leading-[1.68] text-ink-900 sm:px-5 sm:py-4 sm:text-[15.5px]">
        {renderWithPlaceholders(text.trim())}
      </div>
    </figure>
  );
}
