# AshviTech Insights — Publishing Contract (`Schema v1.0`)

This document defines the deterministic integration contract between AshviTech's editorial workstream (research & claims) and the `ashvi.tech` publishing engine (presentation & delivery).

**Core Principle:** There is only **one source of truth** for factual content. The website reads the canonical editorial package directly via `src/lib/insights/adapter.ts`. Do not maintain parallel copies of article prose, tables, or sources.

---

## 1. Directory & Package Layout

Every publication lives in a URL-safe slug directory under `content/insights/<slug>/` with its approved visual assets under `public/insights/<slug>/`:

```text
content/insights/<slug>/
  ARTICLE.md          # Canonical editorial Markdown body + block embed directives
  METADATA.md         # YAML frontmatter: title, category, lifecycle status, disclosure, methodology, changelog
  SOURCES.md          # Canonical source registry ([S1], [S2], ...)
  comparison.json     # Schema v1.0 structured data blocks (recommendations, matrices, charts, timelines, etc.)
  VISUALS.md          # Visual asset manifest (L1 / L2 / L3 tier, alt text, captions, approval flag)
  BLOCKERS.md         # Pre-publication checklist (- [ ] blocks publish; - [x] resolved)
  CURSOR_HANDOFF.md   # Non-rendered engineering handoff notes

public/insights/<slug>/
  cover.webp          # Approved cover artwork (1600x900 recommended)
  og-image.png        # Optional article-specific Open Graph image (1200x630); falls back to cover or /brand/og-image.png
  *.svg / *.webp      # Approved L2 diagrams or original visual assets
```

Slug rules: lowercase ASCII alphanumeric and hyphens only (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).

---

## 2. Schema Versioning (`schemaVersion: "1.0"`)

- Declare `schemaVersion: "1.0"` in both `METADATA.md` frontmatter and `comparison.json`.
- **Minor additive changes** (optional new fields, new evidence categories, new optional block types) keep major version `1.x`.
- **Breaking structural changes** increment the major version (`2.0`) and require an adapter update before ingestion.
- Build-time validation (`npm run insights:validate`) checks schema compatibility on every build.

---

## 3. Categories & Subtypes

Public-facing Insights categories are intentionally simplified to **four pillars**:

| `category` | Public Label | Purpose |
| --- | --- | --- |
| `research` | **Research** | Technical inquiry, empirical studies, system architecture research. Use `subtype: "technical-research"` for deep technical papers. |
| `guides` | **Guides** | Practical frameworks, evidence-backed evaluations, and architectural playbooks (e.g., `/insights/proactive-ai-agents`). |
| `perspectives` | **Perspectives** | Founder essays and operating viewpoints on AI-native venture creation. |
| `transformation` | **Transformation** | Business transformation insights on operating models, workflows, and enterprise adoption. |

---

## 4. Evidence System & Citation Syntax

**Evidence classification** (what kind of evidence backs a claim) and **source citations** (bibliographic provenance) are separate concepts. Both can attach independently or together to the same claim—including multiple sources and multiple evidence classifications on one claim.

### Registered Evidence Categories

| Canonical ID | Display Label | Editorial Meaning |
| --- | --- | --- |
| `primary-source` | Primary source | Original documentation, specifications, papers, codebases, or official filings. |
| `company-claim` | Company claim | Statement, capability, or benchmark asserted by a vendor without independent verification. |
| `reported` | Reported | Secondary reporting by technical press, analysts, or industry publications. |
| `independent-test` | Independent test | Third-party benchmark, audit, or reproducible external evaluation. |
| `individual-experience` | Individual experience | Practitioner account, operator report, or qualitative field observation. |
| `sources-disagree` | Sources disagree | Credible sources conflict or report materially different outcomes. |
| `our-analysis` | Our analysis | AshviTech's original synthesis, architectural framing, or editorial judgment. |
| `ashvitech-experiment` | AshviTech experiment | First-party reproducible evaluation conducted by AshviTech (extensible registry). |

Future categories can be registered cleanly in `src/lib/insights/evidence.ts`.

### Inline Markdown Notation (in `ARTICLE.md`)

1. **Combined sources + evidence classifications (recommended):**
   - `[S1 | primary-source]`
   - `[S1, S2 | company-claim, independent-test]`
   - `[S2, S3 | reported, sources-disagree]`
2. **Evidence classification without a bibliographic source:**
   - `{ev:our-analysis}`
   - `{ev:individual-experience, our-analysis}`
3. **Standalone citations (or adjacent to `{ev:...}`):**
   - `[S1]`, `[S1, S2]`
   - `[S1, S2] {ev:primary-source, independent-test}` (automatically merged into one restrained inline disclosure trigger)

### Separated Article-Level Metadata (in `METADATA.md`)

Keep sponsorship, methodology limitations, and overall evidence strength **outside** inline claim badges:

```yaml
disclosure:
  sponsorship: "Independent AshviTech publication. No vendor sponsorship or paid placement."
  conflictsOfInterest: "None."
methodology:
  summary: "How sources were selected, verified, and cross-checked."
  evidenceStrength: "moderate" # high | moderate | emerging | preliminary
  evidenceStrengthNote: "Optional rationale for overall evidence strength."
  limitations:
    - "Explicit scope or temporal limitation 1."
    - "Explicit scope or temporal limitation 2."
```

---

## 5. `SOURCES.md` Format

Two deterministic formats are accepted:

**Format A — Standardized Markdown sections (human-readable & git-diff friendly):**
```markdown
### [S1] Official Specification Title
- Source: Publisher or Organization
- Year: 2026
- URL: https://example.com/spec
- Accessed: 2026-12-21
- Type: primary-source
- Note: Optional verification context.
```

**Format B — YAML frontmatter `sources:` array** with fields `{ id, title, source, year, url, accessedAt, evidenceType, note }`.

Every `[S#]` referenced in `ARTICLE.md` or `comparison.json` must resolve to an entry in `SOURCES.md`.

---

## 6. Structured Editorial Components (`comparison.json`)

Embed any schema-driven block inside `ARTICLE.md` using HTML comment directives (all other raw HTML is stripped for security):

| Directive in `ARTICLE.md` | `comparison.json` Array | Reusable Component |
| --- | --- | --- |
| `<!-- block:recommendations:<id> -->` | `recommendations` | `QuickRecommendations` (scenario, recommendation, bestFor, rationale, caveat, evidence, sources) |
| `<!-- block:comparison:<id> -->` | `comparisons` | `ComparisonMatrix` (arbitrary `dimensions`, `subjects`, `cells[subjectId][dimKey]` with per-cell evidence/sources) |
| `<!-- block:findings:<id> -->` | `findings` | `ResearchFindings` (numbered empirical/analytical findings with implications & evidence) |
| `<!-- block:chart:<id> -->` | `charts` | `HorizontalEvidenceChart` (L2 bar/range chart with `unit`, `scaleMax`, optional `rangeMin`/`rangeMax`, evidence) |
| `<!-- block:timeline:<id> -->` | `timelines` | `MilestoneTimeline` (milestone types: `release`, `research`, `adoption`, `standard`, `inflection`, `policy`) |
| `<!-- block:framework:<id> -->` | `frameworks` | `ConceptualFramework` (L2 `layers`, `pillars`, or `grid` conceptual architecture diagrams) |
| `<!-- block:scorecard:<id> -->` | `scorecards` | `PracticalScorecard` (criteria, weight, guidance, strongSignal, warningSignal, evidence) |
| `<!-- table:<id> -->` | `tables` | `ComparisonTable` (simple responsive GFM-style table) |

Article-level **Methodology, Disclosure & Sources** (`#methodology`, `#references`) and **Article Changelog** (`#changelog`) render automatically from `METADATA.md` and `SOURCES.md`.

---

## 7. Visual Assets & Creative System (L1 / L2 / L3)

- **L1 — Editorial Typography:** Handled natively by Newsreader, Inter, JetBrains Mono, callouts (`> [!FINDING]`, `> [!INSIGHT]`, `> [!NOTE]`), and pull quotes.
- **L2 — Structural & Evidence-Driven Visualisation:** Handled by data-driven components (`ComparisonMatrix`, `HorizontalEvidenceChart`, `ConceptualFramework`, `MilestoneTimeline`, `PracticalScorecard`) plus approved original SVG/WebP diagrams under `public/insights/<slug>/`.
- **L3 — Premium Dimensional Metaphors:** Approved original hero artwork declared with `visualLanguage: "L3"` in `METADATA.md` / `VISUALS.md` renders inside an elevated Deep Navy (`#021336`) editorial frame with caption and credit.
- **Asset requirements:**
  - All assets must live locally under `public/insights/<slug>/` (no external hotlinking or `data:` URI embeds).
  - Recommended formats: `.webp` / `.avif` for photography & L3 renders, clean `.svg` for L2 vector diagrams, `.png` (`1200×630`) for `ogImage`.
  - Every entry in `VISUALS.md` must have `approved: true` before `status` can be set to `published`.

---

## 8. Publication Lifecycle & Protected Previews

| `status` | Public `/insights` | `/sitemap.xml` | Related Articles | Direct `/insights/[slug]` (Prod) |
| --- | --- | --- | --- | --- |
| `placeholder` | Hidden | Excluded | Excluded | **HTTP 404** (unless authorized preview) |
| `draft` | Hidden | Excluded | Excluded | **HTTP 404** (unless authorized preview) |
| `review` | Hidden | Excluded | Excluded | **HTTP 404** (unless authorized preview) |
| `archived` | Hidden | Excluded | Excluded | **HTTP 404** (unless authorized preview) |
| `published` | Visible | Included | Eligible | **HTTP 200** (statically generated) |

### Protected Staging / Preview Access

Access control is enforced server-side via HTTP 404 (`notFound()`), never by banners or `noindex` alone:

1. **Local development (`NODE_ENV=development`):** Unpublished routes are accessible locally with `robots: noindex, nofollow`.
2. **Staging / preview deployments:** Set `INSIGHTS_PREVIEW_SECRET` (minimum 16 random characters) in the staging environment only (leave unset in production).
   - Authorize a browser session: `GET /api/insights/preview?secret=<INSIGHTS_PREVIEW_SECRET>&slug=<slug>`
   - This verifies the secret in constant time (`crypto.timingSafeEqual`), sets an `HttpOnly`, `SameSite=Lax` HMAC session cookie scoped to `/insights`, and redirects to `/insights/<slug>`.
   - Exit preview: `GET /api/insights/preview?exit=1`.
3. **Production:** With `INSIGHTS_PREVIEW_SECRET` unset, `/api/insights/preview` returns `404`, and every unpublished article slug returns `404` with zero metadata or JSON-LD emitted.

---

## 9. Build-Time Validation (`npm run insights:validate`)

Runs automatically on `prebuild` before `next build`. For `status: "published"` articles, **any violation fails the build** (exit code 1). For unpublished articles, issues emit warnings so drafts can iterate safely:

- Schema version (`1.0`), URL-safe slug, valid category, ISO dates, title, excerpt, author, and required sponsorship disclosure.
- Unresolved `- [ ]` blockers in `BLOCKERS.md`.
- Leftover `[Placeholder ...]` strings in published articles.
- Missing files in `public/` for `coverImage`, `ogImage`, `VISUALS.md` entries, or inline Markdown images, and unapproved `VISUALS.md` entries.
- Undefined source citations (`[S99]`) in `ARTICLE.md` or `comparison.json`.
- Unknown inline evidence categories (`{ev:...}`).
- Broken internal anchors (`[text](#missing-section)`).
- Missing structured block IDs (`<!-- block:chart:missing -->`).
- Unsafe URLs (`javascript:`, `data:`, `vbscript:`, `//`, `..`) anywhere in Markdown or manifests (always an error, even on drafts).

---

## 10. Integration & Update Workflow (Editorial Handoff)

To integrate Claude's final editorial package for `/insights/proactive-ai-agents` (or any future publication):

1. **Place the package files** directly into `content/insights/<slug>/`:
   - `ARTICLE.md`
   - `METADATA.md` (keep `status: "review"` during staging QA)
   - `SOURCES.md`
   - `comparison.json`
   - `VISUALS.md`
   - `BLOCKERS.md`
   - `CURSOR_HANDOFF.md`
2. **Place approved visual assets** under `public/insights/<slug>/` and ensure paths match `METADATA.md` and `VISUALS.md`.
3. **Run validation and tests:**
   ```bash
   npm run insights:validate
   npm test
   npm run build
   ```
4. **Preview on desktop & mobile** in local dev or staging preview (`/api/insights/preview?secret=...&slug=<slug>`), verifying typography, inline evidence popovers on touch devices, tables, charts, and sources.
5. **Resolve blockers & publish:** Check off all items in `BLOCKERS.md` (`- [x]`), set `approved: true` in `VISUALS.md`, append a `published` entry to `changelog` in `METADATA.md`, and flip `status: "published"`.
6. **Re-run `npm run insights:validate && npm test && npm run build`** — confirm 0 errors, then open a PR to `main` for final approval before deployment.
7. **Post-publication updates:** Edit the canonical files in `content/insights/<slug>/`, update `updatedAt`, append an `update`, `correction`, or `data-refresh` entry to `changelog` in `METADATA.md`, and re-validate.
