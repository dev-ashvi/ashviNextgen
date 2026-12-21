---
visuals:
  - id: cover
    src: /insights/proactive-ai-agents/hero-16x9.webp
    mobileSrc: /insights/proactive-ai-agents/hero-4x3-mobile.webp
    alt: "A teal circle takes the first step away from a row of stationary blue circles, illustrating proactive AI."
    width: 1600
    height: 900
    visualLanguage: L2
    classification: geometric editorial illustration
    credit: AshviTech (First Move visual system V1.0)
  - id: cover-mobile
    src: /insights/proactive-ai-agents/hero-4x3-mobile.webp
    alt: "A teal circle takes the first step away from a row of stationary blue circles, illustrating proactive AI."
    width: 1200
    height: 900
    visualLanguage: L2
    classification: geometric editorial illustration
  - id: og
    src: /insights/proactive-ai-agents/og-1200x630.png
    alt: "Proactive AI agents: which one should you use, and for what? AshviTech Insights guide 001."
    width: 1200
    height: 630
    visualLanguage: L1
    classification: typographic share card with the First Move motif
---

# Visual direction: Insights #001 (rev 2)

**Status:** rev 2.1. Paper throughout, type-only identification and no third-party artwork or four-point AI tile are approved (founder, 21 Dec). K6 was revised after founder review. **Hero artwork (approved, integrated by Cursor at 5daad78):** a geometric editorial illustration (First Move visual system V1.0), not an L3 dimensional sculpture. It is declared in the front matter above; the adapter's tier field only accepts L1–L3, so it is filed as L2 with `classification` stating what it is.

## Guide v4 placements (21 Dec): reuse, no new components

| Component | Guide v4 section | Change |
|---|---|---|
| K4 quick picks | `#quick-picks` | Data `picks` rewritten (7 rows). Show strength as the plain words in `STRENGTH_WORDS` ("Early evidence", "Not yet independently tested"), not the category names |
| K6 coverage diagram | `#three-questions` (second table) | Unchanged binding; detail text shortened |
| K5 comparison | `#compare` | Unchanged; now sits after the six product sections |
| K7 claim vs observed | `#approval` ("Approvals: a safety net, not a guarantee") | Unchanged binding |
| K10 India strip | `#india` | Unchanged |
| K12 scorecard | `#start-safely` (the seven-day plan) | Six measures instead of seven; same three columns |
| K14 pull quote | end of `#start-safely` | Unchanged |
| K8 single-test chart | `#tests`, inside the optional research notes | Unchanged binding |
| K11 verdict block | `#what-the-evidence-tells-us`, inside the research notes | Unchanged binding |
| K13 source register | `#sources` | Unchanged |
| K9 timeline | — | Not used in the guide (section removed). Keep the component for the research edition |
| K2/K3 evidence tags and key | — | Not used: the guide cites in prose. `evidenceLabels: false` in METADATA |
| Code blocks | `#workflows`, `#first-agent` | Copyable prompts. A copy button would help readers, if the existing code figure can take one |

## 1. What we're carrying over

Insights is not a technical blog skin. It carries the same visual thinking as Reel 001, Reel 002 and Carousel 001:
- **the three visual languages**, each used whole, never blended (`creative/languages/README.md`);
- **object meanings fixed in Reel 002** (sticky note = an instruction, invoice = money owed, nameplate = a standing responsibility, dashed empty note = a missing instruction);
- **the evidence-first craft of the carousel** (real numbers over conceptual diagrams).

| Language | Its one line | Its job in Insights |
|---|---|---|
| **L1 Editorial typography** | The sentence is the diagram | The H1 lockup, section verdicts, pull quotes, the three questions |
| **L2 Structural and evidence-driven** | Show how it is built | Comparison, evidence tables and charts, the intelligence/initiative/responsibility structure, the scorecard |
| **L3 Premium dimensional metaphor** | One object, one line, one moment | The hero, and at most one more moment in the body |

**Rules carried from BRAND.md and the languages:**
- **Fonts:** Plus Jakarta Sans for claims, Newsreader Italic for the one hinge word or a human voice, Inter for data and labels.
- **Colour:** Ashvi Blue `#003876` is the accent on Paper. Never teal text on a light background; teal only as a non-text mark (rings, rules, chart fills with sufficient contrast). Amber only for warnings and "Sources disagree".
- **Theme:** **Paper throughout, including the hero** (approved 21 Dec; BRAND §1, one theme per piece). The Instagram/OG crop may be Night, because it is a separate piece.
- **No third-party logos, characters, UI or screenshots.** Type only for product names. Original AshviTech artwork is encouraged.
- **No meters, gauges, stars or composite scores** (standard §7).

## 2. Components for Cursor to build (reusable across future Insights)

| ID | Component | Language | Used in #001 | Data | Responsive behaviour |
|---|---|---|---|---|---|
| **K1** | **Hero lockup**: H1 with an optional Newsreader hinge (e.g. "*and for what?*"), dek, byline row with dates and disclosure | L1 | Top | METADATA | Art above the type on mobile, capped at 40 % of the viewport height; side by side ≥ 1024 px |
| **K2** | **Evidence tag**: an inline pill per category, a tooltip with the explanation, and source codes linking to the register | L2 | Throughout | `labels`, `sources` | Pills wrap with their text; below 400 px they collapse to a superscript marker that opens a sheet |
| **K3** | **Evidence key box**: the seven categories, plus "AshviTech did not run these tests" | L2 | After quick picks | `labels` | Collapsible on mobile, open on desktop |
| **K4** | **Quick-pick cards**: job → try first → why → "What the evidence is" as a **word plus basis** (e.g. "Moderate · four tests, all before the 10 Dec update") | L2 | `#quick-picks` | `picks` | 1 column < 768 px, 2 columns ≥ 768, table ≥ 1200 |
| **K5** | **Comparison table / product cards**: each cell shows its value and its tag; "Not confirmed" is visibly styled (outline, not blank) | L2 | `#compare` | `products` | Cards below 768 px; a sticky first column on wide tables |
| **K6** | **Evidence-coverage elevation: where the evidence is built** (see §3) | L2 | `#three-questions` | `test_coverage`, `coverage_levels` | An SVG that scales; three stacked bay cards below 600 px |
| **K7** | **Claim vs observed table** (company statement \| what testers saw) | L2 | `#approval` | `products.approval_*` | Two stacked blocks per agent on mobile |
| **K8** | **Single-test chart**: horizontal bars with the source line and the category under the title | L2 | §6 (AIMultiple coverage) | `test_findings` | Bars full-width; labels above the bars on mobile |
| **K9** | **Milestone timeline**: points coded by type (beta / launch / expansion / restriction) | L2 | `#why-now` | `timeline` | Horizontal SVG ≥ 900 px; vertical list below |
| **K10** | **India status strip**: six tiles (Available / Not available / Not confirmed / Limited) with the checked date | L2 | `#india` | `products.india_*` | 2 × 3 on mobile, 6 × 1 on desktop |
| **K11** | **Verdict block**: a large Jakarta statement with a Newsreader hinge word and an "Our analysis" pill, used for "What the evidence actually tells us" | L1 | §6, §2 close | — | Full-width; 28–36 px type on mobile |
| **K12** | **Scorecard**: the seven measures, a daily-log prompt, the keep-or-drop rule; printable (A4 / print CSS) | L2 | `#start-safely` | static | Single column; print stylesheet |
| **K13** | **Source register**: sortable list with sponsorship, conflict and method columns shown as text | L2 | `#sources` | `sources` | Collapsible groups on mobile |
| **K14** | **Pull quote**: Newsreader Italic, with the attribution and its tag | L1 | "Access was the whole game." | — | — |

## 3. The signature L2 diagram (K6): "Where the evidence is built"

**Rev 2.1, after founder review.** The architectural section-drawing direction stays. The rev 2 version stacked intelligence above two foundations, which implied a hierarchy and suggested that intelligence is settled. It is replaced.

**What the drawing is about.** It maps **the evidence**, meaning what the six reviewed tests looked at. It does **not** map what the products can do. Every mark in it is a statement about a test.

**Drawing (one convention: an elevation, one ground line):**
- **Three bays side by side** on a single ground line, all the same width and height: **Intelligence** · *can it do the work when asked?*, **Initiative** · *can it tell when work is needed?*, **Responsibility** · *can it own an ongoing job?*
  - No bay sits on another, and none is larger. The order is the article's reading order, not a ranking.
- **Inside each bay, six identical columns,** one per test T01–T06, in the same order in every bay. All columns are the same height. The **line style** encodes `test_coverage[*].level`, and nothing else:

| Level (data) | Drawn as | Means |
|---|---|---|
| `measured` | Solid column, Ashvi Blue outline, light fill | The test looked at this. **Not** that the agents did well |
| `partly measured` | Solid outline, diagonal hatch | Looked at in part, e.g. one kind of job or one agent |
| `observed, not scored` | Dotted outline | Noticed and reported, but not measured |
| `not measured` | Dashed ghost outline (scaffold) | **The test didn't look.** A gap in the evidence, not a missing capability |

- **Resulting picture, from the current data:**
  - Intelligence: five solid columns and one hatched.
  - Initiative: two dotted, four dashed.
  - Responsibility: one solid, two hatched, three dashed.
- **Interaction:** tapping or hovering a column shows the test name and the `detail` text. The keyboard and screen-reader version is the article's own table.

**Words on the drawing (L1):**
- **Title:** "Where the evidence is built"
- **Subtitle:** "What six independent tests looked at. Not what the agents can do."
- **Legend:** the four line styles, in the words of the table above.
- **Caption:** "Dashed outlines mark questions the reviewed tests didn't measure. They say nothing about whether a product can do it. The three questions are AshviTech's way of looking at these agents, not a validated framework." [Our analysis · T01–T06]

**Don't:**
- No heights, bar lengths, percentages or scores: coverage isn't a quantity, and the tests' results don't belong in this drawing.
- No stacking, arrows or "foundation" metaphors between bays: there is no claimed dependency or order.
- No colour that reads as good or bad (no green or red). Amber stays reserved for warnings.
- No product names on the drawing: it is about tests.

**Data contract:** `comparison.json → test_coverage[*].{intelligence,initiative,responsibility}.{level,detail}`, `coverage_levels`, `coverage_note`. The validator fails if the article's table and the data disagree on any level.

**Mobile (< 600 px):** three stacked bay cards, each with six labelled row chips (T01–T06) using the same line styles. It must not become a bar chart.

## 4. Body artwork (L3), at most one moment

**Optional §2 illustration, as a three-state strip on one line,** one object per state, so the L3 object budget holds:
1. a yellow **sticky note** "Write the reminder" (an instruction: intelligence);
2. a **dashed empty note** ringed in teal on an overdue invoice (work noticed: initiative);
3. the **nameplate** "RESPONSIBILITY · Payment follow-ups" (owning the job).

On scroll, the line advances, one state at a time. These are Reel 002's own object meanings, so reel viewers recognise them.

## 5. Don't

- No product logos, characters, mascots, app screenshots or recreated interfaces.
- **No four-point star on any AI tile.** Reel 002's AI tile carries one, and next to the words "Gemini agent" it reads as Google's Gemini mark. Use a neutral glyph or no tile.
- No evidence meters, scores or rankings; no "winner" visuals.
- No stock photos of robots, glowing brains or circuit boards.
- No AI-generated imagery that implies a real product's behaviour.
