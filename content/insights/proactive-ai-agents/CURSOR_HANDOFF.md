# Content integration handoff for Cursor (rev 2.1)

**Status: RELEASED FOR STAGING INTEGRATION, 2026-12-21 (rev 2.1 the same day).** The publishing contract is new: `creative/editorial/PUBLISHING_CONTRACT.md`. **Please read it first and reply on its §5 open points.**
- The founder approved the editorial direction, and the editorial audit is complete (`CLAIM_AUDIT.md`).
- **Final publication is NOT approved. Do not deploy to production, and do not make the page public or indexable until the founder approves the rendered page.**
- Cursor owns all website code. This package holds content and data only.


## Guide v4 delivery (21 Dec): please read first

The founder had the article rewritten as a practical guide for non-technical readers. **The visual system and components stay; the text, section order and some anchors change.** Status is still `review`, with `publication_approved: false`.

1. **Re-sync:** `npm run insights:sync -- --slug proactive-ai-agents`.
2. **Anchors:**
   - **Removed:** `#why-now`, `#when-to-use-each` and `#limitations`.
   - **Added:** `#workflows`, `#first-agent` and `#research`.
   - The stable-anchor list in `insights.test.ts` needs the same change. METADATA.md has the full list.
3. **Components:** same bindings except K9, which is no longer used. The placement table is in VISUALS.md under "Guide v4 placements".
   - **K4:** show strength in plain words: "Early evidence" for `limited`, "Not yet independently tested" for `insufficient`.
   - **K12:** now has six measures.
4. **No evidence pills in the body.**
   - The guide cites sources in prose, with normal links. `METADATA.evidenceLabels` is `false`.
   - The data still carries full evidence, so K5, K7 and K10 can keep showing source codes in their detail views. Keep them quiet in the default view if you can.
5. **Links:** all external links are absolute `https://` links to official product and help pages, so they shouldn't resolve as site-relative paths.
6. **Research edition:** the research-rich text is kept in `research-edition/` for a possible future Research-category piece. **Don't sync or render it.**
7. **Hero and OG artwork:** unchanged (registered in VISUALS.md front matter). The OG alt and dek were updated in METADATA.md.

## Rev 2.2 delivery (21 Dec)

- **What changed:**
  - The summary's agent-behaviour bullet is split into per-agent sub-points, each with its own tags (nested list).
  - Three quick picks are downgraded to `limited`, with per-agent bases.
  - The follow-up pick's order is now dots, then Claude Duet.
  - §6 item 2 and one §8 line are corrected.
  - Full log: CLAIM_AUDIT.md §F.
- **Data:**
  - `picks[0]` has a new **optional** `evidence_by_agent` list (`agent`, `claim`, `evidence_strength`, `sources`). K4 may show it under the row's basis; ignoring it is fine, because `basis` already carries both qualifications.
  - No other schema change.
- **Status:** still `review`, `publication_approved: false`. The manifest was regenerated (eight files).
- **Rev 2.1** is preserved in `_revisions/rev-2.1/`.
- **Please re-sync:** `npm run insights:sync -- --slug proactive-ai-agents`.

## 1. Files

| File | Use |
|---|---|
| `ARTICLE.md` | Article body. Strip the YAML front matter. Headings carry anchors as `{#id}`: render as `id`, and don't show the braces |
| `comparison.json` | Structured data, **schema_version 2**: labels, products (each field = `value`, `label`, **`evidence`** (a list of `{label, sources}` pairs: render one pill per pair), `sources`, `status`, `checked`, `reverify`, optional `note`), test_coverage (`{level, detail}` per question) with `coverage_levels` and `coverage_note`, timeline, picks, test_findings, test_coverage, sources (with sponsorship / conflict / method attributes) |
| `SOURCES.md` | Human-readable register (generated) |
| `METADATA.md` | Title tag, description, dek, OG, structured data, anchors (JSON block) |
| `VISUALS.md` | **The reusable component set K1–K14** and the L1/L2/L3 visual direction |
| `HERO_ART_BRIEF.md` | Hero concept. **Use concept C (typographic) at staging**; the art arrives later |
| `../../../creative/editorial/evidence-standard.json` | **The seven evidence categories and their explanations.** Read the labels from here, never hard-code them; a reserved eighth category is inactive |
| `publish-manifest.json` | **Hashes of the article, data and standard, written only when validation passes**, plus `publication_approved` (false) and `robots` (`noindex,nofollow`). Verify it in your build (contract §3) |
| `build_package.py` | Editorial-owned. Run `python -X utf8 build_package.py --check` to validate |

**Superseded:** `content/reel-002-proactive-agents/guide/PROACTIVE_AI_AGENTS_GUIDE.md` and the rev 1 handoff. `guide/BLOG_HANDOFF.md` §3 (mobile, Instagram in-app browser) and §5 (UTMs, analytics, no new paid tools) still apply.

## 2. Evidence tags

```
[<Label> · <IDs>]                     [Primary source · S09]   [Independent test · T01–T06]
[<Label> · <IDs>; <Label> · <IDs>]    [Primary source · S01; Reported · R03]
[<Label>]                             [Our analysis]
```

- **Labels:** exactly the active `categories[*].label` in `evidence-standard.json`: Primary source · Company claim · Reported · Independent test · Individual experience · Sources disagree · Our analysis.
- **IDs:**
  - `S` = company page, `T` = hands-on report, `R` = coverage, `C` = context.
  - A range uses an en dash (`T01–T06`).
  - Each ID links to its row in the rendered register (from `comparison.json → sources`).
- **Render (component K2):**
  - one pill per label, with the tooltip = `explain`;
  - "Our analysis" visually distinct (an Ashvi Blue outline);
  - "Sources disagree" may use amber;
  - every other pill neutral.
- **The register (K13)** shows `sponsorship`, `conflict_of_interest` and `methodology_quality` as **text**. Never convert them into scores.

## 3. Data-driven components and unresolved fields

- **Data ↔ components:** see VISUALS.md §2 for the data each component reads and its responsive behaviour.
- **Unresolved values:** where `status` is `"unconfirmed"`, the value is exactly `"Not confirmed"`. Render it as a visible outlined state, **never blank or hidden**. Also:
  - `"conflicting"` renders with the Sources disagree pill;
  - `reverify: true` fields get the "checked" date beside them in the India strip and in the comparison cards.
- **Development isn't blocked by open pricing questions.** Build with the current values; editorial updates the data.

## 4. Consistency rule: disagreement is a failure

- **`ARTICLE.md` and `comparison.json` must not disagree.** The validator fails the build if:
  - a tag uses a category that isn't active;
  - a cited source isn't registered, wasn't opened, or is excluded;
  - an in-page link targets a missing anchor, or any link isn't `#…` or `https://`;
  - a price, percentage or date in the article is missing from the data;
  - a price in the product data is missing from the article;
  - an unconfirmed field isn't marked `Not confirmed`;
  - **a category is used with an incompatible kind of source** (e.g. Primary source citing a news report);
  - **a table cell that renders a data field carries a different category or source than the data** (the comparison, approval, India and timeline tables, the quick-pick strengths and the test-classification levels);
  - `publish-manifest.json` is missing or stale.
- **Don't wire `--check` into the website build.** It needs the editorial workspace. **Verify the manifest hashes instead** (contract §3). Editorial runs the validator before issuing a bundle. If a hash fails, don't patch either file in the website repo: report it to editorial, who will resolve it and re-issue.
- **Remaining limit:** prose claims outside these tables have no field in the data, so the validator can check their category against the kind of source cited, but not against the data. Editorial covers them in the claim audit.

## 5. Non-negotiables

1. **Public, with no gate:** no registration, email gate, pop-up or cookie wall blocking reading.
2. **No affiliate or sponsored links.** Use `rel="noopener"` on outbound links.
3. **The disclosure line** at the top and bottom (METADATA).
4. **No third-party logos, characters, screenshots or product UI.** Type only.
5. **No `Review`, `Product`, `AggregateRating` or `FAQPage` schema.**
6. **"Updated" and "Facts checked" dates** visible under the H1; a changelog at the end.
7. **Stable anchors** as in METADATA. The reel's DM link targets `#when-to-use-each`.
8. **Paper theme** for the whole article (BRAND: one theme per piece), with WCAG AA contrast. Never teal text on light backgrounds.
9. **Fast in the Instagram in-app browser:** static rendering, sized AVIF/WebP images, self-hosted fonts with `font-display: swap`.
10. **Staging stays `noindex`** until publication is approved.

## 6. What to send back

- A **staging URL** (noindex). Editorial will then:
  - proof it at 390 × 844 and at desktop size;
  - check every tag and the "Not confirmed" states;
  - take the real screenshot the reel needs (Reel 002 tracker G6).
- **How updates flow:** does the site read `comparison.json` at build time, or copy it in?
- **Any component in VISUALS §2 you propose to change,** with the reason.
