import crypto from "node:crypto";
import type { InsightStatus } from "./types";

export const PREVIEW_COOKIE_NAME = "ashvi_insights_preview";
const PREVIEW_PAYLOAD = "ashvi-insights-preview-v1";

/**
 * Constant-time string comparison to prevent timing side-channel leaks.
 */
export function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Derives a deterministic HMAC token for the preview session cookie from the
 * server-side `INSIGHTS_PREVIEW_SECRET`.
 */
export function createPreviewCookieToken(secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(PREVIEW_PAYLOAD)
    .digest("hex");
}

/**
 * Validates a supplied secret (e.g. to `/api/insights/preview`) against the
 * configured `INSIGHTS_PREVIEW_SECRET`. Returns false if unset or mismatched.
 */
export function verifyPreviewSecret(
  supplied: string | null | undefined,
  envSecret: string | undefined = process.env.INSIGHTS_PREVIEW_SECRET,
): boolean {
  if (!supplied || !envSecret || envSecret.length < 16) return false;
  return timingSafeEqualStrings(supplied, envSecret);
}

/**
 * Validates the HTTP-only preview cookie value in constant time.
 */
export function isPreviewCookieValid(
  cookieValue: string | null | undefined,
  envSecret: string | undefined = process.env.INSIGHTS_PREVIEW_SECRET,
): boolean {
  if (!cookieValue || !envSecret || envSecret.length < 16) return false;
  const expected = createPreviewCookieToken(envSecret);
  return timingSafeEqualStrings(cookieValue, expected);
}

/**
 * Server-side publication access gate.
 *
 * - `published`: always publicly accessible.
 * - `placeholder`, `draft`, `review`, `archived`: NEVER publicly accessible in
 *   production. Allowed ONLY in local `development` OR when a valid HMAC preview
 *   cookie authenticated against `INSIGHTS_PREVIEW_SECRET` is present.
 *
 * Access control is enforced by returning HTTP 404 (`notFound()`) — never via
 * banners or `noindex` alone.
 */
export function canAccessInsightStatus(
  status: InsightStatus,
  {
    nodeEnv = process.env.NODE_ENV,
    previewCookieValue,
    envSecret = process.env.INSIGHTS_PREVIEW_SECRET,
  }: {
    nodeEnv?: string;
    previewCookieValue?: string | null;
    envSecret?: string;
  } = {},
): boolean {
  if (status === "published") return true;
  if (nodeEnv === "development") return true;
  return isPreviewCookieValid(previewCookieValue, envSecret);
}
