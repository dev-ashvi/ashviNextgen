/**
 * AshviTech Insights — Evidence Taxonomy & Inline Notation Parser
 *
 * Separates evidence classification (epistemic type) from source citations
 * (bibliographic provenance). Both can attach independently or together to
 * the same claim, with multiple sources and multiple evidence types supported.
 */

export type CoreEvidenceCategory =
  | "primary-source"
  | "company-claim"
  | "reported"
  | "independent-test"
  | "individual-experience"
  | "sources-disagree"
  | "our-analysis"
  | "ashvitech-experiment";

/** Extensible so future editorial evidence categories can register cleanly. */
export type EvidenceCategoryId = CoreEvidenceCategory | (string & {});

export type EvidenceCategoryDefinition = {
  id: CoreEvidenceCategory;
  label: string;
  shortLabel: string;
  code: string;
  description: string;
  /** Subtle monochrome/hairline emphasis tier; avoids rainbow badge clutter. */
  tone: "primary" | "neutral" | "contested" | "analysis";
};

export const EVIDENCE_CATEGORIES: Record<
  CoreEvidenceCategory,
  EvidenceCategoryDefinition
> = {
  "primary-source": {
    id: "primary-source",
    label: "Primary source",
    shortLabel: "Primary",
    code: "PS",
    description:
      "Directly verified from original documentation, specifications, research papers, codebases, or official filings.",
    tone: "primary",
  },
  "company-claim": {
    id: "company-claim",
    label: "Company claim",
    shortLabel: "Claim",
    code: "CC",
    description:
      "Statement, capability, or benchmark asserted by a vendor or product team without independent verification.",
    tone: "neutral",
  },
  reported: {
    id: "reported",
    label: "Reported",
    shortLabel: "Reported",
    code: "RP",
    description:
      "Information reported by secondary technical press, analysts, or industry publications.",
    tone: "neutral",
  },
  "independent-test": {
    id: "independent-test",
    label: "Independent test",
    shortLabel: "Independent",
    code: "IT",
    description:
      "Findings from a third-party benchmark, security audit, or reproducible external evaluation.",
    tone: "primary",
  },
  "individual-experience": {
    id: "individual-experience",
    label: "Individual experience",
    shortLabel: "Field",
    code: "IE",
    description:
      "Practitioner accounts, operator reports, or qualitative field observations that may vary across contexts.",
    tone: "neutral",
  },
  "sources-disagree": {
    id: "sources-disagree",
    label: "Sources disagree",
    shortLabel: "Disputed",
    code: "SD",
    description:
      "Credible sources conflict or report materially different outcomes; read linked citations for both sides.",
    tone: "contested",
  },
  "our-analysis": {
    id: "our-analysis",
    label: "Our analysis",
    shortLabel: "Analysis",
    code: "OA",
    description:
      "AshviTech's original architectural synthesis, trade-off framing, or editorial judgment based on cited inputs.",
    tone: "analysis",
  },
  "ashvitech-experiment": {
    id: "ashvitech-experiment",
    label: "AshviTech experiment",
    shortLabel: "Experiment",
    code: "AE",
    description:
      "First-party empirical testing or reproducible system evaluation conducted directly by AshviTech.",
    tone: "primary",
  },
};

export const EVIDENCE_CATEGORY_ORDER: CoreEvidenceCategory[] = [
  "primary-source",
  "independent-test",
  "ashvitech-experiment",
  "company-claim",
  "reported",
  "individual-experience",
  "sources-disagree",
  "our-analysis",
];

const EVIDENCE_ALIASES: Record<string, CoreEvidenceCategory> = {
  "primary source": "primary-source",
  "primary-source": "primary-source",
  primary: "primary-source",
  "company claim": "company-claim",
  "company-claim": "company-claim",
  vendor: "company-claim",
  reported: "reported",
  "independent test": "independent-test",
  "independent-test": "independent-test",
  "individual experience": "individual-experience",
  "individual-experience": "individual-experience",
  "sources disagree": "sources-disagree",
  "sources-disagree": "sources-disagree",
  disputed: "sources-disagree",
  "our analysis": "our-analysis",
  "our-analysis": "our-analysis",
  analysis: "our-analysis",
  "ashvitech experiment": "ashvitech-experiment",
  "ashvitech-experiment": "ashvitech-experiment",
};

export function normalizeEvidenceCategory(
  raw: string,
): CoreEvidenceCategory | null {
  const key = raw.trim().toLowerCase().replace(/\s+/g, " ");
  return EVIDENCE_ALIASES[key] ?? null;
}

export function isKnownEvidenceCategory(raw: string): boolean {
  return normalizeEvidenceCategory(raw) !== null;
}

export function getEvidenceDefinition(
  id: string,
): EvidenceCategoryDefinition | null {
  const normalized = normalizeEvidenceCategory(id);
  return normalized ? EVIDENCE_CATEGORIES[normalized] : null;
}

export type InlineEvidenceSegment =
  | { type: "text"; text: string }
  | {
      type: "annotation";
      raw: string;
      sourceIds: string[];
      evidenceIds: CoreEvidenceCategory[];
      unknownEvidenceIds: string[];
    };

/**
 * Parses inline evidence and citation notation in Markdown text.
 *
 * Supported syntaxes (all valid, combinable on the same claim):
 * 1. Combined:      `[S1, S2 | primary-source, independent-test]`
 * 2. Citations:     `[S1]`, `[S1, S2]`, `[1]`, `[1, 2]`
 * 3. Evidence only: `{ev:our-analysis}` or `{ev:company-claim, sources-disagree}`
 *
 * Adjacent citations and evidence tags (e.g. `[S1, S2] {ev:primary-source, reported}`)
 * are automatically merged into a single clean annotation attached to the claim.
 */
const TOKEN_RE =
  /(\[(?:S?\d+(?:\s*,\s*S?\d+)*)(?:\s*\|\s*[^\]|]+)?\]|\{ev:[^}]+\})/g;

function parseSourceList(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^S?\d+$/.test(s));
}

function parseEvidenceList(raw: string): {
  known: CoreEvidenceCategory[];
  unknown: string[];
} {
  const known: CoreEvidenceCategory[] = [];
  const unknown: string[] = [];
  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const norm = normalizeEvidenceCategory(trimmed);
    if (norm) {
      if (!known.includes(norm)) known.push(norm);
    } else {
      unknown.push(trimmed);
    }
  }
  return { known, unknown };
}

export function parseInlineAnnotations(text: string): InlineEvidenceSegment[] {
  if (!text.includes("[") && !text.includes("{ev:")) {
    return [{ type: "text", text }];
  }

  const rawSegments: InlineEvidenceSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(TOKEN_RE)) {
    const idx = match.index ?? 0;
    const token = match[0];

    if (idx > lastIndex) {
      rawSegments.push({ type: "text", text: text.slice(lastIndex, idx) });
    }

    if (token.startsWith("{ev:")) {
      const inner = token.slice(4, -1);
      const { known, unknown } = parseEvidenceList(inner);
      rawSegments.push({
        type: "annotation",
        raw: token,
        sourceIds: [],
        evidenceIds: known,
        unknownEvidenceIds: unknown,
      });
    } else {
      const inner = token.slice(1, -1);
      const pipeIdx = inner.indexOf("|");
      if (pipeIdx !== -1) {
        const srcPart = inner.slice(0, pipeIdx);
        const evPart = inner.slice(pipeIdx + 1);
        const sourceIds = parseSourceList(srcPart);
        const { known, unknown } = parseEvidenceList(evPart);
        rawSegments.push({
          type: "annotation",
          raw: token,
          sourceIds,
          evidenceIds: known,
          unknownEvidenceIds: unknown,
        });
      } else {
        const sourceIds = parseSourceList(inner);
        rawSegments.push({
          type: "annotation",
          raw: token,
          sourceIds,
          evidenceIds: [],
          unknownEvidenceIds: [],
        });
      }
    }

    lastIndex = idx + token.length;
  }

  if (lastIndex < text.length) {
    rawSegments.push({ type: "text", text: text.slice(lastIndex) });
  }

  // Merge immediately adjacent annotations separated only by optional whitespace
  // e.g. `[S1] {ev:primary-source}` → single annotation with both source & evidence
  const merged: InlineEvidenceSegment[] = [];
  for (let i = 0; i < rawSegments.length; i++) {
    const current = rawSegments[i];
    if (
      current.type === "text" &&
      /^\s*$/.test(current.text) &&
      merged.length > 0 &&
      merged[merged.length - 1].type === "annotation" &&
      i + 1 < rawSegments.length &&
      rawSegments[i + 1].type === "annotation"
    ) {
      continue;
    }

    if (
      current.type === "annotation" &&
      merged.length > 0 &&
      merged[merged.length - 1].type === "annotation"
    ) {
      const prev = merged[merged.length - 1] as Extract<
        InlineEvidenceSegment,
        { type: "annotation" }
      >;
      for (const s of current.sourceIds) {
        if (!prev.sourceIds.includes(s)) prev.sourceIds.push(s);
      }
      for (const e of current.evidenceIds) {
        if (!prev.evidenceIds.includes(e)) prev.evidenceIds.push(e);
      }
      for (const u of current.unknownEvidenceIds) {
        if (!prev.unknownEvidenceIds.includes(u)) prev.unknownEvidenceIds.push(u);
      }
      prev.raw = `${prev.raw} ${current.raw}`;
      continue;
    }

    merged.push(current);
  }

  return merged;
}
