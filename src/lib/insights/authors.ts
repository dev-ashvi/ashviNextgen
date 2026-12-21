import type { AuthorProfile } from "./types";

/**
 * Reusable author registry for AshviTech Insights.
 * Articles reference an author via `authorId` or supply an inline `author`
 * object from `METADATA.md`.
 */
export const AUTHORS: Record<string, AuthorProfile> = {
  "apoorv-agrawal": {
    id: "apoorv-agrawal",
    name: "Apoorv Agrawal",
    role: "Founder, AshviTech",
    bio: "Founder of AshviTech. Building AI-native ventures with domain experts and researching how intelligent systems hold up in real business operations.",
    url: "/about",
  },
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
    const slugKey = inline.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const base =
      (authorId ? AUTHORS[authorId] : undefined) ?? AUTHORS[slugKey];
    return {
      id: inline.id ?? base?.id ?? slugKey ?? "contributor",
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
