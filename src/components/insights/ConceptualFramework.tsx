import type { ConceptualFrameworkBlock } from "@/lib/insights/types";
import { cn } from "@/lib/utils";

type ConceptualFrameworkProps = {
  block: ConceptualFrameworkBlock;
};

/**
 * L2 conceptual framework renderer (`layers`, `pillars`, or `grid` layout).
 * Uses hairline structural framing with Deep Navy and Intelligence Teal restraint.
 */
export function ConceptualFramework({ block }: ConceptualFrameworkProps) {
  const layoutClass =
    block.layout === "layers"
      ? "space-y-3"
      : block.layout === "pillars"
        ? "grid gap-4 md:grid-cols-3"
        : "grid gap-4 sm:grid-cols-2";

  return (
    <figure className="my-10 rounded-xl border border-paper-line bg-ashvi-white p-6 sm:p-7">
      <figcaption className="border-b border-paper-line pb-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-tide-deep">
          Conceptual Framework
        </p>
        <h3 className="mt-1.5 font-serif text-[1.4rem] font-medium leading-[1.24] tracking-[-0.018em] text-ink-900">
          {block.title}
        </h3>
        {block.subtitle ? (
          <p className="mt-1.5 text-[14.5px] leading-[1.6] text-ink/72">
            {block.subtitle}
          </p>
        ) : null}
      </figcaption>

      <div className={`mt-6 ${layoutClass}`}>
        {block.nodes.map((node) => {
          const isNavy = node.accent === "navy";
          const isTeal = node.accent === "teal";
          return (
            <div
              key={node.id}
              className={cn(
                "rounded-lg border p-5",
                isNavy
                  ? "border-ink-900 bg-ink-900 text-ashvi-white"
                  : isTeal
                    ? "border-tide/50 bg-tide/[0.06] text-ink-900"
                    : "border-paper-line bg-paper/70 text-ink-900",
              )}
            >
              {node.code ? (
                <p
                  className={cn(
                    "font-mono text-[10.5px] uppercase tracking-[0.15em]",
                    isNavy ? "text-tide" : "text-tide-deep",
                  )}
                >
                  {node.code}
                </p>
              ) : null}
              <h4
                className={cn(
                  "mt-1 font-serif text-[1.15rem] font-medium leading-[1.28]",
                  isNavy ? "text-ashvi-white" : "text-ink-900",
                )}
              >
                {node.title}
              </h4>
              <p
                className={cn(
                  "mt-2 text-[14px] leading-[1.62]",
                  isNavy ? "text-white/78" : "text-ink/78",
                )}
              >
                {node.summary}
              </p>
              {node.details?.length ? (
                <ul
                  className={cn(
                    "mt-3 space-y-1.5 border-t pt-3 text-[13px] leading-[1.55]",
                    isNavy
                      ? "border-white/15 text-white/75"
                      : "border-paper-line text-ink/72",
                  )}
                >
                  {node.details.map((detail, i) => (
                    <li key={i} className="flex gap-2">
                      <span
                        aria-hidden="true"
                        className={isNavy ? "text-tide" : "text-tide-deep"}
                      >
                        —
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>

      {block.caption ? (
        <p className="mt-5 border-t border-paper-line pt-3.5 text-[13px] leading-relaxed text-mute">
          {block.caption}
        </p>
      ) : null}
    </figure>
  );
}
