import type {
  CoreEvidenceCategory,
  EvidenceStandard,
} from "./evidence";

export const INSIGHTS_SCHEMA_VERSION = "1.0" as const;

/**
 * Simplified public-facing editorial categories.
 * Technical Research is represented via `category: "research"` with
 * `subtype: "technical-research"`.
 */
export type InsightCategory =
  | "research"
  | "guides"
  | "perspectives"
  | "transformation";

export type InsightSubtype =
  | "technical-research"
  | "empirical-study"
  | "practical-guide"
  | "playbook"
  | "architecture-guide"
  | "founder-essay"
  | "case-analysis"
  | (string & {});

export const INSIGHT_CATEGORIES: Record<
  InsightCategory,
  { label: string; shortLabel: string; description: string }
> = {
  research: {
    label: "Research",
    shortLabel: "Research",
    description:
      "Long-form technical inquiry, empirical evaluations, and system architecture research.",
  },
  guides: {
    label: "Guides",
    shortLabel: "Guides",
    description:
      "Practical frameworks, evidence-backed evaluations, and playbooks for teams deploying intelligent systems.",
  },
  perspectives: {
    label: "Perspectives",
    shortLabel: "Perspectives",
    description:
      "Founder essays and operating viewpoints on AI-native venture creation and enduring software.",
  },
  transformation: {
    label: "Transformation",
    shortLabel: "Transformation",
    description:
      "Analysis of how intelligent software reshapes operating models, workflows, and enterprise economics.",
  },
};

export const INSIGHT_CATEGORY_ORDER: InsightCategory[] = [
  "research",
  "guides",
  "perspectives",
  "transformation",
];

/** Five-stage publication lifecycle. Only `published` is publicly visible. */
export type InsightStatus =
  | "placeholder"
  | "draft"
  | "review"
  | "published"
  | "archived";

export const VALID_INSIGHT_STATUSES: InsightStatus[] = [
  "placeholder",
  "draft",
  "review",
  "published",
  "archived",
];

export type VisualLanguageTier = "L1" | "L2" | "L3";

export type AuthorProfile = {
  id: string;
  name: string;
  role: string;
  bio: string;
  avatar?: string;
  url?: string;
};

export type InsightCover = {
  src: string;
  /** Optional 4:3 mobile crop (`1200×900`) served below `640px` via `<picture>` */
  mobileSrc?: string;
  alt: string;
  caption?: string;
  credit?: string;
  width?: number;
  height?: number;
  visualLanguage?: VisualLanguageTier;
};

export type VisualAssetManifestEntry = {
  id: string;
  src: string;
  mobileSrc?: string;
  alt: string;
  caption?: string;
  credit?: string;
  visualLanguage: VisualLanguageTier;
  width?: number;
  height?: number;
  approved?: boolean;
};

export type InsightReference = {
  id: string;
  kind?: "company" | "official" | "test" | "report" | "context" | string;
  title: string;
  source: string;
  year?: string;
  url?: string;
  urls?: string[];
  accessedAt?: string;
  checked?: string;
  openedByAshviTech?: boolean;
  sponsorship?: string;
  conflictOfInterest?: string;
  methodologyQuality?: string;
  note?: string;
  evidenceType?: CoreEvidenceCategory;
};

export type EvidenceStrengthLevel =
  | "strong"
  | "high"
  | "moderate"
  | "limited"
  | "emerging"
  | "preliminary"
  | "insufficient";

export type ArticleDisclosure = {
  sponsorship: string;
  conflictsOfInterest?: string;
  commercialRelationships?: string;
};

export type ArticleMethodology = {
  summary: string;
  evidenceStrength?: EvidenceStrengthLevel;
  evidenceStrengthNote?: string;
  limitations: string[];
  evaluationWindow?: string;
};

export type ChangelogEntry = {
  version?: string;
  date: string;
  type: "published" | "update" | "correction" | "data-refresh" | "draft";
  summary: string;
};

export type PublicationBlocker = {
  id?: string;
  text: string;
  owner?: string;
  resolved: boolean;
};

export type PublishManifest = {
  publication: string;
  contract?: string;
  standard_version?: string;
  facts_checked?: string;
  validated_at?: string;
  validator: string;
  publication_approved: boolean;
  robots?: string;
  hash?: string;
  files: Record<string, { name: string; sha256: string }>;
};

/* ---------- Editorial Comparison Schema v2 (from Claude's bundle) ---------- */

export type EvidencePairV2 = {
  label: string;
  sources: string[];
};

export type ProductFieldV2 = {
  value: string;
  label: string;
  evidence?: EvidencePairV2[];
  sources: string[];
  status: "confirmed" | "unconfirmed" | "conflicting" | string;
  checked?: string;
  reverify?: boolean;
  note?: string;
};

export type ProductV2 = {
  id: string;
  name: string;
  maker: string;
  display_name_caps?: string;
  independent_tests?: string;
  where: ProductFieldV2;
  initiative: ProductFieldV2;
  approval_claim: ProductFieldV2;
  approval_observed: ProductFieldV2;
  price_us: ProductFieldV2;
  availability: ProductFieldV2;
  india_available: ProductFieldV2;
  india_price: ProductFieldV2;
};

export type TimelineV2Item = {
  date: string;
  event: string;
  type:
    | "precedent"
    | "beta"
    | "launch"
    | "preview"
    | "expansion"
    | "ga"
    | "restriction"
    | string;
  label: string;
  sources: string[];
};

export type PickAgentEvidenceV2 = {
  agent: string;
  claim: string;
  evidence_strength: string;
  sources: string[];
};

export type PickV2Item = {
  job: string;
  try_first: string[];
  evidence_strength: string;
  basis: string;
  sources: string[];
  evidence_by_agent?: PickAgentEvidenceV2[];
};

export type TestFindingChartValueV2 = {
  agent: string;
  value: number;
  in_guide: boolean;
};

export type TestFindingChartV2 = {
  id: string;
  title: string;
  unit: "share" | "percent" | string;
  denominator: number;
  caught_by_all?: number;
  values: TestFindingChartValueV2[];
  caption: string;
};

export type TestFindingV2 = {
  finding: string;
  label: string;
  sources: string[];
  evidence_strength?: string;
  chart?: TestFindingChartV2;
};

export type TestCoverageCellV2 = {
  level:
    | "measured"
    | "partly measured"
    | "observed, not scored"
    | "not measured"
    | string;
  detail: string;
};

export type TestCoverageV2Row = {
  test: string;
  intelligence: TestCoverageCellV2;
  initiative: TestCoverageCellV2;
  responsibility: TestCoverageCellV2;
};

export type SourceV2Entry = {
  id: string;
  kind: "company" | "official" | "test" | "report" | "context" | string;
  title: string;
  urls: string[];
  checked: string;
  opened_by_ashvitech: boolean;
  sponsorship: string;
  conflict_of_interest: string;
  methodology_quality: string;
  note?: string;
};

export type ComparisonV2Data = {
  schema_version: 2;
  article?: string;
  standard?: { name: string; version: string; file?: string };
  facts_checked?: string;
  status?: string;
  labels: Record<string, { label: string; explain: string }>;
  unresolved_marker?: string;
  products: ProductV2[];
  timeline: TimelineV2Item[];
  picks: PickV2Item[];
  test_findings: TestFindingV2[];
  test_coverage: TestCoverageV2Row[];
  coverage_levels: string[];
  coverage_note: string;
  sources: SourceV2Entry[];
};

/* ---------- Generic Structured Editorial Blocks (Schema v1.0) ---------- */

export type ComparisonTableData = {
  id: string;
  title?: string;
  caption?: string;
  columns: string[];
  rows: string[][];
  highlightColumn?: number;
};

export type QuickRecommendationItem = {
  id: string;
  label: string;
  recommendation: string;
  bestFor: string;
  rationale: string;
  caveat?: string;
  evidence?: CoreEvidenceCategory[];
  sources?: string[];
};

export type QuickRecommendationsBlock = {
  id: string;
  title: string;
  subtitle?: string;
  items: QuickRecommendationItem[];
};

export type ComparisonCell = {
  value: string;
  note?: string;
  evidence?: CoreEvidenceCategory[];
  sources?: string[];
};

export type ComparisonMatrixBlock = {
  id: string;
  title: string;
  subtitle?: string;
  caption?: string;
  dimensions: { key: string; label: string; description?: string }[];
  subjects: {
    id: string;
    name: string;
    category?: string;
    summary?: string;
    highlight?: boolean;
  }[];
  cells: Record<string, Record<string, ComparisonCell | string>>;
};

export type ResearchFindingItem = {
  id: string;
  code?: string;
  headline: string;
  summary: string;
  implication?: string;
  evidence?: CoreEvidenceCategory[];
  sources?: string[];
};

export type ResearchFindingsBlock = {
  id: string;
  title: string;
  subtitle?: string;
  items: ResearchFindingItem[];
};

export type EvidenceChartItem = {
  label: string;
  sublabel?: string;
  value: number;
  displayValue: string;
  rangeMin?: number;
  rangeMax?: number;
  highlight?: boolean;
  evidence?: CoreEvidenceCategory[];
  sources?: string[];
};

export type HorizontalEvidenceChartBlock = {
  id: string;
  title: string;
  subtitle?: string;
  caption?: string;
  unit?: string;
  scaleMax: number;
  items: EvidenceChartItem[];
};

export type MilestoneType =
  | "precedent"
  | "beta"
  | "preview"
  | "launch"
  | "expansion"
  | "ga"
  | "restriction"
  | "release"
  | "research"
  | "adoption"
  | "standard"
  | "inflection"
  | "policy";

export type TimelineMilestone = {
  date: string;
  title: string;
  type: MilestoneType;
  summary: string;
  evidence?: CoreEvidenceCategory[];
  sources?: string[];
};

export type MilestoneTimelineBlock = {
  id: string;
  title: string;
  subtitle?: string;
  caption?: string;
  milestones: TimelineMilestone[];
};

export type FrameworkNode = {
  id: string;
  code?: string;
  title: string;
  summary: string;
  details?: string[];
  accent?: "navy" | "teal" | "neutral";
};

export type ConceptualFrameworkBlock = {
  id: string;
  title: string;
  subtitle?: string;
  caption?: string;
  layout: "layers" | "pillars" | "grid";
  nodes: FrameworkNode[];
};

export type ScorecardCriterion = {
  id: string;
  criterion: string;
  weight?: string;
  guidance: string;
  strongSignal: string;
  warningSignal?: string;
  evidence?: CoreEvidenceCategory[];
  sources?: string[];
};

export type PracticalScorecardBlock = {
  id: string;
  title: string;
  subtitle?: string;
  caption?: string;
  scaleNote?: string;
  criteria: ScorecardCriterion[];
};

export type StructuredBlocksPayload = {
  schemaVersion?: string;
  tables?: ComparisonTableData[];
  recommendations?: QuickRecommendationsBlock[];
  comparisons?: ComparisonMatrixBlock[];
  findings?: ResearchFindingsBlock[];
  charts?: HorizontalEvidenceChartBlock[];
  timelines?: MilestoneTimelineBlock[];
  frameworks?: ConceptualFrameworkBlock[];
  scorecards?: PracticalScorecardBlock[];
};

export type StructuredBlocksRegistry = {
  tables: Record<string, ComparisonTableData>;
  recommendations: Record<string, QuickRecommendationsBlock>;
  comparisons: Record<string, ComparisonMatrixBlock>;
  findings: Record<string, ResearchFindingsBlock>;
  charts: Record<string, HorizontalEvidenceChartBlock>;
  timelines: Record<string, MilestoneTimelineBlock>;
  frameworks: Record<string, ConceptualFrameworkBlock>;
  scorecards: Record<string, PracticalScorecardBlock>;
};

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type InsightFrontmatter = {
  schemaVersion?: string;
  slug?: string;
  title: string;
  seoTitle?: string;
  subtitle?: string;
  dek?: string;
  shortDek?: string;
  excerpt: string;
  description?: string;
  category?: InsightCategory | string;
  subtype?: InsightSubtype;
  tags?: string[];
  lang?: string;
  authorId?: string;
  author?: Partial<AuthorProfile> & { name: string };
  publishedAt?: string | null;
  updatedAt?: string | null;
  factsCheckedAt?: string;
  readingTimeMinutes?: number;
  coverImage?: InsightCover;
  ogImage?: string | { width?: number; height?: number; alt?: string; src?: string };
  featured?: boolean;
  status?: InsightStatus | string;
  disclosure?: ArticleDisclosure | string;
  methodology?: ArticleMethodology;
  keyFindings?: string[];
  references?: InsightReference[];
  changelog?: ChangelogEntry[];
  relatedSlugs?: string[];
  evidenceLabels?: boolean;
  /** Issue number shown beside the category, e.g. "001" → "Research 001". */
  publicationNumber?: string;
  /** Shown after the author name in the header ("Name · Affiliation"); the name then links to the author box. */
  bylineAffiliation?: string;
  /** Id of the article's own methodology section. When it exists, the header links to it instead of showing the disclosure line. */
  methodologyAnchor?: string;
  /** Pixel sizes of in-article images, `{ src: [width, height] }`. Reserves their space so links to later sections land correctly. */
  imageSizes?: Record<string, [number, number]>;
};

export type InsightSummary = {
  schemaVersion: string;
  slug: string;
  title: string;
  seoTitle?: string;
  subtitle?: string;
  shortDek?: string;
  excerpt: string;
  category: InsightCategory;
  subtype?: InsightSubtype;
  lang: string;
  tags: string[];
  author: AuthorProfile;
  publishedAt: string | null;
  updatedAt?: string | null;
  factsCheckedAt?: string;
  readingTimeMinutes: number;
  coverImage?: InsightCover;
  ogImage?: string;
  ogImageAlt?: string;
  featured: boolean;
  status: InsightStatus;
};

export type InsightArticle = InsightSummary & {
  packageFormat: "editorial-package" | "legacy-single-file";
  content: string;
  toc: TocItem[];
  /** Issue number shown beside the category, e.g. "001" → "Research 001". */
  publicationNumber?: string;
  /** Shown after the author name in the header ("Name · Affiliation"); the name then links to the author box. */
  bylineAffiliation?: string;
  /** Id of the article's own methodology section. When it exists, the header links to it instead of showing the disclosure line. */
  methodologyAnchor?: string;
  /** Pixel sizes of in-article images, `{ src: [width, height] }`. Reserves their space so links to later sections land correctly. */
  imageSizes?: Record<string, [number, number]>;
  disclosureLine?: string;
  disclosure?: ArticleDisclosure;
  methodology?: ArticleMethodology;
  keyFindings: string[];
  references: InsightReference[];
  visuals: VisualAssetManifestEntry[];
  blockers: PublicationBlocker[];
  changelog: ChangelogEntry[];
  manifest?: PublishManifest;
  evidenceStandard?: EvidenceStandard;
  /** When explicitly `false`, prose cites in plain links without inline evidence pills (practical guide mode). */
  evidenceLabels?: boolean;
  comparisonV2?: ComparisonV2Data;
  blocks: StructuredBlocksRegistry;
  tables: Record<string, ComparisonTableData>;
  relatedSlugs: string[];
  usedEvidenceCategories: CoreEvidenceCategory[];
};
