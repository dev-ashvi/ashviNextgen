import type { CoreEvidenceCategory } from "./evidence";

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

/** Visual language tiers from AshviTech's established creative system. */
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
  alt: string;
  caption?: string;
  credit?: string;
  width?: number;
  height?: number;
  /** L1 editorial typography, L2 evidence visual, L3 dimensional metaphor */
  visualLanguage?: VisualLanguageTier;
};

export type VisualAssetManifestEntry = {
  id: string;
  src: string;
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
  title: string;
  source: string;
  year?: string;
  url?: string;
  accessedAt?: string;
  note?: string;
  /** Optional default evidence classification of the source itself */
  evidenceType?: CoreEvidenceCategory;
};

export type EvidenceStrengthLevel =
  | "high"
  | "moderate"
  | "emerging"
  | "preliminary";

/**
 * Epistemic & governance metadata kept strictly separate from inline
 * evidence classifications and source citations.
 */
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
  text: string;
  resolved: boolean;
};

/* ---------- Structured Data-Driven Editorial Blocks (Schema v1.0) ---------- */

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
  /** Row labels (dimensions evaluated across subjects) */
  dimensions: { key: string; label: string; description?: string }[];
  /** Column subjects (tools, architectures, models, operating models) */
  subjects: {
    id: string;
    name: string;
    category?: string;
    summary?: string;
    highlight?: boolean;
  }[];
  /** cells[subjectId][dimensionKey] */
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
  /** Optional range/uncertainty interval for transparent evidence display */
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
  subtitle?: string;
  excerpt: string;
  category: InsightCategory;
  subtype?: InsightSubtype;
  tags?: string[];
  authorId?: string;
  author?: Partial<AuthorProfile> & { name: string };
  publishedAt: string;
  updatedAt?: string;
  readingTimeMinutes?: number;
  coverImage?: InsightCover;
  ogImage?: string;
  featured?: boolean;
  status?: InsightStatus;
  disclosure?: ArticleDisclosure;
  methodology?: ArticleMethodology;
  keyFindings?: string[];
  references?: InsightReference[];
  changelog?: ChangelogEntry[];
  relatedSlugs?: string[];
};

export type InsightSummary = {
  schemaVersion: string;
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  category: InsightCategory;
  subtype?: InsightSubtype;
  tags: string[];
  author: AuthorProfile;
  publishedAt: string;
  updatedAt?: string;
  readingTimeMinutes: number;
  coverImage?: InsightCover;
  ogImage?: string;
  featured: boolean;
  status: InsightStatus;
};

export type InsightArticle = InsightSummary & {
  packageFormat: "editorial-package" | "legacy-single-file";
  content: string;
  toc: TocItem[];
  disclosure?: ArticleDisclosure;
  methodology?: ArticleMethodology;
  keyFindings: string[];
  references: InsightReference[];
  visuals: VisualAssetManifestEntry[];
  blockers: PublicationBlocker[];
  changelog: ChangelogEntry[];
  blocks: StructuredBlocksRegistry;
  /** Backwards-compatible alias for `blocks.tables` */
  tables: Record<string, ComparisonTableData>;
  relatedSlugs: string[];
  /** Categories actually used inline or in structured blocks across the article */
  usedEvidenceCategories: CoreEvidenceCategory[];
};
