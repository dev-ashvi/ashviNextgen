import { NextResponse, type NextRequest } from "next/server";

const PREVIEW_COOKIE_NAME = "ashvi_insights_preview";

/**
 * Edge-safe Insights preview response hardening middleware.
 *
 * Scoped strictly to `/insights/*` and `/api/insights/*` so static pages
 * elsewhere on ashvi.tech are completely unaffected.
 *
 * Ensures that whenever a request uses Draft Mode, a preview cookie, runs on a
 * protected Vercel Preview deployment, or hits `/api/insights/*`, responses
 * carry strict anti-cache and anti-index headers so unpublished editorial
 * content can never leak through CDN caches or search indexing.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasPreviewCookie =
    Boolean(request.cookies.get(PREVIEW_COOKIE_NAME)?.value) ||
    Boolean(request.cookies.get("__prerender_bypass")?.value);

  const isProtectedPreview =
    process.env.VERCEL_ENV === "preview" &&
    process.env.INSIGHTS_STAGING_PREVIEW_ENABLED === "true";

  const isPreviewApi = pathname.startsWith("/api/insights/");

  if (hasPreviewCookie || isProtectedPreview || isPreviewApi) {
    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate",
    );
    response.headers.set("CDN-Cache-Control", "no-store");
    response.headers.set("Vercel-CDN-Cache-Control", "no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Vary", "Cookie");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/insights/:path*", "/api/insights/:path*"],
};
