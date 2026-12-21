"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/insights/types";
import { cn } from "@/lib/utils";

type TableOfContentsProps = {
  items: TocItem[];
  variant: "mobile" | "desktop";
};

export function TableOfContents({ items, variant }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (variant !== "desktop" || !items.length) return;
    if (typeof IntersectionObserver === "undefined") return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-110px 0px -65% 0px",
        threshold: 0,
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items, variant]);

  if (!items.length) return null;

  if (variant === "mobile") {
    return (
      <details className="mb-10 rounded-xl border border-paper-line bg-ashvi-white lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-mono text-[11.5px] font-medium uppercase tracking-[0.16em] text-ink-900">
          <span>Contents</span>
          <span aria-hidden="true" className="text-mute">
            {items.length} sections
          </span>
        </summary>
        <nav
          aria-label="Table of contents"
          className="border-t border-paper-line px-5 py-4"
        >
          <ol className="space-y-2.5 text-[14.5px]">
            {items.map((item) => (
              <li
                key={item.id}
                className={item.level === 3 ? "pl-4" : undefined}
              >
                <a
                  href={`#${item.id}`}
                  className="block py-0.5 text-ink/75 transition-colors hover:text-ink-900"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
    );
  }

  return (
    <aside
      aria-label="Table of contents"
      className="hidden lg:block"
    >
      <div className="sticky top-[116px]">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-mute">
          On this page
        </p>
        <nav className="mt-4 border-l border-paper-line">
          <ol className="space-y-2">
            {items.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "-ml-px block border-l-2 py-1 text-[13.5px] leading-[1.45] transition-colors",
                      item.level === 3 ? "pl-6" : "pl-4",
                      isActive
                        ? "border-tide font-medium text-ink-900"
                        : "border-transparent text-ink/60 hover:border-ink-900/25 hover:text-ink-900",
                    )}
                  >
                    {item.text}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </aside>
  );
}
