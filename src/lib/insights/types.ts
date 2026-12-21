export type InsightCategory =
  | "research-publication"
  | "practical-guide"
  | "founder-perspective"
  | "technical-research"
  | "transformation-insight";

export const INSIGHT_CATEGORIES: Record<
  InsightCategory,
  { label: string; shortLabel: string; description: string }
> = {
  "research-publication": {
    label: "Research Publication",
    shortLabel: "Research",
    description:
      "Long-form inquiry into intelligent systems, architectures, and emerging technical paradigms.",
  },
  "technical-research": {
    label: "Technical Research",
    shortLabel: "Technical",
    description:
      "Deep dives into engineering patterns, system reliability, and evaluation methods.",
  },
  "practical-guide": {
    label: "Practical Guide",
    shortLabel: "Guide",
    description:
      "Actionable frameworks and architectural playbooks for teams building with AI.",
  },
  "founder-perspective": {
    label: "Founder Perspective",
    shortLabel: "Perspective",
    description:
      "Essays on building AI-native ventures, domain expertise, and long-term company creation.",
  },
  "transformation-insight": {
    label: "Business Transformation",
    shortLabel: "Transformation",
    description:
      "Analysis of how intelligent software reshapes operating models and core workflows.",
  },
};

export const INSIGHT_CATEGORY_ORDER: InsightCategory[] = [
  "research-publication",
  "technical-research",
  "practical-guide",
  "founder-perspective",
  "transformation-insight",
];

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
  width?: number;
  height?: number;
};

export type InsightReference = {
  id: string;
  title: string;
  source: string;
  year?: string;
  url?: string;
  note?: string;
};

export type ComparisonTableData = {
  id: string;
  title?: string;
  caption?: string;
  columns: string[];
  rows: string[][];
  highlightColumn?: number;
};

export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type InsightStatus = "published" | "placeholder";

export type InsightFrontmatter = {
  title: string;
  subtitle?: string;
  excerpt: string;
  category: InsightCategory;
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
  keyFindings?: string[];
  references?: InsightReference[];
  relatedSlugs?: string[];
};

export type InsightDataPackage = {
  tables?: ComparisonTableData[];
  references?: InsightReference[];
  keyFindings?: string[];
};

export type InsightSummary = {
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  category: InsightCategory;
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
  content: string;
  toc: TocItem[];
  keyFindings: string[];
  references: InsightReference[];
  tables: Record<string, ComparisonTableData>;
  relatedSlugs: string[];
};
