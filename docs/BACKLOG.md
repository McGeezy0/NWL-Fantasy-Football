# NWL-001 Prioritized Backlog (v1.0 Nonproduction Freeze)

- **Project:** Nutsack Weiner League (NWL-001)
- **Assignment:** NWL-001-GROK-DEV-001-L1
- **Date:** 2026-12-24
- **Status:** FOR REVIEW

---

## A. Implemented in v1.0 (Local Nonproduction Sandbox)

| ID | Priority | Item | Notes |
|---|---|---|---|
| NWL-IMP-01 | P0 | Digital Gridiron Flagship Homepage | Exact CR-004 palette, system font stacks, ORION stadium hero, NWL primary logo, 4 equal-width desktop / 2x2 mobile hero actions, motto placement, confirmed facts baseline. |
| NWL-IMP-02 | P0 | 12-Franchise Directory with Helmet Tint Treatments | `helmet-reference.webp` rendered with all 12 proposed CSS tints + text names and initials independent of color; rights-pending disclaimer shown. |
| NWL-IMP-03 | P0 | Rules & Amendment Center | Explicit "Approved Constitution Unavailable" banner, strict separation of confirmed facts vs. CR-004 example topics (`EX-01`–`EX-06`), keyword search, category/type filters, clear-filters, empty state, and local amendment draft creation. |
| NWL-IMP-04 | P0 | Ballot Center UX & Validation | Open/closed ballot handling, no-option validation error, duplicate demo-vote blocking per actor/version, named fictional UTC ledger, F01 demo moderator sample ballot opening, simulation reset. |
| NWL-IMP-05 | P0 | Locker Room: Max-2-Keeper Selector | Interactive roster & keeper selector for all 12 fictional franchises strictly enforcing the confirmed maximum-2-keeper cap with error feedback, live counter, lock/unlock, and clear actions. |
| NWL-IMP-06 | P0 | Locker Room: Searchable Forum & Telegram Callout | 4 CR-004 categories, keyword search, create topic, optional ballot link jumping straight to Ballot Center, replies, own-post edits, F01 pin/hide/restore moderation, and Telegram primary-chat callout. |
| NWL-IMP-07 | P0 | Accessibility & Responsive Engineering | Skip link, semantic landmarks, single active `<h1>`, visible unclipped `:focus-visible` rings, >=44px touch targets, `aria-live="polite"` feedback, `:user-invalid` ARIA sync, reduced-motion + pause toggle, responsive 320px–1440px+ layout. |
| NWL-IMP-08 | P1 | Modular Monolith Codebase & Docs | Clean separation of `fixtures.js`, `domain.js`, `store.js`, `app.js`; Architecture & Roadmap, Backlog, Source Manifest, and SOP-001 report. |

---

## B. Simulated / Synthetic Placeholder in v1.0

| ID | Priority | Item | Current Behavior |
|---|---|---|---|
| NWL-SIM-01 | P0 | Game Center Matchups & Standings | Fictional Week 12 scores and standings for 12 CR-004 demo franchises; no live Sleeper data. |
| NWL-SIM-02 | P0 | Demo Identity Selector (`F01`–`F12`) | Client-side dropdown for UX testing only; explicitly labeled `NOT AUTHENTICATION`. |
| NWL-SIM-03 | P0 | In-Memory State Store | Ballot votes, amendment drafts, keeper picks, and forum posts live in browser RAM only and reset on page reload or reset click. |
| NWL-SIM-04 | P1 | Example Rule Topics & Amendment Drafts | `EX-01`–`EX-06` and local drafts are labeled `example topics only · not ratified rules`. |
| NWL-SIM-05 | P1 | Synthetic Rosters & Keeper Eligibility | Fictional placeholder player names, round costs, and deadlines; only the max-2-keeper cap is confirmed. |
| NWL-SIM-06 | P1 | 3-Year Championship Vault | Acknowledges 3 confirmed seasons exist while displaying unrecovered-record notice + labeled synthetic placeholder scores. |

---

## C. Blocked on CEO Facts, Governance Ratification, or Approvals

| ID | Priority | Blocker | Decision / Input Needed |
|---|---|---|---|
| NWL-BLK-01 | P0 | Official Constitution & Bylaws | Provide or ratify official NWL constitution (keeper eligibility/deadlines, draft order, trade review/veto, scoring/rosters, amendment adoption). |
| NWL-BLK-02 | P0 | Ratified Voting Policy | Define voting eligibility, co-owner vote unit, quorum, passing threshold, abstention effect, ties, visibility, and effective dates before enabling binding votes. |
| NWL-BLK-03 | P0 | Real Franchise & Member Mapping | Supply approved franchise names and member-to-franchise role mapping (kept private/member-only unless authorized). |
| NWL-BLK-04 | P1 | Official 3-Year League History | Recover and verify official champions, runners-up, and final scores for Seasons 1–3. |
| NWL-BLK-05 | P1 | Sleeper Live Read-Only Authorization | Separate CEO authorization to enable read-only Sleeper API sync for league ID `1389361263867334656`. |
| NWL-BLK-06 | P1 | Hosting, Backend & Auth Approval | Approve hosting/database stack (e.g., Cloudflare Pages/Workers + Supabase or alternative), cost ceiling, and public vs. member-only access policy. |
| NWL-BLK-07 | P2 | Asset Rights & Missing Vector Logos | Confirm rights clearance for `helmet-reference.webp`, stadium artwork, and recover/clear `NWL-logo-crest.svg` and `NWL-logo-signal.svg` if desired. |
| NWL-BLK-08 | P2 | Designated GitHub Repository | Explicit CEO designation of an authorized Team Grok repository before any GitHub push or deployment. |
