import crypto from "node:crypto";
import type { InsightStatus } from "./types";

export const PREVIEW_COOKIE_NAME = "ashvi_insights_preview";
export const PREVIEW_COOKIE_TTL_SECONDS = 60 * 60; // 1 hour short-lived session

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
 * Production guard: preview access is strictly forbidden on Vercel Production
 * regardless of any misconfigured env var.
 */
export function isProductionDeployment(
  vercelEnv: string | undefined = process.env.VERCEL_ENV,
): boolean {
  return vercelEnv === "production";
}

/**
 * Vercel Preview Deployment Protection mode:
 * When deployed as a protected Vercel Preview (`VERCEL_ENV === "preview"`)
 * with `INSIGHTS_STAGING_PREVIEW_ENABLED === "true"`, Vercel Deployment
 * Protection gates the entire preview domain without requiring URL secrets.
 */
export function isProtectedVercelPreview(
  vercelEnv: string | undefined = process.env.VERCEL_ENV,
  stagingFlag: string | undefined = process.env.INSIGHTS_STAGING_PREVIEW_ENABLED,
): boolean {
  return vercelEnv === "preview" && stagingFlag === "true";
}

/**
 * Creates a short-lived HMAC-signed cookie value (`<expUnixSec>.<hmacHex>`).
 */
export function createPreviewCookieToken(
  secret: string,
  {
    nowMs = Date.now(),
    ttlSeconds = PREVIEW_COOKIE_TTL_SECONDS,
  }: { nowMs?: number; ttlSeconds?: number } = {},
): string {
  const exp = Math.floor(nowMs / 1000) + ttlSeconds;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`ashvi-insights-preview-v2:${exp}`)
    .digest("hex");
  return `${exp}.${sig}`;
}

/**
 * Verifies a short-lived HMAC-signed preview cookie in constant time and checks
 * that it has not expired.
 */
export function isPreviewCookieValid(
  cookieValue: string | null | undefined,
  envSecret: string | undefined = process.env.INSIGHTS_PREVIEW_SECRET,
  nowMs: number = Date.now(),
): boolean {
  if (!cookieValue || !envSecret || envSecret.length < 16) return false;
  const dotIdx = cookieValue.indexOf(".");
  if (dotIdx <= 0) return false;

  const expStr = cookieValue.slice(0, dotIdx);
  const sig = cookieValue.slice(dotIdx + 1);
  if (!/^\d+$/.test(expStr) || !/^[a-f0-9]{64}$/.test(sig)) return false;

  const exp = parseInt(expStr, 10);
  const nowSec = Math.floor(nowMs / 1000);
  if (exp <= nowSec) return false;

  const expected = crypto
    .createHmac("sha256", envSecret)
    .update(`ashvi-insights-preview-v2:${exp}`)
    .digest("hex");

  return timingSafeEqualStrings(sig, expected);
}

/**
 * Verifies a short-lived authorization token or staging secret submitted via
 * POST body / Authorization header (never via GET query parameters).
 * Accepts either:
 * 1. Short-lived signed token (`<expUnixSec>.<hmacHex>`) generated offline/CI
 * 2. Exact staging secret (minimum 16 chars) in non-production staging builds
 */
export function verifyPreviewAuthorization(
  supplied: string | null | undefined,
  envSecret: string | undefined = process.env.INSIGHTS_PREVIEW_SECRET,
  nowMs: number = Date.now(),
): boolean {
  if (!supplied || !envSecret || envSecret.length < 16) return false;
  if (supplied.includes(".")) {
    return isPreviewCookieValid(supplied, envSecret, nowMs);
  }
  return timingSafeEqualStrings(supplied, envSecret);
}

/**
 * Server-side publication access gate.
 *
 * - `published`: publicly accessible.
 * - `placeholder`, `draft`, `review`, `archived`:
 *   - ALWAYS denied (HTTP 404) on Vercel Production (`VERCEL_ENV === "production"`).
 *   - Allowed on local `development`.
 *   - Allowed on protected Vercel Preview (`VERCEL_ENV === "preview"` + `INSIGHTS_STAGING_PREVIEW_ENABLED=true`).
 *   - Allowed on non-production staging builds ONLY when a valid, unexpired
 *     HMAC cookie authenticated via POST `/api/insights/preview` is present.
 */
export function canAccessInsightStatus(
  status: InsightStatus,
  {
    nodeEnv = process.env.NODE_ENV,
    vercelEnv = process.env.VERCEL_ENV,
    stagingPreviewEnabled = process.env.INSIGHTS_STAGING_PREVIEW_ENABLED,
    previewCookieValue,
    envSecret = process.env.INSIGHTS_PREVIEW_SECRET,
    nowMs = Date.now(),
  }: {
    nodeEnv?: string;
    vercelEnv?: string;
    stagingPreviewEnabled?: string;
    previewCookieValue?: string | null;
    envSecret?: string;
    nowMs?: number;
  } = {},
): boolean {
  if (status === "published") return true;
  if (isProductionDeployment(vercelEnv)) return false;
  if (nodeEnv === "development") return true;
  if (isProtectedVercelPreview(vercelEnv, stagingPreviewEnabled)) return true;
  return isPreviewCookieValid(previewCookieValue, envSecret, nowMs);
}
