import type { AuthorProfile } from "./types";

/**
 * Reusable author registry for AshviTech Insights.
 * Articles reference an author via `authorId` in frontmatter, or supply an
 * inline `author` override when a guest or external collaborator contributes.
 */
export const AUTHORS: Record<string, AuthorProfile> = {
  "ashvitech-research": {
    id: "ashvitech-research",
    name: "AshviTech Research",
    role: "Editorial & Research Workstream",
    bio: "Independent technical inquiry and applied systems engineering at AshviTech — examining how intelligent software is designed, evaluated, and operated in real-world businesses.",
    url: "/research",
  },
  "ashvitech-editorial": {
    id: "ashvitech-editorial",
    name: "AshviTech Editorial",
    role: "Venture & Systems Practice",
    bio: "Perspectives from AshviTech's engineering and venture-building teams on co-creating AI-native companies and transforming existing operations.",
    url: "/about",
  },
};

export function resolveAuthor(
  authorId?: string,
  inline?: Partial<AuthorProfile> & { name: string },
): AuthorProfile {
  if (inline?.name) {
    const base = authorId ? AUTHORS[authorId] : undefined;
    return {
      id: inline.id ?? base?.id ?? "contributor",
      name: inline.name,
      role: inline.role ?? base?.role ?? "Contributor",
      bio:
        inline.bio ??
        base?.bio ??
        "Contributing author for AshviTech Insights.",
      avatar: inline.avatar ?? base?.avatar,
      url: inline.url ?? base?.url,
    };
  }
  if (authorId && AUTHORS[authorId]) {
    return AUTHORS[authorId];
  }
  return AUTHORS["ashvitech-research"];
}
