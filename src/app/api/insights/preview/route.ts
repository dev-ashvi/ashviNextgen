import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  createPreviewCookieToken,
  PREVIEW_COOKIE_NAME,
  verifyPreviewSecret,
} from "@/lib/insights/access";
import { isValidSlug } from "@/lib/insights/sanitize";

function sameOriginRedirect(pathname: string): NextResponse {
  return new NextResponse(null, {
    status: 307,
    headers: { Location: pathname },
  });
}

function isHttpsRequest(request: NextRequest): boolean {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  return request.nextUrl.protocol === "https:";
}

/**
 * Protected staging/preview session endpoint for unpublished Insights articles.
 *
 * Uses Next.js Draft Mode (to bypass static rendering only for authorized
 * requests) combined with an HttpOnly HMAC session cookie derived from
 * `INSIGHTS_PREVIEW_SECRET` (minimum 16 characters).
 *
 * On production where `INSIGHTS_PREVIEW_SECRET` is unset, returns HTTP 404.
 *
 * Usage:
 *   Activate: GET /api/insights/preview?secret=<secret>&slug=<slug>
 *   Exit:     GET /api/insights/preview?exit=1
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  if (searchParams.get("exit") === "1") {
    const draft = await draftMode();
    draft.disable();
    const res = sameOriginRedirect("/insights");
    res.cookies.delete({ name: PREVIEW_COOKIE_NAME, path: "/insights" });
    return res;
  }

  const envSecret = process.env.INSIGHTS_PREVIEW_SECRET;
  if (!envSecret || envSecret.length < 16) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const supplied = searchParams.get("secret");
  if (!verifyPreviewSecret(supplied, envSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const slug = searchParams.get("slug");
  const destination =
    slug && isValidSlug(slug) ? `/insights/${slug}` : "/insights";

  const draft = await draftMode();
  draft.enable();

  const token = createPreviewCookieToken(envSecret);
  const res = sameOriginRedirect(destination);
  res.cookies.set({
    name: PREVIEW_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && isHttpsRequest(request),
    path: "/insights",
    maxAge: 60 * 60 * 8, // 8 hours
  });
  return res;
}
