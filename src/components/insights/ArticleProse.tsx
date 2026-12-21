import React from "react";
import Link from "next/link";
import { marked, type Token, type Tokens } from "marked";
import type { ComparisonTableData, InsightReference } from "@/lib/insights/types";
import {
  createHeadingIdAllocator,
  stripMarkdownText,
} from "@/lib/insights/utils";
import { ComparisonTable } from "./ComparisonTable";

type ArticleProseProps = {
  markdown: string;
  tables?: Record<string, ComparisonTableData>;
  references?: InsightReference[];
};

const CALLOUT_KINDS: Record<
  string,
  { label: string; border: string; bg: string; badge: string }
> = {
  FINDING: {
    label: "Key Finding",
    border: "border-l-tide",
    bg: "bg-tide/[0.06]",
    badge: "text-tide-deep",
  },
  INSIGHT: {
    label: "Editorial Note",
    border: "border-l-signal",
    bg: "bg-signal/[0.045]",
    badge: "text-signal",
  },
  NOTE: {
    label: "Note",
    border: "border-l-ink-900/35",
    bg: "bg-ashvi-white",
    badge: "text-ink-900/75",
  },
  PLACEHOLDER: {
    label: "Placeholder",
    border: "border-l-tide",
    bg: "bg-ashvi-white",
    badge: "text-tide-deep",
  },
};

function renderTextWithCitations(
  text: string,
  refIds: Set<string>,
  keyPrefix: string,
): React.ReactNode {
  if (!refIds.size || !text.includes("[")) return text;

  const parts = text.split(/(\[\d+\])/g);
  if (parts.length === 1) return text;

  return parts.map((part, idx) => {
    const match = part.match(/^\[(\d+)\]$/);
    if (match && refIds.has(match[1])) {
      const id = match[1];
      return (
        <sup key={`${keyPrefix}-cit-${idx}`} className="ml-0.5">
          <a
            href={`#ref-${id}`}
            className="font-mono text-[11px] font-medium text-tide-deep no-underline hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide"
            aria-label={`Jump to reference ${id}`}
          >
            [{id}]
          </a>
        </sup>
      );
    }
    return <React.Fragment key={`${keyPrefix}-txt-${idx}`}>{part}</React.Fragment>;
  });
}

function renderInline(
  tokens: Token[] | undefined,
  refIds: Set<string>,
  keyPrefix: string,
): React.ReactNode {
  if (!tokens?.length) return null;

  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case "text": {
        const t = token as Tokens.Text;
        if (t.tokens?.length) {
          return (
            <React.Fragment key={key}>
              {renderInline(t.tokens, refIds, key)}
            </React.Fragment>
          );
        }
        return (
          <React.Fragment key={key}>
            {renderTextWithCitations(t.text, refIds, key)}
          </React.Fragment>
        );
      }
      case "strong": {
        const t = token as Tokens.Strong;
        return (
          <strong key={key} className="font-semibold text-ink-900">
            {renderInline(t.tokens, refIds, key)}
          </strong>
        );
      }
      case "em": {
        const t = token as Tokens.Em;
        return (
          <em key={key} className="italic">
            {renderInline(t.tokens, refIds, key)}
          </em>
        );
      }
      case "del": {
        const t = token as Tokens.Del;
        return (
          <del key={key} className="text-mute line-through">
            {renderInline(t.tokens, refIds, key)}
          </del>
        );
      }
      case "codespan": {
        const t = token as Tokens.Codespan;
        return (
          <code
            key={key}
            className="rounded bg-ink-900/[0.06] px-1.5 py-0.5 font-mono text-[0.875em] text-ink-900"
          >
            {t.text}
          </code>
        );
      }
      case "br":
        return <br key={key} />;
      case "link": {
        const t = token as Tokens.Link;
        const isExternal = /^https?:\/\//i.test(t.href);
        if (isExternal) {
          return (
            <a
              key={key}
              href={t.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-signal underline decoration-signal/35 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-tide"
            >
              {renderInline(t.tokens, refIds, key)}
            </a>
          );
        }
        return (
          <Link
            key={key}
            href={t.href}
            className="font-medium text-signal underline decoration-signal/35 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-tide"
          >
            {renderInline(t.tokens, refIds, key)}
          </Link>
        );
      }
      case "image": {
        const t = token as Tokens.Image;
        return (
          // eslint-disable-next-line @next/next/no-img-element -- article inline asset
          <img
            key={key}
            src={t.href}
            alt={t.text || ""}
            loading="lazy"
            decoding="async"
            className="my-4 block h-auto w-full rounded-xl border border-paper-line"
          />
        );
      }
      default:
        return "raw" in token ? (
          <React.Fragment key={key}>{String(token.raw)}</React.Fragment>
        ) : null;
    }
  });
}

function parseCallout(token: Tokens.Blockquote): {
  kind: keyof typeof CALLOUT_KINDS;
  title?: string;
  bodyTokens: Token[];
} | null {
  const first = token.tokens[0];
  if (!first || first.type !== "paragraph") return null;
  const firstPara = first as Tokens.Paragraph;
  const match = firstPara.text.match(
    /^\[!(FINDING|INSIGHT|NOTE|PLACEHOLDER)\](?:\s+([^\n]+))?(?:\n([\s\S]*))?$/,
  );
  if (!match) return null;

  const kind = match[1] as keyof typeof CALLOUT_KINDS;
  const title = match[2]?.trim();
  const remainder = match[3]?.trim();
  const restTokens = token.tokens.slice(1);
  const bodyTokens: Token[] = remainder
    ? [...marked.lexer(remainder, { gfm: true }), ...restTokens]
    : restTokens;

  return { kind, title, bodyTokens };
}

/**
 * Pure React Server Component Markdown renderer for AshviTech Insights.
 * Renders headings with deterministic anchor IDs, editorial callouts,
 * responsive tables, figures with captions, and citation links without
 * `dangerouslySetInnerHTML`.
 */
export function ArticleProse({
  markdown,
  tables = {},
  references = [],
}: ArticleProseProps) {
  const tokens = marked.lexer(markdown, { gfm: true });
  const allocHeadingId = createHeadingIdAllocator();
  const refIds = new Set(references.map((r) => String(r.id)));

  const renderBlocks = (blocks: Token[], prefix: string): React.ReactNode =>
    blocks.map((token, idx) => {
      const key = `${prefix}-${idx}`;

      switch (token.type) {
        case "space":
          return null;

        case "html": {
          const t = token as Tokens.HTML;
          const tableEmbed = t.text.match(/<!--\s*table:([a-z0-9_-]+)\s*-->/i);
          if (tableEmbed) {
            const tableData = tables[tableEmbed[1]];
            if (tableData) {
              return <ComparisonTable key={key} table={tableData} />;
            }
          }
          return null;
        }

        case "heading": {
          const t = token as Tokens.Heading;
          const clean = stripMarkdownText(t.text);
          const id =
            t.depth === 2 || t.depth === 3 ? allocHeadingId(clean) : undefined;

          if (t.depth === 2) {
            return (
              <h2
                key={key}
                id={id}
                className="scroll-anchor mt-14 mb-5 font-serif text-[clamp(1.6rem,1.25rem+1.1vw,2.15rem)] font-medium leading-[1.18] tracking-[-0.022em] text-ink-900 [font-variation-settings:'opsz'_48] first:mt-0"
              >
                {renderInline(t.tokens, refIds, key)}
              </h2>
            );
          }
          if (t.depth === 3) {
            return (
              <h3
                key={key}
                id={id}
                className="scroll-anchor mt-10 mb-3.5 font-serif text-[clamp(1.25rem,1.1rem+0.55vw,1.5rem)] font-medium leading-[1.25] tracking-[-0.015em] text-ink-900"
              >
                {renderInline(t.tokens, refIds, key)}
              </h3>
            );
          }
          return (
            <h4
              key={key}
              className="mt-8 mb-3 font-sans text-[15.5px] font-semibold tracking-[-0.01em] text-ink-900"
            >
              {renderInline(t.tokens, refIds, key)}
            </h4>
          );
        }

        case "paragraph": {
          const t = token as Tokens.Paragraph;
          // Standalone image paragraph → editorial <figure> with caption
          if (
            t.tokens.length === 1 &&
            t.tokens[0].type === "image"
          ) {
            const img = t.tokens[0] as Tokens.Image;
            return (
              <figure key={key} className="my-10">
                <div className="overflow-hidden rounded-xl border border-paper-line bg-ashvi-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- article figure asset */}
                  <img
                    src={img.href}
                    alt={img.text || ""}
                    loading="lazy"
                    decoding="async"
                    className="block h-auto w-full"
                  />
                </div>
                {img.title || img.text ? (
                  <figcaption className="mt-3 text-[13.5px] leading-relaxed text-mute">
                    {img.title || img.text}
                  </figcaption>
                ) : null}
              </figure>
            );
          }

          return (
            <p
              key={key}
              className="my-5 text-[17px] leading-[1.78] text-ink/82 sm:text-[17.5px]"
            >
              {renderInline(t.tokens, refIds, key)}
            </p>
          );
        }

        case "blockquote": {
          const t = token as Tokens.Blockquote;
          const callout = parseCallout(t);
          if (callout) {
            const style = CALLOUT_KINDS[callout.kind];
            return (
              <aside
                key={key}
                aria-label={callout.title || style.label}
                className={`my-9 rounded-r-xl border border-paper-line border-l-[3px] ${style.border} ${style.bg} px-6 py-5 sm:px-7 sm:py-6`}
              >
                <p
                  className={`font-mono text-[11px] font-medium uppercase tracking-[0.16em] ${style.badge}`}
                >
                  {callout.title || style.label}
                </p>
                <div className="mt-2.5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&>p]:text-[15.5px] [&>p]:leading-[1.7] [&>p]:text-ink/85">
                  {renderBlocks(callout.bodyTokens, `${key}-callout`)}
                </div>
              </aside>
            );
          }

          return (
            <blockquote
              key={key}
              className="my-9 border-l-2 border-tide pl-6 font-serif text-[1.2rem] italic leading-[1.55] text-ink-900 sm:text-[1.3rem] [&>p]:my-2 [&>p]:font-serif [&>p]:text-inherit [&>p]:leading-inherit"
            >
              {renderBlocks(t.tokens, `${key}-bq`)}
            </blockquote>
          );
        }

        case "list": {
          const t = token as Tokens.List;
          const ListTag = t.ordered ? "ol" : "ul";
          return (
            <ListTag
              key={key}
              className={`my-6 space-y-2.5 pl-6 text-[17px] leading-[1.75] text-ink/82 sm:text-[17.5px] ${
                t.ordered
                  ? "list-decimal marker:font-mono marker:text-[13px] marker:text-tide-deep"
                  : "list-disc marker:text-tide"
              }`}
            >
              {t.items.map((item, iIdx) => (
                <li key={`${key}-li-${iIdx}`} className="pl-1.5">
                  {item.tokens.map((sub, sIdx) => {
                    if (sub.type === "text") {
                      const st = sub as Tokens.Text;
                      return (
                        <React.Fragment key={`${key}-li-${iIdx}-${sIdx}`}>
                          {st.tokens
                            ? renderInline(st.tokens, refIds, `${key}-li-${iIdx}-${sIdx}`)
                            : renderTextWithCitations(st.text, refIds, `${key}-li-${iIdx}-${sIdx}`)}
                        </React.Fragment>
                      );
                    }
                    if (sub.type === "paragraph") {
                      const sp = sub as Tokens.Paragraph;
                      return (
                        <React.Fragment key={`${key}-li-${iIdx}-${sIdx}`}>
                          {renderInline(sp.tokens, refIds, `${key}-li-${iIdx}-${sIdx}`)}
                        </React.Fragment>
                      );
                    }
                    return (
                      <React.Fragment key={`${key}-li-${iIdx}-${sIdx}`}>
                        {renderBlocks([sub], `${key}-li-${iIdx}-${sIdx}`)}
                      </React.Fragment>
                    );
                  })}
                </li>
              ))}
            </ListTag>
          );
        }

        case "table": {
          const t = token as Tokens.Table;
          const columns = t.header.map((cell) => stripMarkdownText(cell.text));
          const rows = t.rows.map((row) =>
            row.map((cell) => stripMarkdownText(cell.text)),
          );
          return (
            <ComparisonTable
              key={key}
              table={{
                id: `md-table-${idx}`,
                columns,
                rows,
              }}
            />
          );
        }

        case "code": {
          const t = token as Tokens.Code;
          return (
            <figure
              key={key}
              className="my-8 overflow-hidden rounded-xl border border-ink-900/15 bg-ink-900 text-ashvi-cloud"
            >
              {t.lang ? (
                <div className="border-b border-white/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">
                  {t.lang}
                </div>
              ) : null}
              <pre className="overflow-x-auto p-4 font-mono text-[13.5px] leading-[1.65] sm:p-5">
                <code>{t.text}</code>
              </pre>
            </figure>
          );
        }

        case "hr":
          return (
            <hr
              key={key}
              className="my-12 border-0 border-t border-paper-line"
            />
          );

        default:
          return null;
      }
    });

  return <div className="insights-prose">{renderBlocks(tokens, "b")}</div>;
}
