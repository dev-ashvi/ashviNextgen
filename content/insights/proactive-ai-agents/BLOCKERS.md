# Remaining publication blockers (rev 2)

**Updated 2026-12-21.** Staging integration may proceed. **Publication waits for everything in section A.**

## A. Must clear before publication

| # | Item | Status | Action | Owner |
|---|---|---|---|---|
| B1 | **Founder approval of the revised content** (rev 2) and of the final rendered page | Open | Review `ARTICLE.md` and `CLAIM_AUDIT.md`, then the staging page | Founder |
| B2 | **Google pages read in Kannada.** S12 (release notes) and S05 (overview) were served in Kannada; the facts are our translation | Open | Re-read both in English, from India and ideally from a US session. Confirm the 14 Dec agent entry: free; US/CA/AU/KR; 18+ personal accounts; US-only Google Pay checkout | Editorial |
| B3 | **Re-verify dynamic fields within 48 h of publishing.** These are every `reverify: true` field in `comparison.json`. The stalest is ChatGPT Plus at ₹1,999 (read 17 Dec) | Open | Re-read S01, S02, S03, S04, S08, S09, S10, S12, S13, R24; update the data; re-run the build | Editorial |
| B4 | **R11 TechCrunch ₹1,599:** Gizbot attributes this price to TechCrunch; we haven't confirmed it in TechCrunch's own text | Open | Re-open R11 and confirm, or drop ₹1,599 and keep only "price not confirmed" | Editorial |
| B5 | **Legal statements held back.** The DPDP Act and GST primary texts couldn't be read: MeitY and PIB returned 403, India Code didn't load, the MeitY Gazette PDF wouldn't render in the in-app browser, and the GST Council PDFs gave no extractable text. The article therefore makes **no statement of what the law requires** | Narrowed; not blocking as written | **Optional upgrade:** someone reads DPDP Act §8(1) in the Gazette PDF. If it confirms that a Data Fiduciary stays responsible for processing done on its behalf, insert: "Under India's DPDP Act, 2023, your business remains responsible for personal data processed on its behalf, including by a service provider [Primary source · Act §8(1)]." No GST rate is stated, and none should be without the CBIC/IGST text | Founder or advisor |
| B6 | **Trademark-risk acceptance for product names in type** | Founder approved type-only identification. Formal risk acceptance for names: confirm | One-line confirmation | Founder |
| B7 | **Hero artwork** | Brief ready; concept not chosen | Choose A, B or C. Staging uses C. Publication can use C if the art isn't ready | Founder |
| B8 | **Cursor staging render passes `--check` and the mobile proof** | Not started | See CURSOR_HANDOFF §6 | Cursor + editorial |

## B. Known unknowns: shown as "Not confirmed", not blocking

| Field | Why unknown | How to resolve |
|---|---|---|
| Grok Bot: available in India? | xAI's pricing page names no countries and shows no INR | Read grok.com/pricing from an Indian session, or try sign-up up to (not including) payment |
| Grok Bot: rupee price | Same | Same |
| Claude Duet: rupee price | claude.com/pricing read without rupee prices | Read from India |
| Muse Power plan in India | Sources disagree (₹1,599 / ₹1,999) | The in-app plan screen, or a Meta statement |
| Instinct: price and invite status | Only a competitor's review (R22) says "free"; Geekman says "invite-driven" | Instinct's own site or app |

## C. Shared fact base (Reel 002): coordination

- The corrections queued for `content/shared/proactive-ai-agents/facts.json` are in `FACTS_JSON_PROPOSAL.md`, **including these rev 2 updates:**
  - Gemini agent facts become `official` (S12, S13);
  - the Muse India price drops ₹1,799;
  - Tasks in Gemini has no ₹1,950 plan link;
  - "invite-only" becomes "invite-based".
- **Not applied.** Reel 002's checker reads that file. The reel session was working on 21 Dec and has not been contacted; the message to send is ready in FACTS_JSON_PROPOSAL.md. Apply only with the reel session's agreement, after its render.

## D. Not blockers: decisions already made

- **Founder-approved 2026-12-21:**
  - the title;
  - the seven categories;
  - quick picks near the top;
  - the Indian perspective;
  - the approval section;
  - the scorecard;
  - type-only identification;
  - public access with no registration.
- **No carousel artwork at launch** (CAROUSEL_ASSETS.md).
