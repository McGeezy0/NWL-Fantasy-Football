/**
 * NWL-001 Fixtures Module (v1.0 Nonproduction Sandbox)
 * Strictly separates Authoritative Confirmed Project Context from SYNTHETIC PLACEHOLDER data.
 */

export const MAX_KEEPERS = 2; // Confirmed NWL project context
export const DEMO_MODERATOR_ID = "F01"; // CR-004 demo moderator identity

export const CONFIRMED_LEAGUE_FACTS = Object.freeze([
  {
    id: "fact-name",
    label: "League Name",
    value: "Nutsack Weiner League (NWL)",
    note: "Confirmed project context."
  },
  {
    id: "fact-size",
    label: "League Size",
    value: "12 Franchises",
    note: "Confirmed project context. Real member/franchise mapping not in company Drive."
  },
  {
    id: "fact-format",
    label: "Format",
    value: "Keeper / Redraft",
    note: "Confirmed project context. Scoring and draft mechanics not yet ratified."
  },
  {
    id: "fact-keepers",
    label: "Keeper Limit",
    value: "Maximum 2 Keepers",
    note: "Confirmed project context. Eligibility, round costs, and deadlines are synthetic placeholders."
  },
  {
    id: "fact-history",
    label: "League History",
    value: "3 Years Exist (Unrecovered)",
    note: "Three years of history are confirmed; official champions and scores are not recovered."
  },
  {
    id: "fact-sleeper",
    label: "Statistical Authority",
    value: "Sleeper (System of Record)",
    note: "League ID 1389361263867334656 recorded for future roadmap only. Live API calls disabled."
  },
  {
    id: "fact-chat",
    label: "Primary Chat",
    value: "Telegram (Tapatalk Deferred)",
    note: "Confirmed primary communication channel. No live Telegram bridge in this sandbox."
  },
  {
    id: "fact-public",
    label: "Site Visibility",
    value: "Public Site Concept Permitted",
    note: "Member governance votes and forum content are not automatically public."
  }
]);

// CR-004 fictional demo franchise names & 12 proposed CSS helmet tint treatments
// Not real franchise identities; helmet rights pending.
export const SYNTHETIC_FRANCHISES = Object.freeze([
  { id: "F01", name: "Bench Bandits",       initials: "BB", tint: "blue",    tintLabel: "Blue",    record: "9-3", pointsFor: 1512.4, streak: "W3", isDemoMod: true },
  { id: "F02", name: "Chaos Merchants",     initials: "CM", tint: "red",     tintLabel: "Red",     record: "8-4", pointsFor: 1498.6, streak: "W1", isDemoMod: false },
  { id: "F03", name: "Waiver Goblins",      initials: "WG", tint: "green",   tintLabel: "Green",   record: "8-4", pointsFor: 1465.2, streak: "L1", isDemoMod: false },
  { id: "F04", name: "Fourth & Petty",      initials: "FP", tint: "purple",  tintLabel: "Purple",  record: "7-5", pointsFor: 1441.8, streak: "W2", isDemoMod: false },
  { id: "F05", name: "The Punt Club",       initials: "PC", tint: "orange",  tintLabel: "Orange",  record: "7-5", pointsFor: 1409.5, streak: "L1", isDemoMod: false },
  { id: "F06", name: "Red Zone Rascals",    initials: "RZ", tint: "gold",    tintLabel: "Gold",    record: "6-6", pointsFor: 1396.0, streak: "W1", isDemoMod: false },
  { id: "F07", name: "Bye Week Bureau",     initials: "BW", tint: "cyan",    tintLabel: "Cyan",    record: "6-6", pointsFor: 1384.4, streak: "L2", isDemoMod: false },
  { id: "F08", name: "Fumble Factory",      initials: "FF", tint: "dark",    tintLabel: "Dark",    record: "5-7", pointsFor: 1352.9, streak: "W1", isDemoMod: false },
  { id: "F09", name: "Sunday Suspects",     initials: "SS", tint: "white",   tintLabel: "White",   record: "5-7", pointsFor: 1339.1, streak: "L1", isDemoMod: false },
  { id: "F10", name: "The Audible",         initials: "TA", tint: "silver",  tintLabel: "Silver",  record: "4-8", pointsFor: 1318.7, streak: "L3", isDemoMod: false },
  { id: "F11", name: "Pocket Pigeons",      initials: "PP", tint: "magenta", tintLabel: "Magenta", record: "4-8", pointsFor: 1287.3, streak: "W1", isDemoMod: false },
  { id: "F12", name: "False Start Society", initials: "FS", tint: "lime",    tintLabel: "Lime",    record: "3-9", pointsFor: 1244.0, streak: "L2", isDemoMod: false }
]);

// Synthetic Week 12 Game Center matchups
export const SYNTHETIC_MATCHUPS = Object.freeze([
  { id: "M01", week: 12, label: "Spotlight", featured: true,  homeId: "F01", homeScore: 134.8, awayId: "F02", awayScore: 129.4, status: "SYNTHETIC FINAL" },
  { id: "M02", week: 12, label: "Spotlight", featured: true,  homeId: "F03", homeScore: 122.6, awayId: "F04", awayScore: 126.1, status: "SYNTHETIC FINAL" },
  { id: "M03", week: 12, label: "Matchup",   featured: false, homeId: "F05", homeScore: 118.2, awayId: "F06", awayScore: 115.9, status: "SYNTHETIC FINAL" },
  { id: "M04", week: 12, label: "Matchup",   featured: false, homeId: "F07", homeScore: 109.5, awayId: "F08", awayScore: 121.3, status: "SYNTHETIC FINAL" },
  { id: "M05", week: 12, label: "Matchup",   featured: false, homeId: "F09", homeScore: 114.0, awayId: "F10", awayScore: 102.8, status: "SYNTHETIC FINAL" },
  { id: "M06", week: 12, label: "Matchup",   featured: false, homeId: "F11", homeScore: 127.4, awayId: "F12", awayScore: 119.7, status: "SYNTHETIC FINAL" }
]);

// Synthetic 3-Year Championship Vault (explicitly preserving unrecovered official status + labeled PIXEL v0.5 synthetic scores)
export const SYNTHETIC_HISTORY = Object.freeze([
  {
    id: "H-Y3",
    seasonLabel: "Season 3 (Archive Slot 03)",
    officialStatus: "Official champion, runner-up, and final score awaiting approved league records.",
    syntheticResult: "Waiver Goblins over Red Zone Rascals — 128.4 to 119.2",
    badge: "SYNTHETIC PLACEHOLDER — OFFICIAL HISTORY UNRECOVERED"
  },
  {
    id: "H-Y2",
    seasonLabel: "Season 2 (Archive Slot 02)",
    officialStatus: "Official champion, runner-up, and final score awaiting approved league records.",
    syntheticResult: "Chaos Merchants over Bench Bandits — 142.6 to 138.1",
    badge: "SYNTHETIC PLACEHOLDER — OFFICIAL HISTORY UNRECOVERED"
  },
  {
    id: "H-Y1",
    seasonLabel: "Season 1 (Archive Slot 01)",
    officialStatus: "Official champion, runner-up, and final score awaiting approved league records.",
    syntheticResult: "Bench Bandits over Waiver Goblins — 136.8 to 110.5",
    badge: "SYNTHETIC PLACEHOLDER — OFFICIAL HISTORY UNRECOVERED"
  }
]);

// CR-004 Example Rule Topics (EX-01 through EX-06) + initial synthetic amendment drafts
export const INITIAL_RULES_AND_AMENDMENTS = Object.freeze([
  {
    id: "EX-01",
    code: "EX-01",
    recordType: "EXAMPLE_TOPIC",
    category: "Keepers",
    title: "Keeper Declarations",
    summary: "Two keepers maximum is confirmed project context. Remaining details (eligibility, round cost, waiver keepers, declaration deadline, approval evidence) are unknown until ratified.",
    rationale: "CR-004 example topic placeholder awaiting official NWL constitution.",
    authorId: "SYSTEM",
    disclaimer: "Example topics only · not ratified rules · SYNTHETIC PLACEHOLDER"
  },
  {
    id: "EX-02",
    code: "EX-02",
    recordType: "EXAMPLE_TOPIC",
    category: "Draft",
    title: "Draft Administration",
    summary: "Draft order determination, scheduling rules, pick trading, and absentee exceptions remain unratified placeholders pending official league bylaws.",
    rationale: "CR-004 example topic placeholder awaiting official NWL constitution.",
    authorId: "SYSTEM",
    disclaimer: "Example topics only · not ratified rules · SYNTHETIC PLACEHOLDER"
  },
  {
    id: "EX-03",
    code: "EX-03",
    recordType: "EXAMPLE_TOPIC",
    category: "Trades",
    title: "Trade Review",
    summary: "No official trade review window, veto threshold, or commissioner intervention standard is asserted in this prototype.",
    rationale: "CR-004 example topic placeholder awaiting official NWL constitution.",
    authorId: "SYSTEM",
    disclaimer: "Example topics only · not ratified rules · SYNTHETIC PLACEHOLDER"
  },
  {
    id: "EX-04",
    code: "EX-04",
    recordType: "EXAMPLE_TOPIC",
    category: "Scoring",
    title: "Scoring and Rosters",
    summary: "Verified Sleeper league configuration and approved league decisions are required. Do not treat synthetic prototype points as official scoring rules.",
    rationale: "CR-004 example topic placeholder awaiting verified Sleeper rules.",
    authorId: "SYSTEM",
    disclaimer: "Example topics only · not ratified rules · SYNTHETIC PLACEHOLDER"
  },
  {
    id: "EX-05",
    code: "EX-05",
    recordType: "EXAMPLE_TOPIC",
    category: "Governance",
    title: "Amendments and Voting",
    summary: "No ratified voting rules, quorum, vote unit, or adoption thresholds exist. Ballot Center demonstrates UX workflow only.",
    rationale: "CR-004 example topic placeholder awaiting governance ratification.",
    authorId: "SYSTEM",
    disclaimer: "Example topics only · not ratified rules · SYNTHETIC PLACEHOLDER"
  },
  {
    id: "EX-06",
    code: "EX-06",
    recordType: "EXAMPLE_TOPIC",
    category: "Community",
    title: "Telegram Community",
    summary: "Telegram remains the confirmed primary communication platform (Tapatalk deferred). Locker Room threads are lightweight searchable discussion concepts only.",
    rationale: "CR-004 example topic placeholder reflecting confirmed channel context.",
    authorId: "SYSTEM",
    disclaimer: "Example topics only · not ratified rules · SYNTHETIC PLACEHOLDER"
  },
  {
    id: "AMD-DEMO-01",
    code: "AMD-DEMO-01",
    recordType: "SYNTHETIC_DRAFT",
    category: "Keepers",
    title: "Sample Draft: Offseason Keeper Submission Window",
    summary: "SYNTHETIC DRAFT (Ref EX-01): Example placeholder wording proposing a 7-day pre-draft keeper lock window for up to 2 keepers. Not an official proposal.",
    rationale: "Demonstrates local amendment draft rendering alongside CR-004 example topics.",
    authorId: "F01",
    disclaimer: "SYNTHETIC PLACEHOLDER DRAFT · local demo only · not ratified"
  }
]);

// Synthetic Ballots (2 OPEN + 1 CLOSED to demonstrate closed-ballot validation)
export const INITIAL_BALLOTS = Object.freeze([
  {
    id: "BAL-2026-01",
    version: "v1.0",
    status: "OPEN",
    refCode: "EX-01",
    title: "Sample Ballot: Keeper Lock Timing Concept",
    summary: "SYNTHETIC PLACEHOLDER PROPOSAL: Example ballot demonstrating UX for locking up to two keepers before draft night. Policy, quorum, and passing threshold are NOT ratified.",
    openedBy: "F01",
    openedAtUtc: "2026-12-24T18:00:00Z",
    choices: ["Approve", "Reject", "Abstain (example)"],
    quorumNote: "SYNTHETIC PLACEHOLDER — Quorum & threshold unratified; no pass/fail computed.",
    ledger: [
      { actorId: "F02", choice: "Approve", version: "v1.0", timestampUtc: "2026-12-24T18:14:22Z" },
      { actorId: "F03", choice: "Abstain (example)", version: "v1.0", timestampUtc: "2026-12-24T18:29:05Z" }
    ]
  },
  {
    id: "BAL-2026-02",
    version: "v1.0",
    status: "OPEN",
    refCode: "EX-03",
    title: "Sample Ballot: Trade Review Window UX Example",
    summary: "SYNTHETIC PLACEHOLDER PROPOSAL: Illustrative trade review concept ballot. No veto threshold or official review period is asserted.",
    openedBy: "F01",
    openedAtUtc: "2026-12-24T19:00:00Z",
    choices: ["Approve", "Reject", "Abstain (example)"],
    quorumNote: "SYNTHETIC PLACEHOLDER — Quorum & threshold unratified; no pass/fail computed.",
    ledger: [
      { actorId: "F04", choice: "Reject", version: "v1.0", timestampUtc: "2026-12-24T19:11:40Z" }
    ]
  },
  {
    id: "BAL-2026-00",
    version: "v1.0",
    status: "CLOSED",
    refCode: "EX-02",
    title: "Closed Sample Ballot: Preseason Draft Slot Demo",
    summary: "SYNTHETIC PLACEHOLDER (CLOSED): Included to demonstrate closed-ballot validation blocking new submissions.",
    openedBy: "F01",
    openedAtUtc: "2026-12-20T16:00:00Z",
    choices: ["Approve", "Reject", "Abstain (example)"],
    quorumNote: "SYNTHETIC PLACEHOLDER — Closed demo ballot. No official outcome asserted.",
    ledger: [
      { actorId: "F01", choice: "Approve", version: "v1.0", timestampUtc: "2026-12-20T16:05:10Z" },
      { actorId: "F05", choice: "Approve", version: "v1.0", timestampUtc: "2026-12-20T16:22:31Z" },
      { actorId: "F06", choice: "Reject", version: "v1.0", timestampUtc: "2026-12-20T17:04:19Z" }
    ]
  }
]);

// Synthetic Rosters for all 12 fictional franchises (fictional placeholder player names)
const PLAYER_ARCHETYPES = [
  { pos: "QB", round: "Rd 4 (Placeholder)", note: "Synthetic eligibility" },
  { pos: "RB", round: "Rd 2 (Placeholder)", note: "Synthetic eligibility" },
  { pos: "WR", round: "Rd 1 (Placeholder)", note: "Synthetic eligibility" },
  { pos: "WR", round: "Rd 5 (Placeholder)", note: "Synthetic eligibility" },
  { pos: "TE", round: "Rd 6 (Placeholder)", note: "Synthetic eligibility" },
  { pos: "RB", round: "Waiver (Placeholder)", note: "Synthetic eligibility" }
];

const FICTIONAL_LAST_NAMES = [
  "Vance", "Mercer", "Kessler", "Callahan", "Bramwell", "Sutton",
  "Harlow", "Decker", "Pryor", "Langford", "Tatum", "Galloway"
];

const FICTIONAL_FIRST_NAMES = ["Devon", "Marcus", "Trey", "Caleb", "Nolan", "Jalen"];

export function buildSyntheticRosters() {
  const rosters = {};
  SYNTHETIC_FRANCHISES.forEach((franchise, fIdx) => {
    rosters[franchise.id] = PLAYER_ARCHETYPES.map((arch, pIdx) => ({
      id: `${franchise.id}-P${pIdx + 1}`,
      name: `${FICTIONAL_FIRST_NAMES[pIdx]} ${FICTIONAL_LAST_NAMES[(fIdx + pIdx) % FICTIONAL_LAST_NAMES.length]} (Synthetic)`,
      pos: arch.pos,
      roundLabel: arch.round,
      eligibilityNote: arch.note
    }));
  });
  return rosters;
}

// Synthetic initial keeper selections (max 2 enforced)
export const INITIAL_KEEPERS = Object.freeze({
  F01: { selected: ["F01-P2", "F01-P3"], locked: false },
  F02: { selected: ["F02-P1"], locked: false }
});

// Synthetic Locker Room Forum Topics across CR-004 categories
export const INITIAL_FORUM_TOPICS = Object.freeze([
  {
    id: "TOP-01",
    category: "League Business",
    title: "Demo Thread: Reviewing Example Keeper Timing Ballot",
    body: "SYNTHETIC PLACEHOLDER POST: Use the linked sample ballot in Ballot Center to test duplicate-vote blocking and non-persisted ledger recording. Forum threads do not ratify amendments.",
    authorId: "F01",
    createdAtUtc: "2026-12-24T18:05:00Z",
    editedAtUtc: null,
    pinned: true,
    hidden: false,
    linkedBallotId: "BAL-2026-01",
    replies: [
      {
        id: "REP-01",
        authorId: "F02",
        body: "SYNTHETIC REPLY: Tested the Ballot Center ledger. Remember Telegram is still our primary chat.",
        createdAtUtc: "2026-12-24T18:19:00Z",
        editedAtUtc: null
      }
    ]
  },
  {
    id: "TOP-02",
    category: "Trade Talk",
    title: "Demo Trade Block: Looking for RB Depth (Synthetic)",
    body: "SYNTHETIC PLACEHOLDER POST: Testing the Trade Talk category filter. No real roster assets or Sleeper sync are connected.",
    authorId: "F04",
    createdAtUtc: "2026-12-24T19:10:00Z",
    editedAtUtc: null,
    pinned: false,
    hidden: false,
    linkedBallotId: "BAL-2026-02",
    replies: []
  },
  {
    id: "TOP-03",
    category: "Trash Talk",
    title: "Synthetic Week 12 Scoreboard Banter",
    body: "SYNTHETIC PLACEHOLDER POST: Friendly reminder that every score on the Flagship Game Center is fictional demo data until authorized Sleeper integration.",
    authorId: "F03",
    createdAtUtc: "2026-12-24T19:30:00Z",
    editedAtUtc: null,
    pinned: false,
    hidden: false,
    linkedBallotId: "",
    replies: []
  },
  {
    id: "TOP-04",
    category: "General",
    title: "Welcome to the NWL Locker Room Sandbox",
    body: "SYNTHETIC PLACEHOLDER POST: Searchable discussion concept with own-post edits and F01 demo moderation (pin/hide/restore). No private messages, notifications, media uploads, or Telegram sync.",
    authorId: "F01",
    createdAtUtc: "2026-12-24T17:45:00Z",
    editedAtUtc: null,
    pinned: false,
    hidden: false,
    linkedBallotId: "",
    replies: []
  }
]);
