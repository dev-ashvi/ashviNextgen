import React from "react";
import Link from "next/link";
import { marked, type Token, type Tokens } from "marked";
import {
  parseInlineAnnotations,
  type EvidenceStandard,
} from "@/lib/insights/evidence";
import {
  isExternalHref,
  sanitizeAssetPath,
  sanitizeHref,
} from "@/lib/insights/sanitize";
import type {
  ComparisonV2Data,
  InsightReference,
  StructuredBlocksRegistry,
} from "@/lib/insights/types";
import {
  createHeadingIdAllocator,
  stripMarkdownText,
} from "@/lib/insights/utils";
import { ClaimVsObservedV2 } from "./ClaimVsObservedV2";
import { CollapsibleResearchSection } from "./CollapsibleResearchSection";
import { ComparisonMatrix } from "./ComparisonMatrix";
import { ComparisonTable } from "./ComparisonTable";
import { ConceptualFramework } from "./ConceptualFramework";
import { CopyablePromptBlock } from "./CopyablePromptBlock";
import { EditorialTimelineV2 } from "./EditorialTimelineV2";
import { EvidenceAnnotation } from "./EvidenceAnnotation";
import { EvidenceCoverageDiagram } from "./EvidenceCoverageDiagram";
import { EvidenceKeyBox } from "./EvidenceKeyBox";
import { HorizontalEvidenceChart } from "./HorizontalEvidenceChart";
import { IndiaStatusStripV2 } from "./IndiaStatusStripV2";
import { MilestoneTimeline } from "./MilestoneTimeline";
import {
  ObservationalScorecard,
  type ObservationalMeasure,
} from "./ObservationalScorecard";
import { PracticalScorecard } from "./PracticalScorecard";
import { ProductComparisonV2 } from "./ProductComparisonV2";
import { QuickPicksV2 } from "./QuickPicksV2";
import { QuickRecommendations } from "./QuickRecommendations";
import { ResearchFindings } from "./ResearchFindings";
import { SingleTestChartV2 } from "./SingleTestChartV2";
import { SourceRegisterV2 } from "./SourceRegisterV2";

type ArticleProseProps = {
  markdown: string;
  blocks: StructuredBlocksRegistry;
  references?: InsightReference[];
  comparisonV2?: ComparisonV2Data;
  evidenceStandard?: EvidenceStandard;
  evidenceLabels?: boolean;
  imageSizes?: Record<string, [number, number]>;
};

const CALLOUT_KINDS: Record<
  string,
  { label: string; border: string; bg: string; badge: string }
> = {
  FINDING: {
    label: "Key Finding",
    border: "border-l-signal",
    bg: "bg-signal/[0.04]",
    badge: "text-signal",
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
    border: "border-l-signal",
    bg: "bg-ashvi-white",
    badge: "text-signal",
  },
};

const BLOCK_EMBED_RE =
  /<!--\s*(?:block:(recommendations|comparison|findings|chart|timeline|framework|scorecard|table):([a-z0-9_-]+)|table:([a-z0-9_-]+))\s*-->/i;

const EXPLICIT_ANCHOR_SUFFIX_RE = /\s*\{#[A-Za-z0-9_-]+\}\s*$/;

function stripAnchorFromHeadingTokens(tokens: Token[] | undefined): Token[] {
  if (!tokens?.length) return [];
  const copy = tokens.map((t) => ({ ...t }));
  const last = copy[copy.length - 1];
  if (last && last.type === "text") {
    const t = last as Tokens.Text;
    t.text = t.text.replace(EXPLICIT_ANCHOR_SUFFIX_RE, "");
    if (t.tokens?.length) {
      t.tokens = stripAnchorFromHeadingTokens(t.tokens);
    }
  }
  return copy;
}

function renderAnnotatedText(
  text: string,
  refMap: Record<string, InsightReference>,
  evidenceStandard: EvidenceStandard | undefined,
  keyPrefix: string,
): React.ReactNode {
  const segments = parseInlineAnnotations(text, evidenceStandard);
  if (segments.length === 1 && segments[0].type === "text") {
    return text;
  }

  return segments.map((seg, idx) => {
    const key = `${keyPrefix}-seg-${idx}`;
    if (seg.type === "text") {
      return <React.Fragment key={key}>{seg.text}</React.Fragment>;
    }
    const validPairs = seg.pairs.filter(
      (p) => Boolean(p.category) || p.sourceIds.some((id) => Boolean(refMap[id])),
    );
    if (!validPairs.length) {
      return <React.Fragment key={key}>{seg.raw}</React.Fragment>;
    }
    return (
      <EvidenceAnnotation
        key={key}
        variant="inline"
        pairs={validPairs}
        references={refMap}
        evidenceStandard={evidenceStandard}
      />
    );
  });
}

function renderInline(
  tokens: Token[] | undefined,
  refMap: Record<string, InsightReference>,
  evidenceStandard: EvidenceStandard | undefined,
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
              {renderInline(t.tokens, refMap, evidenceStandard, key)}
            </React.Fragment>
          );
        }
        return (
          <React.Fragment key={key}>
            {renderAnnotatedText(t.text, refMap, evidenceStandard, key)}
          </React.Fragment>
        );
      }
      case "strong": {
        const t = token as Tokens.Strong;
        return (
          <strong key={key} className="font-semibold text-ink-900">
            {renderInline(t.tokens, refMap, evidenceStandard, key)}
          </strong>
        );
      }
      case "em": {
        const t = token as Tokens.Em;
        return (
          <em key={key} className="italic">
            {renderInline(t.tokens, refMap, evidenceStandard, key)}
          </em>
        );
      }
      case "del": {
        const t = token as Tokens.Del;
        return (
          <del key={key} className="text-mute line-through">
            {renderInline(t.tokens, refMap, evidenceStandard, key)}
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
        // Normalize Claude-local internal links (e.g. ARTICLE.md#tests, ./ARTICLE.md#sources)
        // to relative article anchors (#tests, #sources).
        const normalizedHref = t.href.replace(/^(?:\.\/)?ARTICLE\.md(#.+)$/i, "$1");
        const safeHref = sanitizeHref(normalizedHref);
        if (!safeHref) {
          return (
            <span key={key} className="text-ink/80">
              {renderInline(t.tokens, refMap, evidenceStandard, key)}
            </span>
          );
        }
        if (isExternalHref(safeHref)) {
          return (
            <a
              key={key}
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-baseline gap-0.5 font-medium text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-ink-900"
            >
              <span>{renderInline(t.tokens, refMap, evidenceStandard, key)}</span>
              <span aria-hidden="true" className="text-[0.82em] no-underline">
                ↗
              </span>
            </a>
          );
        }
        if (safeHref.startsWith("#")) {
          return (
            <a
              key={key}
              href={safeHref}
              className="font-medium text-signal underline decoration-signal/35 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-ink-900"
            >
              {renderInline(t.tokens, refMap, evidenceStandard, key)}
            </a>
          );
        }
        return (
          <Link
            key={key}
            href={safeHref}
            className="font-medium text-signal underline decoration-signal/35 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-ink-900"
          >
            {renderInline(t.tokens, refMap, evidenceStandard, key)}
          </Link>
        );
      }
      case "image": {
        const t = token as Tokens.Image;
        const safeSrc = sanitizeAssetPath(t.href);
        if (!safeSrc) return null;
        return (
          // eslint-disable-next-line @next/next/no-img-element -- article inline asset
          <img
            key={key}
            src={safeSrc}
            alt={t.text || ""}
            loading="lazy"
            decoding="async"
            className="my-4 block h-auto w-full rounded-xl border border-paper-line"
          />
        );
      }
      case "html":
        return null;
      default:
        return "raw" in token ? (
          <React.Fragment key={key}>{String(token.raw)}</React.Fragment>
        ) : null;
    }
  });
}

function parseDetails(
  token: Tokens.Blockquote,
): { title: string; bodyTokens: Token[] } | null {
  const first = token.tokens[0];
  if (!first || first.type !== "paragraph") return null;
  const match = (first as Tokens.Paragraph).text.match(
    /^\[!DETAILS\][ \t]+([^\n]+)(?:\n([\s\S]*))?$/,
  );
  if (!match) return null;
  const rest = match[2]?.trim();
  return {
    title: match[1].trim(),
    bodyTokens: [
      ...(rest ? marked.lexer(rest, { gfm: true }) : []),
      ...token.tokens.slice(1),
    ],
  };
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

function isEvidenceKeyBlockquote(token: Tokens.Blockquote): boolean {
  const first = token.tokens[0];
  if (!first || first.type !== "paragraph") return false;
  return /^\*\*How to read this guide\./i.test((first as Tokens.Paragraph).text);
}

/**
 * Pure React Server Component Markdown renderer for AshviTech Insights.
 * - Sanitizes all URLs and image paths against strict allowlists.
 * - Strips arbitrary raw HTML; parses only schema-driven block embed directives.
 * - Strips explicit `{#id}` anchors from visible heading text while assigning
 *   exact stable HTML IDs.
 * - When `comparisonV2` is provided, deterministically mounts K3–K14 components
 *   directly from `comparison.json` and `evidence-standard.json` without duplicating
 *   or editing `ARTICLE.md`.
 */
export function ArticleProse({
  markdown,
  blocks,
  references = [],
  comparisonV2,
  evidenceStandard,
  evidenceLabels,
  imageSizes,
}: ArticleProseProps) {
  const quietEvidence = evidenceLabels === false;
  const tokens = marked.lexer(markdown, { gfm: true });
  const allocHeadingId = createHeadingIdAllocator();
  const refMap: Record<string, InsightReference> = {};
  for (const ref of references) refMap[ref.id] = ref;

  // Track active section anchor so v2 structured data components mount in place
  let currentSection = "";
  let threeQuestionsTableIndex = 0;
  let renderedSourceRegister = false;

  // Legacy anchor aliases preserved so pre-V4 shared links keep landing cleanly
  const LEGACY_ANCHOR_ALIASES: Record<string, string[]> = {
    "quick-picks": ["when-to-use-each"],
    "what-it-means": ["why-now"],
    "what-the-evidence-tells-us": ["limitations"],
  };

  const renderBlocks = (list: Token[], prefix: string): React.ReactNode =>
    list.map((token, idx) => {
      const key = `${prefix}-${idx}`;

      switch (token.type) {
        case "space":
          return null;

        case "html": {
          const t = token as Tokens.HTML;
          const match = t.text.match(BLOCK_EMBED_RE);
          if (!match) return null;

          const kind = (match[1] ?? "table").toLowerCase();
          const id = match[2] ?? match[3];

          switch (kind) {
            case "recommendations": {
              const b = blocks.recommendations[id];
              return b ? (
                <QuickRecommendations key={key} block={b} references={refMap} />
              ) : null;
            }
            case "comparison": {
              const b = blocks.comparisons[id];
              return b ? (
                <ComparisonMatrix key={key} block={b} references={refMap} />
              ) : null;
            }
            case "findings": {
              const b = blocks.findings[id];
              return b ? (
                <ResearchFindings key={key} block={b} references={refMap} />
              ) : null;
            }
            case "chart": {
              const b = blocks.charts[id];
              return b ? (
                <HorizontalEvidenceChart
                  key={key}
                  block={b}
                  references={refMap}
                />
              ) : null;
            }
            case "timeline": {
              const b = blocks.timelines[id];
              return b ? (
                <MilestoneTimeline key={key} block={b} references={refMap} />
              ) : null;
            }
            case "framework": {
              const b = blocks.frameworks[id];
              return b ? <ConceptualFramework key={key} block={b} /> : null;
            }
            case "scorecard": {
              const b = blocks.scorecards[id];
              return b ? (
                <PracticalScorecard key={key} block={b} references={refMap} />
              ) : null;
            }
            case "table": {
              const b = blocks.tables[id];
              return b ? <ComparisonTable key={key} table={b} /> : null;
            }
            default:
              return null;
          }
        }

        case "heading": {
          const t = token as Tokens.Heading;
          const hasExplicitAnchor = /\{#[a-z0-9-]+\}\s*$/i.test(t.text);
          const id =
            t.depth === 2 || t.depth === 3
              ? allocHeadingId(t.text).id
              : undefined;

          // Only advance currentSection on H2 or explicitly-anchored H3 sections so
          // unanchored subheadings (e.g. "### Ongoing responsibilities" inside #workflows)
          // keep their parent section context.
          if (id && (t.depth === 2 || hasExplicitAnchor)) {
            currentSection = id;
            if (id === "three-questions") {
              threeQuestionsTableIndex = 0;
            }
          }

          const displayTokens = stripAnchorFromHeadingTokens(t.tokens);
          const legacyAliases = id ? (LEGACY_ANCHOR_ALIASES[id] ?? []) : [];
          const aliasSpans = legacyAliases.map((alias) => (
            <span
              key={`${key}-alias-${alias}`}
              id={alias}
              className="scroll-anchor block h-0 w-0 overflow-hidden"
              aria-hidden="true"
            />
          ));

          if (t.depth === 2) {
            return (
              <React.Fragment key={key}>
                {aliasSpans}
                <h2
                  id={id}
                  className="scroll-anchor mt-14 mb-5 font-serif text-[clamp(1.6rem,1.25rem+1.1vw,2.15rem)] font-medium leading-[1.18] tracking-[-0.022em] text-ink-900 [font-variation-settings:'opsz'_48] first:mt-0"
                >
                  {renderInline(displayTokens, refMap, evidenceStandard, key)}
                </h2>
              </React.Fragment>
            );
          }
          if (t.depth === 3) {
            return (
              <React.Fragment key={key}>
                {aliasSpans}
                <h3
                  id={id}
                  className="scroll-anchor mt-10 mb-3.5 font-serif text-[clamp(1.25rem,1.1rem+0.55vw,1.5rem)] font-medium leading-[1.25] tracking-[-0.015em] text-ink-900"
                >
                  {renderInline(displayTokens, refMap, evidenceStandard, key)}
                </h3>
              </React.Fragment>
            );
          }
          return (
            <h4
              key={key}
              className="mt-8 mb-3 font-sans text-[15.5px] font-semibold tracking-[-0.01em] text-ink-900"
            >
              {renderInline(displayTokens, refMap, evidenceStandard, key)}
            </h4>
          );
        }

        case "paragraph": {
          const t = token as Tokens.Paragraph;
          if (t.tokens.length === 1 && t.tokens[0].type === "image") {
            const img = t.tokens[0] as Tokens.Image;
            const safeSrc = sanitizeAssetPath(img.href);
            if (!safeSrc) return null;
            return (
              <figure key={key} className="my-10">
                <div className="overflow-hidden rounded-xl border border-paper-line bg-ashvi-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- article figure asset */}
                  <img
                    src={safeSrc}
                    alt={img.text || ""}
                    width={imageSizes?.[safeSrc]?.[0]}
                    height={imageSizes?.[safeSrc]?.[1]}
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

          // K14 — Editorial closing pull quote at end of #start-safely
          if (
            comparisonV2 &&
            currentSection === "start-safely" &&
            t.text.startsWith("AI isn't only learning how to do the work.")
          ) {
            return (
              <blockquote
                key={key}
                className="my-10 border-y border-paper-line py-7 font-serif text-[clamp(1.25rem,1.08rem+0.55vw,1.55rem)] italic leading-[1.45] tracking-[-0.014em] text-ink-900"
              >
                {renderInline(t.tokens, refMap, evidenceStandard, key)}
              </blockquote>
            );
          }

          // Mount K13 SourceRegisterV2 right after the source register lead-in paragraph
          if (
            comparisonV2 &&
            currentSection === "sources" &&
            !renderedSourceRegister &&
            /source register/i.test(t.text)
          ) {
            renderedSourceRegister = true;
            return (
              <React.Fragment key={key}>
                <p className="my-5 text-[17px] leading-[1.78] text-ink/84 sm:text-[17.5px]">
                  {renderInline(t.tokens, refMap, evidenceStandard, key)}
                </p>
                <SourceRegisterV2 references={references} />
              </React.Fragment>
            );
          }

          // Prompt metadata header right above a copyable workflow / setup prompt
          const nextNonSpace = list
            .slice(idx + 1)
            .find((tok) => tok.type !== "space");
          if (
            nextNonSpace?.type === "code" &&
            !(nextNonSpace as Tokens.Code).lang &&
            currentSection === "workflows"
          ) {
            const parts = t.text.split(/\s*·\s*/);
            const title = stripMarkdownText(parts[0] ?? "");
            const cadence = stripMarkdownText(parts[1] ?? "");
            const bestWith = stripMarkdownText(parts[2] ?? "").replace(
              /^Best with:\s*/i,
              "",
            );
            const needs = stripMarkdownText(parts[3] ?? "").replace(
              /^Needs:\s*/i,
              "",
            );
            if (title && cadence && (bestWith || needs)) {
              const isOngoing = /ongoing/i.test(cadence);
              return (
                <div
                  key={key}
                  className="mt-8 mb-2 flex flex-col gap-1.5 border-t border-paper-line/80 pt-5 first:border-t-0 first:pt-0"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-[19px] font-medium leading-snug text-ink-900">
                      {title}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${
                        isOngoing
                          ? "border-signal/30 bg-signal/[0.08] text-signal"
                          : "border-paper-line bg-paper-tint/80 text-mute"
                      }`}
                    >
                      {cadence}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] leading-[1.5] text-ink/78">
                    {bestWith ? (
                      <span>
                        <strong className="font-medium text-ink-900">
                          Best with:
                        </strong>{" "}
                        {bestWith}
                      </span>
                    ) : null}
                    {needs ? (
                      <span>
                        <strong className="font-medium text-ink-900">
                          Needs:
                        </strong>{" "}
                        {needs}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            }
          }

          if (
            nextNonSpace?.type === "code" &&
            !(nextNonSpace as Tokens.Code).lang &&
            currentSection === "first-agent"
          ) {
            return (
              <p
                key={key}
                className="mt-6 mb-1.5 text-[16.5px] leading-[1.72] text-ink/84 sm:text-[17px]"
              >
                {renderInline(t.tokens, refMap, evidenceStandard, key)}
              </p>
            );
          }

          return (
            <p
              key={key}
              className="my-5 text-[17px] leading-[1.78] text-ink/84 sm:text-[17.5px]"
            >
              {renderInline(t.tokens, refMap, evidenceStandard, key)}
            </p>
          );
        }

        case "blockquote": {
          const t = token as Tokens.Blockquote;

          // K3 — Evidence Key Box rendered dynamically from evidence-standard.json
          if (comparisonV2 && evidenceStandard && isEvidenceKeyBlockquote(t)) {
            if (quietEvidence) return null;
            return <EvidenceKeyBox key={key} standard={evidenceStandard} />;
          }

          // `> [!DETAILS] Title` becomes a collapsed block, so depth stays available
          // without crowding the main reading path.
          const details = parseDetails(t);
          if (details) {
            return (
              <CollapsibleResearchSection key={key} title={details.title} matchHashes={[]}>
                {renderBlocks(details.bodyTokens, `${key}-details`)}
              </CollapsibleResearchSection>
            );
          }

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
              className="my-9 border-l-2 border-signal pl-6 font-serif text-[1.2rem] italic leading-[1.55] text-ink-900 sm:text-[1.3rem] [&>p]:my-2 [&>p]:font-serif [&>p]:text-inherit [&>p]:leading-inherit"
            >
              {renderBlocks(t.tokens, `${key}-bq`)}
            </blockquote>
          );
        }

        case "list": {
          const t = token as Tokens.List;
          const ListTag = t.ordered ? "ol" : "ul";

          // K11 — Verdict callout styling for #what-the-evidence-tells-us
          const isVerdictList =
            Boolean(comparisonV2) &&
            currentSection === "what-the-evidence-tells-us";

          const listElement = (
            <ListTag
              className={`my-6 space-y-2.5 pl-6 text-[17px] leading-[1.75] text-ink/84 sm:text-[17.5px] ${
                t.ordered
                  ? "list-decimal marker:font-mono marker:text-[13px] marker:text-signal"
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
                            ? renderInline(
                                st.tokens,
                                refMap,
                                evidenceStandard,
                                `${key}-li-${iIdx}-${sIdx}`,
                              )
                            : renderAnnotatedText(
                                st.text,
                                refMap,
                                evidenceStandard,
                                `${key}-li-${iIdx}-${sIdx}`,
                              )}
                        </React.Fragment>
                      );
                    }
                    if (sub.type === "paragraph") {
                      const sp = sub as Tokens.Paragraph;
                      return (
                        <React.Fragment key={`${key}-li-${iIdx}-${sIdx}`}>
                          {renderInline(
                            sp.tokens,
                            refMap,
                            evidenceStandard,
                            `${key}-li-${iIdx}-${sIdx}`,
                          )}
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

          if (isVerdictList) {
            return (
              <aside
                key={key}
                aria-label="What the evidence tells us"
                className="my-7 rounded-xl border border-paper-line border-l-[3px] border-l-signal bg-ashvi-white px-5 py-4 sm:px-7 sm:py-5 [&>ul]:my-1"
              >
                {listElement}
              </aside>
            );
          }

          // K8 — Mount single-test coverage chart from comparison.json → test_findings[*].chart
          if (comparisonV2 && currentSection === "tests" && t.ordered) {
            const chartFinding = comparisonV2.test_findings.find((f) =>
              Boolean(f.chart),
            );
            return (
              <React.Fragment key={key}>
                {listElement}
                <SingleTestChartV2
                  finding={chartFinding}
                  references={refMap}
                  evidenceStandard={evidenceStandard}
                />
              </React.Fragment>
            );
          }

          return <React.Fragment key={key}>{listElement}</React.Fragment>;
        }

        case "table": {
          const t = token as Tokens.Table;

          if (comparisonV2) {
            // K4 — Quick Picks (wide research component)
            if (currentSection === "quick-picks" && comparisonV2.picks.length) {
              return (
                <div key={key} className="insights-wide">
                  <QuickPicksV2
                    picks={comparisonV2.picks}
                    products={comparisonV2.products}
                    references={refMap}
                    evidenceStandard={evidenceStandard}
                    quietEvidence={quietEvidence}
                  />
                </div>
              );
            }

            // K6 — Evidence Coverage Diagram (second table inside #three-questions)
            if (currentSection === "three-questions") {
              threeQuestionsTableIndex += 1;
              if (
                threeQuestionsTableIndex === 2 &&
                comparisonV2.test_coverage.length
              ) {
                const fallbackColumns = t.header.map((c) =>
                  stripMarkdownText(c.text),
                );
                const fallbackRows = t.rows.map((r) =>
                  r.map((c) => stripMarkdownText(c.text)),
                );
                const coverageBody = (
                  <>
                    <EvidenceCoverageDiagram
                      rows={comparisonV2.test_coverage}
                      coverageNote={comparisonV2.coverage_note ?? ""}
                      references={refMap}
                    />
                    <details className="my-4 rounded-xl border border-paper-line bg-ashvi-white px-5 py-3.5">
                      <summary className="cursor-pointer font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
                        View full text table of test coverage
                      </summary>
                      <ComparisonTable
                        table={{
                          id: "coverage-text-table",
                          columns: fallbackColumns,
                          rows: fallbackRows,
                        }}
                      />
                    </details>
                  </>
                );
                if (quietEvidence) {
                  return (
                    <div key={key} className="insights-wide">
                      <CollapsibleResearchSection
                        title="How independent tests measured these three questions"
                        subtitle="Optional research coverage map — expand to inspect what each of the six public tests checked."
                      >
                        {coverageBody}
                      </CollapsibleResearchSection>
                    </div>
                  );
                }
                return (
                  <div key={key} className="insights-wide">
                    {coverageBody}
                  </div>
                );
              }
            }

            // K9 — Timeline
            if (currentSection === "why-now" && comparisonV2.timeline.length) {
              return (
                <EditorialTimelineV2
                  key={key}
                  items={comparisonV2.timeline}
                  references={refMap}
                  evidenceStandard={evidenceStandard}
                />
              );
            }

            // K5 — Product comparison (wide research component)
            // In practical-guide mode (quietEvidence), render V4's simplified Side-by-Side
            // Markdown table directly (with 6 mobile product cards linked to #products)
            // rather than the older research-heavy comparison.json matrix.
            if (currentSection === "compare" && comparisonV2.products.length) {
              if (quietEvidence) {
                const productCols = t.header.slice(1).map((cell) => {
                  const name = stripMarkdownText(cell.text);
                  const anchorMap: Record<string, string> = {
                    dots: "#dots-from-openai",
                    "claude duet": "#claude-duet-from-anthropic",
                    "gemini agent": "#gemini-agent-from-google",
                    muse: "#muse-from-meta",
                    "grok bot": "#grok-bot-from-xai",
                    instinct: "#instinct-a-start-up",
                  };
                  return {
                    name,
                    href: anchorMap[name.toLowerCase()] ?? "#products",
                  };
                });

                return (
                  <figure key={key} className="insights-wide my-8">
                    {/* Mobile (< 768px): 6 product cards */}
                    <div className="space-y-3 md:hidden">
                      {productCols.map((prod, pIdx) => (
                        <article
                          key={`${key}-cmp-m-${pIdx}`}
                          className="rounded-xl border border-paper-line bg-ashvi-white p-4"
                        >
                          <h4 className="font-serif text-[18px] font-medium leading-snug text-signal">
                            <a
                              href={prod.href}
                              className="underline decoration-signal/35 underline-offset-4 hover:text-ink-900"
                            >
                              {prod.name}
                            </a>
                          </h4>
                          <dl className="mt-3 space-y-2.5 border-t border-paper-line/80 pt-3">
                            {t.rows.map((row, rIdx) => (
                              <div key={`${key}-cmp-m-${pIdx}-${rIdx}`}>
                                <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-mute">
                                  {stripMarkdownText(row[0]?.text ?? "")}
                                </dt>
                                <dd className="mt-0.5 text-[14px] leading-[1.52] text-ink/88">
                                  {renderInline(
                                    row[pIdx + 1]?.tokens,
                                    refMap,
                                    evidenceStandard,
                                    `${key}-cmp-mv-${pIdx}-${rIdx}`,
                                  )}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </article>
                      ))}
                    </div>

                    {/* Desktop (≥ 768px): simplified V4 side-by-side table */}
                    <div className="hidden overflow-x-auto rounded-xl border border-paper-line bg-ashvi-white md:block">
                      <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px] leading-[1.52]">
                        <thead>
                          <tr className="border-b border-paper-line bg-paper">
                            <th
                              scope="col"
                              className="w-[15%] px-4 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
                            >
                              <span className="sr-only">Attribute</span>
                            </th>
                            {productCols.map((prod, pIdx) => (
                              <th
                                key={`${key}-cmp-th-${pIdx}`}
                                scope="col"
                                className="px-3.5 py-3 font-serif text-[15.5px] font-medium text-signal"
                              >
                                <a
                                  href={prod.href}
                                  className="underline decoration-signal/35 underline-offset-4 hover:text-ink-900"
                                >
                                  {prod.name}
                                </a>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-paper-line">
                          {t.rows.map((row, rIdx) => (
                            <tr
                              key={`${key}-cmp-tr-${rIdx}`}
                              className="align-top transition-colors hover:bg-paper/50"
                            >
                              <th
                                scope="row"
                                className="px-4 py-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-mute"
                              >
                                {stripMarkdownText(row[0]?.text ?? "")}
                              </th>
                              {row.slice(1).map((cell, cIdx) => (
                                <td
                                  key={`${key}-cmp-td-${rIdx}-${cIdx}`}
                                  className="px-3.5 py-3 text-ink/86"
                                >
                                  {renderInline(
                                    cell.tokens,
                                    refMap,
                                    evidenceStandard,
                                    `${key}-cmp-v-${rIdx}-${cIdx}`,
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </figure>
                );
              }
              return (
                <ProductComparisonV2
                  key={key}
                  products={comparisonV2.products}
                  unresolvedMarker={comparisonV2.unresolved_marker}
                  references={refMap}
                  evidenceStandard={evidenceStandard}
                  quietEvidence={quietEvidence}
                />
              );
            }

            // K7 — Claim vs Observed (wide research component)
            if (currentSection === "approval" && comparisonV2.products.length) {
              return (
                <div key={key} className="insights-wide">
                  <ClaimVsObservedV2
                    products={comparisonV2.products}
                    references={refMap}
                    evidenceStandard={evidenceStandard}
                    quietEvidence={quietEvidence}
                  />
                </div>
              );
            }

            // K10 — India status strip (wide research component)
            if (currentSection === "india" && comparisonV2.products.length) {
              return (
                <div key={key} className="insights-wide">
                  <IndiaStatusStripV2
                    products={comparisonV2.products}
                    unresolvedMarker={comparisonV2.unresolved_marker}
                    references={refMap}
                    evidenceStandard={evidenceStandard}
                    quietEvidence={quietEvidence}
                  />
                </div>
              );
            }

            // K12 — Observational scorecard (6 measures in V4, 7 in Rev 2.1)
            if (currentSection === "start-safely") {
              const measures: ObservationalMeasure[] = t.rows.map((row) => ({
                measure: stripMarkdownText(row[0]?.text ?? ""),
                whatToCount: stripMarkdownText(row[1]?.text ?? ""),
                whatItTellsYou: stripMarkdownText(row[2]?.text ?? ""),
              }));
              return (
                <ObservationalScorecard key={key} measures={measures} />
              );
            }
          }

          // Rich Markdown table (preserves clickable links & bold formatting,
          // and switches to stacked mobile cards for wide 4+ column tables like #first-agent)
          const colHeaders = t.header.map((cell) => stripMarkdownText(cell.text));
          const isWideTable = colHeaders.length >= 4;

          return (
            <figure
              key={key}
              className={`my-8 ${isWideTable ? "insights-wide" : ""}`}
            >
              {isWideTable ? (
                <div className="space-y-3 md:hidden">
                  {t.rows.map((row, rIdx) => (
                    <article
                      key={`${key}-mcard-${rIdx}`}
                      className="rounded-xl border border-paper-line bg-ashvi-white p-4"
                    >
                      <h4 className="font-serif text-[17px] font-medium leading-snug text-ink-900">
                        {renderInline(
                          row[0]?.tokens,
                          refMap,
                          evidenceStandard,
                          `${key}-mc-${rIdx}-0`,
                        )}
                      </h4>
                      <dl className="mt-3 space-y-2.5 border-t border-paper-line/80 pt-3">
                        {row.slice(1).map((cell, cOffset) => (
                          <div key={`${key}-mc-${rIdx}-${cOffset + 1}`}>
                            <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-mute">
                              {colHeaders[cOffset + 1]}
                            </dt>
                            <dd className="mt-0.5 text-[13.5px] leading-[1.55] text-ink/88">
                              {renderInline(
                                cell.tokens,
                                refMap,
                                evidenceStandard,
                                `${key}-mcv-${rIdx}-${cOffset + 1}`,
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  ))}
                </div>
              ) : null}

              <div
                className={`overflow-x-auto rounded-xl border border-paper-line bg-ashvi-white ${
                  isWideTable ? "hidden md:block" : "block"
                }`}
              >
                <table className="w-full min-w-[480px] border-collapse text-left text-[13.5px] leading-[1.55]">
                  <thead>
                    <tr className="border-b border-paper-line bg-paper-tint/70">
                      {t.header.map((cell, cIdx) => (
                        <th
                          key={`${key}-th-${cIdx}`}
                          scope="col"
                          className="px-4 py-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-900"
                        >
                          {renderInline(
                            cell.tokens,
                            refMap,
                            evidenceStandard,
                            `${key}-th-${cIdx}`,
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-line/80">
                    {t.rows.map((row, rIdx) => (
                      <tr
                        key={`${key}-tr-${rIdx}`}
                        className="align-top transition-colors hover:bg-paper-tint/35"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={`${key}-td-${rIdx}-${cIdx}`}
                            className={`px-4 py-3 ${
                              cIdx === 0
                                ? "font-medium text-ink-900"
                                : "text-ink/84"
                            }`}
                          >
                            {renderInline(
                              cell.tokens,
                              refMap,
                              evidenceStandard,
                              `${key}-td-${rIdx}-${cIdx}`,
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </figure>
          );
        }

        case "code": {
          const t = token as Tokens.Code;
          // Plain prompt blocks in #workflows and #first-agent render as readable,
          // wrapping, one-tap copyable prompt cards on Paper
          if (!t.lang) {
            return (
              <CopyablePromptBlock
                key={key}
                text={t.text}
                label={
                  currentSection === "first-agent"
                    ? "Approval rule — copy & paste"
                    : "Prompt — copy & paste"
                }
              />
            );
          }
          return (
            <figure
              key={key}
              className="my-8 overflow-hidden rounded-xl border border-ink-900/15 bg-ink-900 text-ashvi-cloud"
            >
              <div className="border-b border-white/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">
                {t.lang}
              </div>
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

  // In practical-guide mode (evidenceLabels: false), move #research (tests, benchmark chart,
  // limitations) and #sources (source register) into collapsible disclosures out of the
  // primary reading flow while preserving deep-link auto-expansion.
  if (quietEvidence) {
    const getH2Anchor = (tok: Token): string | null => {
      if (tok.type !== "heading" || (tok as Tokens.Heading).depth !== 2) {
        return null;
      }
      const m = (tok as Tokens.Heading).text.match(/\{#([a-z0-9-]+)\}\s*$/i);
      return m ? m[1].toLowerCase() : null;
    };

    const researchIdx = tokens.findIndex((tok) => getH2Anchor(tok) === "research");
    const sourcesIdx = tokens.findIndex((tok) => getH2Anchor(tok) === "sources");
    const changelogIdx = tokens.findIndex(
      (tok) => getH2Anchor(tok) === "changelog",
    );

    if (researchIdx !== -1) {
      const researchEnd =
        sourcesIdx !== -1
          ? sourcesIdx
          : changelogIdx !== -1
            ? changelogIdx
            : tokens.length;
      const sourcesEnd =
        changelogIdx !== -1 ? changelogIdx : tokens.length;

      // Trim any trailing <hr> right before #research so we don't stack a rule above the disclosure
      let primaryEnd = researchIdx;
      while (
        primaryEnd > 0 &&
        (tokens[primaryEnd - 1].type === "space" ||
          tokens[primaryEnd - 1].type === "hr")
      ) {
        primaryEnd -= 1;
      }

      const primaryTokens = tokens.slice(0, primaryEnd);
      const researchTokens = tokens.slice(researchIdx + 1, researchEnd);
      const sourcesTokens =
        sourcesIdx !== -1 ? tokens.slice(sourcesIdx + 1, sourcesEnd) : [];
      const trailingTokens =
        changelogIdx !== -1 ? tokens.slice(changelogIdx) : [];

      const primaryNodes = renderBlocks(primaryTokens, "primary");

      currentSection = "research";
      const researchNodes = renderBlocks(researchTokens, "research");

      currentSection = "sources";
      const sourcesNodes = sourcesTokens.length
        ? renderBlocks(sourcesTokens, "sources")
        : null;

      const trailingNodes = trailingTokens.length
        ? renderBlocks(trailingTokens, "trailing")
        : null;

      return (
        <div className="insights-prose">
          {primaryNodes}

          <CollapsibleResearchSection
            id="research"
            title="Research notes, tests & evidence limits"
            subtitle="Optional — you don't need any of this to use the guide. Expand for the six independent tests, benchmark chart, and what the evidence can't prove."
            matchHashes={[
              "research",
              "tests",
              "what-the-evidence-tells-us",
              "limitations",
            ]}
          >
            {researchNodes}
          </CollapsibleResearchSection>

          {sourcesNodes ? (
            <CollapsibleResearchSection
              id="sources"
              title="Sources & disclosure"
              subtitle="Every company page, independent test, and report cited in this guide, with dates and sponsorship notes."
              matchHashes={["sources", "source-*"]}
            >
              {sourcesNodes}
            </CollapsibleResearchSection>
          ) : null}

          {trailingNodes}
        </div>
      );
    }
  }

  return <div className="insights-prose">{renderBlocks(tokens, "b")}</div>;
}
