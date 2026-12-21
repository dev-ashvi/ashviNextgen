/**
 * AshviTech Insights — Evidence Standard & Inline Tag Parser
 *
 * Reads active categories and explanations from `evidence-standard.json`.
 * Reserved categories with `active: false` (e.g. `ashvitech_experiment`) are
 * disabled until editorial authorization activates them in the standard file.
 *
 * Supports Claude's canonical inline syntax:
 *   [Primary source · S09]
 *   [Independent test · T01–T06]
 *   [Primary source · S01, S03, S08, S09, S12; Reported · R24]
 *   [Our analysis]
 *   [Our analysis · T01–T06]
 *
 * And backwards-compatible `[S1 | primary-source]` / `{ev:...}` notation.
 */

export type EvidenceCategoryKey =
  | "primary"
  | "claim"
  | "reported"
  | "independent"
  | "individual"
  | "conflicting"
  | "analysis"
  | "ashvitech_experiment";

export type CoreEvidenceCategory =
  | "primary-source"
  | "company-claim"
  | "reported"
  | "independent-test"
  | "individual-experience"
  | "sources-disagree"
  | "our-analysis"
  | "ashvitech-experiment";

export type EvidenceStandardCategory = {
  key: string;
  label: string;
  active: boolean;
  explain: string;
  allowed_source_kinds: string[];
  requires_source: boolean;
};

export type EvidenceStandard = {
  standard: string;
  version: string;
  date: string;
  doc?: string;
  categories: EvidenceStandardCategory[];
  attributes?: Record<string, string[]>;
  tag_syntax?: {
    pattern: string;
    ids: string;
    example: string;
  };
  source_kinds?: Record<string, string>;
};

export type EvidenceCategoryDefinition = {
  id: CoreEvidenceCategory;
  key: EvidenceCategoryKey;
  label: string;
  shortLabel: string;
  code: string;
  active: boolean;
  description: string;
  tone: "neutral" | "contested" | "analysis";
};

/**
 * Default fallback mirror of `creative/editorial/evidence-standard.json` v1.1.
 * When a bundle ships `evidence-standard.json`, the adapter overrides labels,
 * explanations, and `active` flags directly from that file.
 */
export const EVIDENCE_CATEGORIES: Record<
  CoreEvidenceCategory,
  EvidenceCategoryDefinition
> = {
  "primary-source": {
    id: "primary-source",
    key: "primary",
    label: "Primary source",
    shortLabel: "Primary source",
    code: "PS",
    active: true,
    description:
      "We read it ourselves in the originating document on the date shown, such as a vendor's pricing page or changelog, a statute or a benchmark's published table.",
    tone: "neutral",
  },
  "company-claim": {
    id: "company-claim",
    key: "claim",
    label: "Company claim",
    shortLabel: "Company claim",
    code: "CC",
    active: true,
    description:
      "The company's own description of what its product does or how it behaves. Not verified by AshviTech.",
    tone: "neutral",
  },
  reported: {
    id: "reported",
    key: "reported",
    label: "Reported",
    shortLabel: "Reported",
    code: "RP",
    active: true,
    description:
      "From news coverage or a secondary write-up; not confirmed at the original source.",
    tone: "neutral",
  },
  "independent-test": {
    id: "independent-test",
    key: "independent",
    label: "Independent test",
    shortLabel: "Independent test",
    code: "IT",
    active: true,
    description:
      "Seen in a named third party's hands-on evaluation with a described method and no disclosed commercial tie. AshviTech did not run it.",
    tone: "neutral",
  },
  "individual-experience": {
    id: "individual-experience",
    key: "individual",
    label: "Individual experience",
    shortLabel: "Individual experience",
    code: "IE",
    active: true,
    description:
      "One user's or reviewer's account, including sponsored early-access videos.",
    tone: "neutral",
  },
  "sources-disagree": {
    id: "sources-disagree",
    key: "conflicting",
    label: "Sources disagree",
    shortLabel: "Sources disagree",
    code: "SD",
    active: true,
    description:
      "Credible sources give different answers; we show the range and who said what.",
    tone: "contested",
  },
  "our-analysis": {
    id: "our-analysis",
    key: "analysis",
    label: "Our analysis",
    shortLabel: "Our analysis",
    code: "OA",
    active: true,
    description:
      "AshviTech's judgement, inference or recommendation from the evidence. Not a test result.",
    tone: "analysis",
  },
  "ashvitech-experiment": {
    id: "ashvitech-experiment",
    key: "ashvitech_experiment",
    label: "AshviTech experiment",
    shortLabel: "AshviTech experiment",
    code: "AE",
    active: false, // Reserved: disabled until editorial authorization activates it
    description:
      "Research AshviTech designed and ran, with a published method. Reserved: requires founder activation under section 1.1 of the standard.",
    tone: "neutral",
  },
};

export const EVIDENCE_CATEGORY_ORDER: CoreEvidenceCategory[] = [
  "primary-source",
  "company-claim",
  "reported",
  "independent-test",
  "individual-experience",
  "sources-disagree",
  "our-analysis",
];

const KEY_TO_CANONICAL: Record<string, CoreEvidenceCategory> = {
  primary: "primary-source",
  "primary source": "primary-source",
  "primary-source": "primary-source",
  claim: "company-claim",
  "company claim": "company-claim",
  "company-claim": "company-claim",
  reported: "reported",
  independent: "independent-test",
  "independent test": "independent-test",
  "independent-test": "independent-test",
  individual: "individual-experience",
  "individual experience": "individual-experience",
  "individual-experience": "individual-experience",
  conflicting: "sources-disagree",
  "sources disagree": "sources-disagree",
  "sources-disagree": "sources-disagree",
  analysis: "our-analysis",
  "our analysis": "our-analysis",
  "our-analysis": "our-analysis",
  ashvitech_experiment: "ashvitech-experiment",
  "ashvitech experiment": "ashvitech-experiment",
  "ashvitech-experiment": "ashvitech-experiment",
};

export function normalizeEvidenceCategory(
  raw: string,
): CoreEvidenceCategory | null {
  const key = raw.trim().toLowerCase().replace(/\s+/g, " ");
  return KEY_TO_CANONICAL[key] ?? null;
}

/**
 * Checks whether an evidence category is active under the given editorial standard.
 * Reserved categories (`active: false`, e.g. `ashvitech_experiment`) return false.
 */
export function isEvidenceCategoryActive(
  raw: string,
  standard?: EvidenceStandard,
): boolean {
  const canonical = normalizeEvidenceCategory(raw);
  if (!canonical) return false;
  if (standard?.categories?.length) {
    const def = EVIDENCE_CATEGORIES[canonical];
    const entry = standard.categories.find(
      (c) =>
        c.key.toLowerCase() === def.key ||
        c.label.toLowerCase() === def.label.toLowerCase(),
    );
    return Boolean(entry?.active);
  }
  return EVIDENCE_CATEGORIES[canonical].active;
}

/**
 * Builds a runtime category definition map directly from `evidence-standard.json`
 * so UI components never hardcode editorial copy or labels.
 */
export function buildEvidenceDefinitions(
  standard?: EvidenceStandard,
): Record<CoreEvidenceCategory, EvidenceCategoryDefinition> {
  const out = { ...EVIDENCE_CATEGORIES };
  if (!standard?.categories?.length) return out;

  for (const cat of standard.categories) {
    const canonical =
      normalizeEvidenceCategory(cat.key) ??
      normalizeEvidenceCategory(cat.label);
    if (!canonical) continue;
    out[canonical] = {
      ...out[canonical],
      label: cat.label,
      shortLabel: cat.label,
      active: Boolean(cat.active),
      description: cat.explain,
    };
  }
  return out;
}

/**
 * Expands source ID expressions including comma-separated lists and en-dash /
 * hyphen ranges like `T01–T06` → `["T01", "T02", "T03", "T04", "T05", "T06"]`.
 * Supports all editorial prefixes (`S`, `T`, `R`, `C`, etc.).
 */
export function expandSourceIds(raw: string): string[] {
  const result: string[] = [];
  const parts = raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    const rangeMatch = part.match(/^([A-Z])(\d+)\s*[–-]\s*([A-Z])?(\d+)$/);
    if (rangeMatch) {
      const prefix = rangeMatch[1];
      const endPrefix = rangeMatch[3] ?? prefix;
      if (prefix === endPrefix) {
        const start = parseInt(rangeMatch[2], 10);
        const end = parseInt(rangeMatch[4], 10);
        const width = Math.max(rangeMatch[2].length, rangeMatch[4].length);
        if (start <= end && end - start <= 50) {
          for (let n = start; n <= end; n++) {
            const id = `${prefix}${String(n).padStart(width, "0")}`;
            if (!result.includes(id)) result.push(id);
          }
          continue;
        }
      }
    }

    if (/^[A-Z]?\d+$/.test(part)) {
      if (!result.includes(part)) result.push(part);
    }
  }
  return result;
}

/**
 * Formats an array of source IDs back into compact range notation when
 * consecutive (e.g. `["T01","T02","T03","T04","T05","T06"]` → `"T01–T06"`).
 */
export function formatSourceIdsCompact(ids: string[]): string {
  if (ids.length <= 2) return ids.join(", ");
  const parsed = ids.map((id) => {
    const m = id.match(/^([A-Z])(\d+)$/);
    return m
      ? { id, prefix: m[1], num: parseInt(m[2], 10), width: m[2].length }
      : null;
  });
  if (parsed.some((p) => !p)) return ids.join(", ");

  const groups: string[] = [];
  let i = 0;
  while (i < parsed.length) {
    const start = parsed[i]!;
    let j = i;
    while (
      j + 1 < parsed.length &&
      parsed[j + 1]!.prefix === start.prefix &&
      parsed[j + 1]!.num === parsed[j]!.num + 1
    ) {
      j++;
    }
    if (j - i >= 2) {
      groups.push(`${start.id}–${parsed[j]!.id}`);
    } else {
      for (let k = i; k <= j; k++) groups.push(parsed[k]!.id);
    }
    i = j + 1;
  }
  return groups.join(", ");
}

export type InlineEvidencePair = {
  category: CoreEvidenceCategory;
  sourceIds: string[];
  displaySources: string;
};

export type InlineEvidenceSegment =
  | { type: "text"; text: string }
  | {
      type: "annotation";
      raw: string;
      pairs: InlineEvidencePair[];
      /** Flat union of all expanded source IDs across pairs */
      sourceIds: string[];
      /** Flat union of all evidence categories across pairs */
      evidenceIds: CoreEvidenceCategory[];
      unknownEvidenceIds: string[];
      inactiveEvidenceIds: string[];
    };

// Matches:
// 1. Claude canonical tags: `[Primary source · S09]`, `[Primary source · S01, S03; Reported · R24]`, `[Our analysis]`
// 2. Legacy pipe tags: `[S01, S02 | primary-source, independent-test]`
// 3. Legacy brace tags: `{ev:our-analysis}`
const EDITORIAL_LABEL_PATTERN =
  "(?:Primary source|Company claim|Reported|Independent test|Individual experience|Sources disagree|Our analysis|AshviTech experiment)";
const SOURCE_LIST_PATTERN =
  "[A-Z]?\\d+(?:\\s*[–-]\\s*[A-Z]?\\d+)?(?:\\s*,\\s*[A-Z]?\\d+(?:\\s*[–-]\\s*[A-Z]?\\d+)?)*";

const EDITORIAL_TAG_RE = new RegExp(
  `(\\[${EDITORIAL_LABEL_PATTERN}(?:\\s*·\\s*${SOURCE_LIST_PATTERN})?(?:\\s*;\\s*${EDITORIAL_LABEL_PATTERN}(?:\\s*·\\s*${SOURCE_LIST_PATTERN})?)*\\]|\\[(?:${SOURCE_LIST_PATTERN})(?:\\s*\\|\\s*[^\\]|]+)?\\]|\\{ev:[^}]+\\})`,
  "g",
);

export function parseInlineAnnotations(
  text: string,
  standard?: EvidenceStandard,
): InlineEvidenceSegment[] {
  if (!text.includes("[") && !text.includes("{ev:")) {
    return [{ type: "text", text }];
  }

  const rawSegments: InlineEvidenceSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(EDITORIAL_TAG_RE)) {
    const idx = match.index ?? 0;
    const token = match[0];

    // Do not match Markdown links like `[Our analysis](#section)`
    if (token.endsWith("]") && text[idx + token.length] === "(") {
      continue;
    }

    if (idx > lastIndex) {
      rawSegments.push({ type: "text", text: text.slice(lastIndex, idx) });
    }

    const pairs: InlineEvidencePair[] = [];
    const sourceIds: string[] = [];
    const evidenceIds: CoreEvidenceCategory[] = [];
    const unknownEvidenceIds: string[] = [];
    const inactiveEvidenceIds: string[] = [];

    const addPair = (
      rawLabel: string,
      rawSources?: string,
    ) => {
      const cat = normalizeEvidenceCategory(rawLabel);
      const ids = rawSources ? expandSourceIds(rawSources) : [];
      for (const id of ids) {
        if (!sourceIds.includes(id)) sourceIds.push(id);
      }

      if (!cat) {
        unknownEvidenceIds.push(rawLabel.trim());
        return;
      }

      if (!isEvidenceCategoryActive(cat, standard)) {
        inactiveEvidenceIds.push(rawLabel.trim());
        return;
      }

      if (!evidenceIds.includes(cat)) evidenceIds.push(cat);
      pairs.push({
        category: cat,
        sourceIds: ids,
        displaySources: rawSources?.trim() || formatSourceIdsCompact(ids),
      });
    };

    if (token.startsWith("{ev:")) {
      const inner = token.slice(4, -1);
      for (const label of inner.split(",")) {
        if (label.trim()) addPair(label);
      }
    } else {
      const inner = token.slice(1, -1);
      if (inner.includes("|")) {
        const [srcPart, evPart] = inner.split("|");
        for (const label of evPart.split(",")) {
          if (label.trim()) addPair(label, srcPart);
        }
      } else if (/^[A-Z]?\d+/.test(inner.trim())) {
        // Standalone source citation `[S01]` / `[T01–T06]`
        const ids = expandSourceIds(inner);
        for (const id of ids) {
          if (!sourceIds.includes(id)) sourceIds.push(id);
        }
      } else {
        // Claude canonical semicolon-separated pairs: `Label · IDs; Label · IDs`
        for (const segment of inner.split(";")) {
          const trimmed = segment.trim();
          if (!trimmed) continue;
          const dotIdx = trimmed.indexOf("·");
          if (dotIdx !== -1) {
            const label = trimmed.slice(0, dotIdx).trim();
            const srcs = trimmed.slice(dotIdx + 1).trim();
            addPair(label, srcs);
          } else {
            addPair(trimmed);
          }
        }
      }
    }

    rawSegments.push({
      type: "annotation",
      raw: token,
      pairs,
      sourceIds,
      evidenceIds,
      unknownEvidenceIds,
      inactiveEvidenceIds,
    });

    lastIndex = idx + token.length;
  }

  if (lastIndex < text.length) {
    rawSegments.push({ type: "text", text: text.slice(lastIndex) });
  }

  // Merge immediately adjacent annotations separated only by whitespace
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
      prev.pairs.push(...current.pairs);
      for (const s of current.sourceIds) {
        if (!prev.sourceIds.includes(s)) prev.sourceIds.push(s);
      }
      for (const e of current.evidenceIds) {
        if (!prev.evidenceIds.includes(e)) prev.evidenceIds.push(e);
      }
      for (const u of current.unknownEvidenceIds) {
        if (!prev.unknownEvidenceIds.includes(u)) prev.unknownEvidenceIds.push(u);
      }
      for (const inv of current.inactiveEvidenceIds) {
        if (!prev.inactiveEvidenceIds.includes(inv)) prev.inactiveEvidenceIds.push(inv);
      }
      prev.raw = `${prev.raw} ${current.raw}`;
      continue;
    }

    merged.push(current);
  }

  return merged;
}
