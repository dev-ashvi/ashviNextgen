import { NextResponse } from "next/server";

/**
 * Edge-safe Insights preview header hardening middleware.
 *
 * Scoped strictly to `/insights/:path*` so static pages elsewhere on ashvi.tech
 * are unaffected. On Vercel Preview deployments (`VERCEL_ENV === "preview"`),
 * all Insights routes carry `noindex` and `no-store` headers so draft and review
 * articles cannot be indexed or cached at the CDN edge.
 */
export function middleware() {
  const vercelEnv =
    process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV;
  if (vercelEnv === "preview") {
    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate",
    );
    response.headers.set("CDN-Cache-Control", "no-store");
    response.headers.set("Vercel-CDN-Cache-Control", "no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/insights/:path*"],
};
