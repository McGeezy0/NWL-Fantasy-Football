# NWL-001 Architecture & Integration Roadmap

- **Project:** Nutsack Weiner League (NWL-001)
- **Assignment:** NWL-001-GROK-DEV-001-L1
- **Author:** LYRA (Creative Director & Software Developer, Nova Meridian Team Grok)
- **Date:** 2026-12-24
- **Status:** FOR REVIEW (Nonproduction Roadmap — No Backend Provisioned; $0.00 Spend)

---

## 1. Architectural Pattern: Modular Monolith

Aligned with `ORION_NWL-001-ARCH-REVIEW-01_2026-12-24_v0.1.txt`, the v1.0 nonproduction build implements a clean **modular monolith** in native HTML5, CSS3, and ES Modules with zero external runtime dependencies:

| Layer | v1.0 File(s) | Responsibility |
|---|---|---|
| **Presentation / UI** | `index.html`, `css/styles.css`, `js/app.js` | Digital Gridiron visual system, hash routing, accessible DOM rendering, ARIA live announcements, delegated event handling. |
| **Deterministic Domain Logic** | `js/domain.js` | Pure, side-effect-free rules & workflows (max-2-keeper cap enforcement, ballot vote validation & duplicate blocking, search/filter predicates, forum moderation rules). |
| **Fixtures / Data Boundary** | `js/fixtures.js` | Strict separation between Confirmed Project Context and clearly labeled `SYNTHETIC PLACEHOLDER` fixtures. |
| **State / Persistence Abstraction** | `js/store.js` | Explicit in-memory simulated store (`createStore`) designed to be swapped cleanly for an authenticated transactional API client in future phases. |
| **External Adapters (Future)** | *Not provisioned in v1.0* | Read-only Sleeper ingestion adapter and optional Telegram announcement links, strictly gated behind CEO approval. |

---

## 2. Fantasy League Engine Evaluation

- **Scope Boundary:** Sleeper is the confirmed statistical system of record. The NWL web application must **not** reimplement official fantasy scoring formulas, recalculate live NFL player statistics, or infer official playoff tie-breakers or rankings without verified Sleeper league settings and ratified league bylaws.
- **v1.0 Implementation:** All domain functions in `js/domain.js` are deterministic pure functions operating over synthetic fixtures. The only league-rule constraint enforced in v1.0 is the confirmed **Maximum 2 Keepers** cap (`MAX_KEEPERS = 2`).
- **Future Phase:** Introduce versioned domain schemas for ratified bylaws (keeper eligibility, round-cost valuation, draft pick ownership, trade review windows) only after CEO/league ratification.

---

## 3. Persistence & Concurrency

- **Known Prototype Limitation (Source Register §7):** Browser `localStorage` and whole-snapshot client writes cannot provide shared multi-user persistence and are vulnerable to stale-snapshot overwrites and race conditions across tabs or devices.
- **v1.0 Choice:** v1.0 intentionally uses an **explicitly non-persisted in-memory store** (`js/store.js`) with a visible `SIMULATED / NON-PERSISTED` banner and one-click simulation reset so no reviewer or user mistakes browser state for a shared backend.
- **Future Shared Persistence Requirements:**
  - Relational transactional database with ACID guarantees (e.g., PostgreSQL) using normalized tables (`franchises`, `members`, `amendment_drafts`, `ballots`, `ballot_votes`, `audit_events`, `forum_topics`, `forum_replies`, `keeper_declarations`).
  - Optimistic concurrency control (`row_version` / `ETag`) on mutable entities (drafts, forum edits, keeper locks) to prevent lost updates.
  - Database-level uniqueness constraints and server-side timestamps (UTC) rather than client-supplied timestamps.

---

## 4. Authentication & Authorization

- **Critical v1.0 Boundary:** The global Demo Identity Selector (`F01`–`F12`) in v1.0 is strictly a UX testing tool and is labeled `DEMO IDENTITY SELECTOR — NOT AUTHENTICATION`.
- **Future Identity Model:**
  - Server-side session authentication (e.g., passkeys/WebAuthn or OAuth/magic-link) bound explicitly to verified league members.
  - **Sleeper identity is NOT authentication proof:** A public Sleeper username or roster ID can be read by anyone and must never be accepted as proof of identity without commissioner-verified binding to an authenticated account.
  - **Franchise-to-Member Binding:** Explicit mapping table supporting single owners and potential co-owners once league policy defines co-owner voting units.
  - **Deny-by-Default RBAC:** Roles (`PUBLIC_VISITOR`, `LEAGUE_MEMBER`, `COMMISSIONER_MOD`) enforced server-side on every endpoint and database policy (Row-Level Security).

---

## 5. Voting Integrity (Ballot Center)

No ratified NWL voting rules exist yet. Before any live binding vote can run:

1. **Immutable Proposal Freezing:** When a ballot opens, freeze the exact proposal text, constitution reference, and `proposal_version` hash so wording cannot change mid-vote.
2. **Server-Enforced Unique Vote Constraint:** Enforce `UNIQUE (ballot_id, proposal_version, voting_unit_id)` in the database **only after** the league ratifies the official voting unit (e.g., one vote per franchise vs. per co-owner) and eligibility rules.
3. **Append-Only Audit Log:** Record every ballot open, vote cast, closure, and administrative action in an append-only audit table with server UTC timestamps and idempotency keys (`Idempotency-Key` header) to prevent double-submit anomalies.
4. **Policy-Driven Tallying:** Quorum, passing threshold (simple majority vs. supermajority), abstention treatment, tie-breaking, and ballot visibility (open named ledger vs. sealed until close) must be configured from ratified bylaws—never hardcoded or inferred.
5. **No Binding Effect Without Approval:** Until CEO and league governance approve the live system, all ballots remain non-binding UX demonstrations.

---

## 6. Eventual Sleeper Integration (Read-Only Contract Only)

- **Recorded Reference:** Sleeper League ID `1389361263867334656` (2026 NFL, 12 rosters) is documented in the source register for future roadmap alignment.
- **v1.0 Compliance:** **Zero live Sleeper API calls** are made in v1.0, and no real Sleeper snapshot is embedded.
- **Planned Read-Only Adapter Contract (Gated Behind Separate Authorization):**
  - Server-side scheduled/cached read-only fetches against Sleeper public league endpoints (`/v1/league/1389361263867334656`, `/rosters`, `/users`, `/matchups/{week}`) routed through a backend proxy—never direct uncached browser calls.
  - Explicit **exact league scope** validation (reject mismatched league IDs).
  - Visible `Last Synced (UTC / PT)` freshness timestamp and graceful labeled fallback state if Sleeper is unreachable.
  - Strict PII hygiene: do not expose private member contact details; map only approved display names/franchise labels.

---

## 7. Public vs. Member-Only Boundary

- Confirmed project context permits a **public website concept** (e.g., Digital Gridiron brand showcase, approved public league overview, sanitized public standings/history once authorized).
- **Member governance data is NOT automatically public:** Ballot ledgers, individual franchise votes, amendment deliberations, Locker Room discussion threads, and member-to-franchise mappings must default to **authenticated member-only** access unless explicitly cleared by the league.

---

## 8. Unapproved Future Hosting & Stack Candidates

Per ORION's architecture review, **Cloudflare Pages/Workers** (static frontend + edge API) paired with **Supabase** (PostgreSQL + Auth + RLS) are noted as low-cost future candidates for a production phase. **These are unapproved recommendations only**—no accounts, projects, repositories, or paid services have been provisioned under this $0.00 nonproduction assignment.
