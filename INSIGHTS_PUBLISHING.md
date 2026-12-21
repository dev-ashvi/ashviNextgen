# AshviTech Insights — Publishing Contract (`Schema v2` + `v1.0` compatible)

This document defines the reconciled deterministic publishing contract between AshviTech's editorial repository (`AshviContent`) and the `ashvi.tech` website (`ashviNextgen`).

**Core Principle:** There is **one source of truth** for factual content (`ARTICLE.md`, `comparison.json`, `evidence-standard.json`). The website ingests the canonical editorial bundle unmodified via `src/lib/insights/adapter.ts` and verifies SHA-256 hashes against `publish-manifest.json` on every build. Do not manually rewrite editorial claims or maintain parallel copies of factual data.

---

## 1. Bundle Transport & SHA-256 Integrity

Sync an editorial bundle from `AshviContent` into `content/insights/<slug>/` using the deterministic transport script:

```bash
npm run insights:sync -- --slug proactive-ai-agents
```

`scripts/sync-insights-bundle.mjs` copies all eight canonical editorial files byte-for-byte without modification (`ARTICLE.md`, `comparison.json`, `evidence-standard.json`, `METADATA.md`, `SOURCES.md`, `VISUALS.md`, `BLOCKERS.md`, `CURSOR_HANDOFF.md`) plus `publish-manifest.json`, and verifies every SHA-256 hash (`\r\n` → `\n` normalized UTF-8) listed in `publish-manifest.json → files`.

**Build-time tamper protection:** `npm run insights:validate` requires all eight roles (`article`, `data`, `standard`, `metadata`, `sources_register`, `visuals`, `blockers`, `handoff`) to be present in `publish-manifest.json → files`, recomputes each SHA-256 hash, and fails the build immediately (`MANIFEST_MISSING_ENTRY`, `MANIFEST_FILE_MISSING`, `MANIFEST_HASH_MISMATCH`) if any entry is missing or any canonical file differs from the manifest. Schema v2 / manifested bundles also fail validation (`MISSING_EVIDENCE_STANDARD`) if `evidence-standard.json` is absent.

---

## 2. Directory & Package Layout

```text
content/insights/<slug>/
  ARTICLE.md             # Canonical editorial Markdown body (unmodified; explicit {#id} anchors)
  comparison.json        # Schema v2 structured data (products, timeline, picks, test_coverage, sources)
  evidence-standard.json # Active/inactive evidence categories & plain-English definitions
  publish-manifest.json  # SHA-256 integrity hashes & editorial publication_approved gate
  METADATA.md            # JSON fenced metadata blocks (author, lang, anchors, SEO, disclosure) or YAML
  SOURCES.md             # Narrative source companion notes
  VISUALS.md             # Visual brief and component specifications (K1–K14)
  BLOCKERS.md            # Section A pre-publication blockers table (or - [ ] checklist)
  CURSOR_HANDOFF.md      # Non-rendered engineering handoff notes

public/insights/<slug>/
  hero-16x9.webp         # Optional approved desktop hero artwork (1600×900; Paper theme, no Deep Navy frame)
  hero-4x3-mobile.webp   # Optional approved mobile 4:3 crop (1200×900; served below 640px via <picture>)
  og-1200x630.png        # Optional article-specific Open Graph image (1200×630)
```

When `coverImage` is absent in `METADATA.md` / `VISUALS.md`, the article renders the approved Concept C type-only Paper hero cleanly without any placeholder box or generated substitute artwork. Once original assets are approved and placed under `public/insights/<slug>/`, declare `coverImage: { src, mobileSrc?, alt, width, height, caption?, credit? }` and `ogImage: { src, width: 1200, height: 630, alt }` in `METADATA.md` — `npm run insights:validate` verifies every declared asset exists under `public/`.

Slug rules: lowercase ASCII alphanumeric and hyphens only (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).

---

## 3. Categories, Subtypes & Theme

Public-facing Insights categories remain **four pillars**:

| `category` | Public Label | Notes |
| --- | --- | --- |
| `research` | **Research** | Technical inquiry & empirical studies (`subtype: "technical-research"` for deep technical papers). |
| `guides` | **Guides** | Practical guides (`subtype: "practical-guide"`) and structured evaluations. |
| `perspectives` | **Perspectives** | Founder essays and operating viewpoints. |
| `transformation` | **Transformation** | Operating models and business transformation insights. |

### Confirmed Visual Rules
- **Theme:** Paper (`#F8F9FD`) throughout the article, including artwork containers (no Deep Navy frame required for L3 artwork).
- **Typography:** Newsreader (editorial headings & display), Inter (body prose), JetBrains Mono (data labels, tags, source codes).
- **WCAG AA contrast on Paper:** Never use teal (`#00CDB8` / `#007A6E`) for text on light backgrounds; use Ashvi Blue (`#003876`) or Deep Navy (`#021336`). Teal `#00CDB8` is restricted to non-text marks (list bullets, active indicator bars).
- **No synthetic scores:** Never add star ratings, composite scores, weighted rankings, or quantitative confidence meters.
- **Hero staging treatment:** When no approved cover artwork exists, render the approved type-only Concept C hero (Newsreader display with italic hinge after `: `, dek, byline, facts-checked date, reading time, disclosure). Do not generate substitute artwork.

---

## 4. Evidence System & Citation Syntax

The evidence taxonomy is loaded dynamically from `evidence-standard.json`.

### Active Categories (`active: true` — 7 categories)
| Canonical ID | Display Label | Usage |
| --- | --- | --- |
| `primary-source` | Primary source | Read directly on the company's page or original document on the checked date. |
| `company-claim` | Company claim | Company's description of its own product; not independently verified. |
| `reported` | Reported | Secondary news coverage; not confirmed at the source. |
| `independent-test` | Independent test | Seen in a named third party's hands-on test (AshviTech did not run the test). |
| `individual-experience` | Individual experience | Single user/reviewer account, including sponsored early access. |
| `sources-disagree` | Sources disagree | Credible sources differ; rendered with restrained amber highlight. |
| `our-analysis` | Our analysis | AshviTech's judgement from the evidence; rendered with Ashvi Blue outline. |

### Disabled Reserved Category (`active: false`)
- `ashvitech-experiment` (**AshviTech experiment**) is reserved and **must remain disabled** until editorial publishes an authorized first-party test (`active: true` in `evidence-standard.json`).
- Any article referencing an inactive category fails validation (`INACTIVE_EVIDENCE_CATEGORY`).

### Supported Inline Annotation Syntax (`ARTICLE.md`)
- Claude's canonical editorial syntax:
  - `[Primary source · S09]`
  - `[Independent test · T01–T06]` (en-dash and hyphen source ranges expand deterministically to `T01, T02, T03, T04, T05, T06`)
  - `[Primary source · S01, S03, S08, S09, S12; Reported · R24]` (multi-classification, multi-source; rendered as one restrained pill per `{category, sources}` pair)
  - `[Our analysis]`
- Supported source ID prefixes: `S##` (company/primary), `T##` (tests/hands-on reports), `R##` (news coverage/reviews), `C##` (context).
- Legacy Schema v1.0 syntax (`[S1 | primary-source]`, `{ev:our-analysis}`) remains supported for backward compatibility.

---

## 5. Stable Article Anchors (`{#id}`)

Headings in `ARTICLE.md` may specify explicit Pandoc-style IDs (`## Which one for what: the decision guide {#when-to-use-each}`).
- The `{#id}` suffix is stripped from visible heading text and assigned verbatim as the DOM `id` attribute.
- Guaranteed stable anchors for `proactive-ai-agents`: `#summary`, `#quick-picks`, `#what-it-means`, `#three-questions`, `#why-now`, `#compare`, `#products`, `#tests`, `#what-the-evidence-tells-us`, `#approval`, `#when-to-use-each`, `#india`, `#limitations`, `#start-safely`, `#sources`, `#changelog`.
- Every source in `comparison.json → sources` renders with a stable anchor `id="source-<ID>"` (e.g., `#source-S01`, `#source-T01`).

---

## 6. Schema v2 Components (`K1–K14`)

When `comparison.json` declares `schema_version: 2`, `ArticleProse` deterministically mounts Paper-theme components directly from `comparison.json` and `evidence-standard.json`:

| Component | Section Anchor | Data Source |
| --- | --- | --- |
| `K1` Type-only / Paper Hero | Top | `METADATA.md` (`title`, `dek`, `author`, `facts_checked`, `disclosure_line`) |
| `K2` `EvidenceAnnotation` | Inline + Tables | `ARTICLE.md` inline tags + `comparison.json → sources` + `evidence-standard.json` |
| `K3` `EvidenceKeyBox` | After `#quick-picks` | `evidence-standard.json` (active categories only) |
| `K4` `QuickPicksV2` | `#quick-picks` | `comparison.json → picks` (cards `<1200px`, table `≥1200px`, word+basis strength) |
| `K5` `ProductComparisonV2` | `#compare` | `comparison.json → products` (mobile cards `<768px`, sticky desktop table `≥768px`, visible dashed `"Not confirmed"`, `"Checked"` dates on `reverify: true`) |
| `K6` `EvidenceCoverageDiagram` | `#three-questions` | `comparison.json → test_coverage` (3 equal bays `Intelligence / Initiative / Responsibility`, 6 equal-height columns `T01–T06`, line-style encoding only — represents **research coverage**, never product capability) |
| `K7` `ClaimVsObservedV2` | `#approval` | `comparison.json → products.approval_claim` & `approval_observed` |
| `K8` `SingleTestChartV2` | `#tests` | `comparison.json → test_findings[*].chart` (`title`, `values[]`, `denominator`, `caught_by_all`, `caption`) + finding `label`/`sources` — zero hardcoded research wording or note regex parsing |
| `K9` `EditorialTimelineV2` | `#why-now` | `comparison.json → timeline` (`earlier_precedent`, `beta`, `preview`, `launch`, `expansion`, `ga`, `restriction`) |
| `K10` `IndiaStatusStripV2` | `#india` | `comparison.json → products.india_available` & `india_price` (6 status tiles + checked dates) |
| `K11` Evidence Verdict Block | `#what-the-evidence-tells-us` | Styled editorial callout in `ArticleProse` |
| `K12` `ObservationalScorecard` | `#start-safely` | 7 measures parsed verbatim from `ARTICLE.md` (zero weights/scores, A4 `@media print` stylesheet) |
| `K13` `SourceRegisterV2` | `#sources` | `comparison.json → sources` (all canonical source entries grouped by `kind`, displaying `sponsorship`, `conflict_of_interest`, `methodology_quality`, `checked`, `note` as plain text — never scores) |
| `K14` Pull Quote | End of `#start-safely` | Styled editorial closing quote in Newsreader Italic |

---

## 7. Preview Security & Production Isolation

Access control is enforced server-side (HTTP `404`), never by banners or `noindex` alone:

1. **Production (`VERCEL_ENV === "production"`):**
   - Preview authorization is **hard-disabled** regardless of environment variables.
   - `POST /api/insights/preview` and `GET /api/insights/preview` always return `404`.
   - Unpublished article slugs (`/insights/<unpublished>`) always return `404`, are excluded from `generateStaticParams()`, `/insights`, `/sitemap.xml`, related articles, and emit zero JSON-LD.
   - Never configure `INSIGHTS_PREVIEW_SECRET` or `INSIGHTS_STAGING_PREVIEW_ENABLED` in production.
2. **Protected Vercel Preview (Preferred for Staging):**
   - Enable Vercel Preview Deployment Protection (team/password auth at Vercel edge) and set `INSIGHTS_STAGING_PREVIEW_ENABLED="true"` **in Preview scope only**.
   - Authorized reviewers access `/insights/proactive-ai-agents` directly behind Vercel's edge gate without sharing static URL secrets.
3. **Short-Lived POST-Only Preview Authorization (Alternative for non-Vercel / local production builds):**
   - **GET `?secret=...` is permanently removed** (returns HTTP `405 Method Not Allowed`) so secrets never leak into browser history, server logs, `Referer` headers, analytics, or shared links.
   - Exchange via `POST /api/insights/preview` with `{ "token": "...", "slug": "proactive-ai-agents" }` or `Authorization: Bearer <token>`.
   - Issues a 1-hour (`Max-Age=3600`) HMAC-signed expiry cookie (`<expUnix>.<hmac>`) with `HttpOnly`, `SameSite=Strict`, `Secure` (HTTPS), `Path=/insights` alongside Next.js `draftMode()`.
   - Logout via `DELETE /api/insights/preview` or `GET /api/insights/preview?exit=1`.
4. **Anti-Caching & Anti-Indexing (`src/middleware.ts`):**
   - Every preview request to `/insights/*` and `/api/insights/*` receives:
     - `Cache-Control: private, no-store, no-cache, must-revalidate`
     - `CDN-Cache-Control: no-store`
     - `Vercel-CDN-Cache-Control: no-store`
     - `X-Robots-Tag: noindex, nofollow, noarchive`
     - `Vary: Cookie`
5. **Unpublished Assets:** Do not place confidential unpublished images in `public/`; placeholder assets have been removed.

---

## 8. Reconciliation Notes (Responses to Editorial Contract §5)

1. **Bundle transport:** Implemented via `scripts/sync-insights-bundle.mjs` (`npm run insights:sync`) with mandatory SHA-256 verification against `publish-manifest.json`.
2. **Source register split (`comparison.json` vs `SOURCES.md`):** `comparison.json → sources` is the canonical machine-readable source register rendered in K13; `SOURCES.md` remains the human editorial companion.
3. **Date placeholder (`[publish date]`):** `METADATA.md → publish_date: null` maps to `publishedAt: null`; the header shows `Facts checked 21 December 2026` during `review` without fabricating a publish date.
4. **Schema.org structured data:** Only `Article` (`Person` author with `jobTitle`, `Organization` publisher, `inLanguage: "en-IN"`) and `BreadcrumbList` are emitted, and **only when `status === "published"`**. No `Review`, `Product`, `AggregateRating`, or `FAQPage` schema is emitted.
5. **Reading time:** Computed via `estimateReadingTimeMinutes()` excluding Markdown tables and `[Category · ID]` evidence tags.
6. **Publish gate:** Requires `publish-manifest.json → publication_approved: true`, `METADATA.md → status: "published"` + real `publishedAt`, zero open rows in `BLOCKERS.md` Section A (any row whose Status cell does not start with `Resolved`), fresh `reverify: true` checks within 48h, and `npm run insights:validate && npm test && npm run build` passing with 0 errors. `status: "review"` is treated identically to `draft` for preview access gating, `noindex`, and exclusion from public listings, sitemap, and JSON-LD.
