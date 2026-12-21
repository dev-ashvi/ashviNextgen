import type { InsightStatus } from "./types";

/**
 * Production guard: unpublished articles are strictly forbidden on Vercel
 * Production (`VERCEL_ENV === "production"`).
 */
export function isProductionDeployment(
  vercelEnv: string | undefined = process.env.VERCEL_ENV ??
    process.env.NEXT_PUBLIC_VERCEL_ENV,
): boolean {
  return vercelEnv === "production";
}

/**
 * Preview & local development check:
 * - Vercel Preview deployments (`VERCEL_ENV === "preview"`)
 * - Local development (`NODE_ENV === "development"`, never production)
 */
export function isPreviewEnvironment(
  options?: {
    nodeEnv?: string;
    vercelEnv?: string;
  },
): boolean {
  const nodeEnv =
    options && "nodeEnv" in options ? options.nodeEnv : process.env.NODE_ENV;
  const vercelEnv =
    options && "vercelEnv" in options
      ? options.vercelEnv
      : (process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV);

  if (isProductionDeployment(vercelEnv)) return false;
  return vercelEnv === "preview" || nodeEnv === "development";
}

/**
 * Server-side publication access gate (reusable across all Insights articles).
 *
 * - `published`: publicly accessible everywhere.
 * - `draft` and `review`: directly accessible via URL on Vercel Preview and
 *   local development (no auth, tokens, or preview sessions required), while
 *   remaining excluded from listings/sitemap, marked `noindex`, and returning
 *   HTTP 404 on production.
 * - `placeholder` and `archived`: denied everywhere until moved to an active
 *   workflow status.
 */
export function canAccessInsightStatus(
  status: InsightStatus,
  options?: {
    nodeEnv?: string;
    vercelEnv?: string;
  },
): boolean {
  if (status === "published") return true;
  const nodeEnv =
    options && "nodeEnv" in options ? options.nodeEnv : process.env.NODE_ENV;
  const vercelEnv =
    options && "vercelEnv" in options
      ? options.vercelEnv
      : (process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV);
  if (isProductionDeployment(vercelEnv)) return false;
  if (
    (status === "draft" || status === "review") &&
    isPreviewEnvironment({ nodeEnv, vercelEnv })
  ) {
    return true;
  }
  return false;
}
