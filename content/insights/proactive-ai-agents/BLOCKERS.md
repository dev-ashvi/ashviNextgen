# Remaining publication blockers (rev 2.1)

**Updated 2026-12-21.** The article is in **review** status: staging integration only, behind protected preview access, with `noindex`. **Publication waits for every Open row in section A.**

**Status convention:** the Status cell starts with **Open** or **Resolved**, with no formatting. The website's gate counts every row whose status doesn't start with "Resolved" as open.

## A. Must clear before publication

| # | Item | Status | Action | Owner |
|---|---|---|---|---|
| B1 | **Founder approval of the final rendered page** | Open. Rev 2.1 is approved for staging only | Review the protected staging page once Cursor shares it | Founder |
| B2 | **Google pages read in Kannada** | Resolved 21 Dec. S12 and S13 re-read in English; facts confirmed. S05 (a former product name only) is still Kannada | — | — |
| B3 | **Re-verify dynamic fields within 48 h of publishing.** These are every `reverify: true` field in `comparison.json`; the stalest is ChatGPT Plus at ₹1,999 (read 17 Dec) | Open. Deliberately held for the final pre-publication window | Re-read S01, S02, S03, S04, S08, S09, S10, S12, S13, R24; update the data; rebuild | Editorial |
| B4 | **Muse rupee prices** | Resolved 21 Dec as "Sources disagree". TechCrunch's own text gives ₹1,599; ₹1,999 is the Indian Express via Gizbot (the original couldn't be opened); Reuters dropped | Optional: confirm ₹1,999 at the Indian Express | — |
| B5 | **Legal statements** | Resolved by narrowing. The article states no legal requirement, and the section won't be expanded without verified statutory sources and applicability checks (founder, 21 Dec) | — | — |
| B6 | **Plain-text product names** | Resolved 21 Dec. The founder approved plain-text names for factual identification, without implying affiliation or endorsement. The disclosure line says so | — | — |
| B7 | **Hero artwork** | Open. The founder is developing the original artwork separately; staging uses the type-only hero. Don't commission or generate | Founder approves the artwork, then editorial adds `cover.webp` and the OG image | Founder |
| B8 | **Cursor staging integration**: synced to the current manifest; `insights:validate`, tests and build pass; protected preview; mobile and desktop proof | Open | See CURSOR_HANDOFF §6 and the interface in `creative/editorial/PUBLISHING_CONTRACT.md` | Cursor + editorial |
| B9 | **Standard v1.1 and publishing contract** | Resolved 21 Dec. Standard v1.1 approved. Contract v0.1 approved for staging, subject to final interface alignment with Cursor (that alignment is tracked under B8) | — | — |

## B. Known unknowns: shown as "Not confirmed", not blocking

| Field | Why unknown | How to resolve |
|---|---|---|
| Grok Bot: available in India? | xAI's pricing page names no countries and shows no INR | Read grok.com/pricing from an Indian session, or try sign-up up to (not including) payment |
| Grok Bot: rupee price | Same | Same |
| Claude Duet: rupee price | claude.com/pricing read without rupee prices | Read from India |
| Muse Power plan in India | Sources disagree (₹1,599 / ₹1,999) | The in-app plan screen, or a Meta statement |
| Instinct: price and invite status | Only a competitor's review (R22) says "free"; Geekman says "invite-driven" | Instinct's own site or app |

## C. Shared fact base (Reel 002): done

- **Applied 21 Dec** with the Reel 002 session's agreement. A snapshot and changelog were kept, and all checks pass, including `tsc` for the motion bundle. The founder accepted it on 21 Dec.
- **Reel 002:** no change is needed to the spoken script or on-screen text. Its internal notes have been updated.
- **Carousel 001:** two corrections were sent to the carousel owner (`facts_update/CAROUSEL_CORRECTIONS.md`). They aren't a blocker for this article.

## D. Not blockers: decisions already made

- **Founder-approved 2026-12-21 (rev 2.1 decisions):** standard v1.1; publishing contract v0.1 for staging; claim-keyed validation, source-category checks, deliberate-error tests and correction history; manual review for narrative claims; the three-bay diagram; plain-text product names; Paper throughout; type-only staging hero; review status with protected preview and noindex.
- **Founder-approved 2026-12-21 (rev 2 decisions):** editorial standard v1.0; descriptive evidence strength; corrections policy; separate sponsorship and method metadata; Paper throughout; exclusion of third-party artwork and the four-point AI tile; type-only staging hero; AshviTech experiment stays reserved.
- **Founder-approved 2026-12-21 (rev 1 decisions):**
  - the title;
  - the seven categories;
  - quick picks near the top;
  - the Indian perspective;
  - the approval section;
  - the scorecard;
  - type-only identification;
  - public access with no registration.
- **No carousel artwork at launch** (CAROUSEL_ASSETS.md).
