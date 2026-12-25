# NWL-001 — Team Grok Nonproduction Website (v1.1)

**Branch:** `team-grok/nwl-v1.1` on `McGeezy0/NWL-Fantasy-Football`
**Directive:** CEO Directive NWL-001-GROK-DEV-001
**Status:** FOR REVIEW — nonproduction technical QA PASS (NOT production release or architecture approval)

## What is on this branch

This branch holds Team Grok's frozen nonproduction build **v1.1** of the Nutsack Weiner League (NWL) website concept, developed by LYRA and independently retested by PROBE - QA.

- `index.html`, `css/styles.css`, `js/` — Flagship homepage (Digital Gridiron identity), Rules & Amendment Center, Ballot Center, and Locker Room (franchise directory, max-2-keeper selector, forum, Championship Vault).
- `assets/` — Recovered NWL primary logo, ORION stadium reference, and helmet reference image (asset rights pending confirmation).
- `docs/` — Architecture & Integration Roadmap, Prioritized Backlog, Source Manifest, and LYRA's v1.1 remediation report.
- `docs/qa/` — PROBE independent QA report for v1.0 (`CONDITIONAL`, DEF-001 Medium mobile horizontal overflow on `#ballots`) and the v1.1 retest report (`PASS`, DEF-001 CLOSED, 0 open defects).

The v1.1 change from v1.0 is a CSS-only fix for DEF-001 plus defensive layout hardening.

## Run locally

No build step, packages, or installs are required.

```bash
cd <this branch checkout>
python3 -m http.server 8000
```

Then open http://localhost:8000/ in a browser. ES modules require serving over HTTP; opening `index.html` directly from the filesystem may not load the scripts.

## Data and integration boundaries

- All league data is **synthetic / nonproduction**. Franchise names, scores, standings, ballots, forum posts, and history are fictional placeholders.
- **Zero real member PII** is included.
- **No live integrations**: no Sleeper API calls, no Telegram bridge, no backend, no authentication. The demo identity selector is explicitly labeled "NOT AUTHENTICATION", and state is in-memory only (resets on reload).
- The approved constitution, ratified voting policy, and official 3-year history are unrecovered; the site labels these gaps rather than inventing rules.

## Branch isolation

- This branch was created from `main`.
- `main` and `development/nwl-starter` were **not modified**, merged into, or overwritten by this work. No pull request to `main` is implied or requested.

## QA scope

PROBE's `PASS` on v1.1 is **scoped technical nonproduction QA only**. It is not production release approval, architecture approval, or formal WCAG certification. The CEO retains sole authority for architecture approval, production deployment, live Sleeper/API integrations, real member data, and any branch merge.
