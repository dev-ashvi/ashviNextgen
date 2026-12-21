import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  createPreviewCookieToken,
  isProductionDeployment,
  PREVIEW_COOKIE_NAME,
  PREVIEW_COOKIE_TTL_SECONDS,
  verifyPreviewAuthorization,
} from "@/lib/insights/access";
import { isValidSlug } from "@/lib/insights/sanitize";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, no-cache, must-revalidate",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
} as const;

function isHttpsRequest(request: NextRequest): boolean {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  return request.nextUrl.protocol === "https:";
}

function clearPreviewCookies(res: NextResponse): NextResponse {
  res.cookies.set({
    name: PREVIEW_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/insights",
    maxAge: 0,
  });
  return res;
}

/**
 * Protected staging/preview session endpoint for unpublished Insights articles.
 *
 * Security design:
 * - Never accepts secrets in GET query parameters (prevents leakage in server
 *   logs, browser history, Referer headers, and analytics).
 * - Disabled completely (HTTP 404) on Vercel Production or when
 *   `INSIGHTS_PREVIEW_SECRET` is unset.
 * - `POST /api/insights/preview`: validates a short-lived signed token (or
 *   staging secret) from JSON body or `Authorization: Bearer` header in
 *   constant time, enables Next.js Draft Mode, and issues a short-lived (1h)
 *   `HttpOnly`, `SameSite=Strict`, signed session cookie scoped to `/insights`.
 * - `DELETE /api/insights/preview` or `GET /api/insights/preview?exit=1`:
 *   disables Draft Mode and clears the preview cookie.
 */
export async function POST(request: NextRequest) {
  if (isProductionDeployment()) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const envSecret = process.env.INSIGHTS_PREVIEW_SECRET;
  if (!envSecret || envSecret.length < 16) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  let body: { token?: string; slug?: string; exit?: boolean } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  if (body.exit === true) {
    const draft = await draftMode();
    draft.disable();
    return clearPreviewCookies(
      NextResponse.json(
        { ok: true, preview: false },
        { status: 200, headers: NO_STORE_HEADERS },
      ),
    );
  }

  const authHeader = request.headers.get("authorization");
  const bearer =
    authHeader && authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : null;
  const supplied = bearer ?? body.token ?? null;

  if (!verifyPreviewAuthorization(supplied, envSecret)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const slug = typeof body.slug === "string" ? body.slug : null;
  const destination =
    slug && isValidSlug(slug) ? `/insights/${slug}` : "/insights";

  const draft = await draftMode();
  draft.enable();

  const cookieToken = createPreviewCookieToken(envSecret);
  const res = NextResponse.json(
    { ok: true, preview: true, redirect: destination, expiresInSeconds: PREVIEW_COOKIE_TTL_SECONDS },
    { status: 200, headers: NO_STORE_HEADERS },
  );

  res.cookies.set({
    name: PREVIEW_COOKIE_NAME,
    value: cookieToken,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production" && isHttpsRequest(request),
    path: "/insights",
    maxAge: PREVIEW_COOKIE_TTL_SECONDS,
  });

  return res;
}

export async function DELETE() {
  const draft = await draftMode();
  draft.disable();
  return clearPreviewCookies(
    NextResponse.json(
      { ok: true, preview: false },
      { status: 200, headers: NO_STORE_HEADERS },
    ),
  );
}

export async function GET(request: NextRequest) {
  // Only allow unauthenticated logout via `?exit=1`. Never accept secrets via GET.
  if (request.nextUrl.searchParams.get("exit") === "1") {
    const draft = await draftMode();
    draft.disable();
    const res = new NextResponse(null, {
      status: 307,
      headers: { ...NO_STORE_HEADERS, Location: "/insights" },
    });
    return clearPreviewCookies(res);
  }

  if (isProductionDeployment() || !process.env.INSIGHTS_PREVIEW_SECRET) {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    { error: "Method not allowed. Authenticate preview sessions via POST body or Authorization header." },
    { status: 405, headers: { ...NO_STORE_HEADERS, Allow: "POST, DELETE" } },
  );
}
