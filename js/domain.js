/**
 * NWL-001 Deterministic Domain Logic (v1.0 Nonproduction Sandbox)
 * Pure functions separated from DOM and storage concerns per ORION modular monolith guidance.
 */

import { MAX_KEEPERS, DEMO_MODERATOR_ID } from "./fixtures.js";

export function filterRulesAndAmendments(items, { query = "", category = "ALL", recordType = "ALL" } = {}) {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (category !== "ALL" && item.category !== category) return false;
    if (recordType !== "ALL" && item.recordType !== recordType) return false;
    if (!q) return true;
    const haystack = [item.code, item.title, item.summary, item.category, item.rationale]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function createAmendmentDraft(existingItems, { title, constitutionRef, proposedWording, rationale, authorId }) {
  const cleanTitle = (title || "").trim();
  const cleanWording = (proposedWording || "").trim();
  const cleanRationale = (rationale || "").trim();

  if (cleanTitle.length < 4) {
    return { ok: false, error: "Amendment title must be at least 4 characters." };
  }
  if (cleanWording.length < 10) {
    return { ok: false, error: "Proposed wording must be at least 10 characters." };
  }
  if (cleanRationale.length < 8) {
    return { ok: false, error: "Rationale must be at least 8 characters." };
  }

  const refCategoryMap = {
    "EX-01": "Keepers",
    "EX-02": "Draft",
    "EX-03": "Trades",
    "EX-04": "Scoring",
    "EX-05": "Governance",
    "NEW": "Governance"
  };

  const draftCount = existingItems.filter((i) => i.recordType === "SYNTHETIC_DRAFT").length + 1;
  const code = `AMD-DEMO-${String(draftCount).padStart(2, "0")}`;
  const refLabel = constitutionRef === "NEW" ? "New article / not yet identified" : constitutionRef;

  const newDraft = {
    id: code,
    code,
    recordType: "SYNTHETIC_DRAFT",
    category: refCategoryMap[constitutionRef] || "Governance",
    title: cleanTitle,
    summary: `SYNTHETIC DRAFT (Ref ${refLabel}): ${cleanWording}`,
    rationale: cleanRationale,
    authorId,
    disclaimer: "SYNTHETIC PLACEHOLDER DRAFT · local demo only · not ratified"
  };

  return { ok: true, draft: newDraft, items: [newDraft, ...existingItems] };
}

export function castSimulatedVote(ballots, { ballotId, actorId, choice, nowIso = new Date().toISOString() }) {
  const target = ballots.find((b) => b.id === ballotId);
  if (!target) {
    return { ok: false, error: "Selected ballot could not be found." };
  }
  if (target.status !== "OPEN") {
    return {
      ok: false,
      error: `Ballot ${target.id} is CLOSED. Simulated voting is blocked on closed ballots.`
    };
  }
  if (!choice || !target.choices.includes(choice)) {
    return {
      ok: false,
      error: "Select a ballot option (Approve, Reject, or Abstain) before submitting your simulated vote."
    };
  }

  const alreadyVoted = target.ledger.some(
    (entry) => entry.actorId === actorId && entry.version === target.version
  );
  if (alreadyVoted) {
    return {
      ok: false,
      error: `Duplicate vote blocked: ${actorId} already recorded a simulated vote on ${target.id} (${target.version}).`
    };
  }

  const newEntry = {
    actorId,
    choice,
    version: target.version,
    timestampUtc: nowIso
  };

  const updatedBallots = ballots.map((b) =>
    b.id === ballotId ? { ...b, ledger: [...b.ledger, newEntry] } : b
  );

  return {
    ok: true,
    entry: newEntry,
    ballots: updatedBallots
  };
}

export function openSampleBallot(ballots, { actorId, title, summary, nowIso = new Date().toISOString() }) {
  if (actorId !== DEMO_MODERATOR_ID) {
    return {
      ok: false,
      error: `Only demo moderator ${DEMO_MODERATOR_ID} (Bench Bandits) can open a sample ballot in this demo.`
    };
  }
  const cleanTitle = (title || "").trim();
  const cleanSummary = (summary || "").trim();
  if (cleanTitle.length < 5 || cleanSummary.length < 10) {
    return {
      ok: false,
      error: "Provide a sample ballot title (5+ chars) and synthetic proposal summary (10+ chars)."
    };
  }

  const nextNum = ballots.length + 1;
  const newBallot = {
    id: `BAL-2026-${String(nextNum).padStart(2, "0")}`,
    version: "v1.0",
    status: "OPEN",
    refCode: "EX-05",
    title: cleanTitle,
    summary: `SYNTHETIC PLACEHOLDER PROPOSAL: ${cleanSummary}`,
    openedBy: actorId,
    openedAtUtc: nowIso,
    choices: ["Approve", "Reject", "Abstain (example)"],
    quorumNote: "SYNTHETIC PLACEHOLDER — Quorum & threshold unratified; no pass/fail computed.",
    ledger: []
  };

  return { ok: true, ballot: newBallot, ballots: [newBallot, ...ballots] };
}

export function toggleKeeperSelection(keeperMap, { franchiseId, playerId }) {
  const current = keeperMap[franchiseId] || { selected: [], locked: false };
  if (current.locked) {
    return {
      ok: false,
      error: "Simulated keeper list is locked. Click 'Unlock / Edit Keepers' to make changes."
    };
  }

  const isSelected = current.selected.includes(playerId);
  if (isSelected) {
    const nextSelected = current.selected.filter((id) => id !== playerId);
    return {
      ok: true,
      action: "removed",
      keeperMap: {
        ...keeperMap,
        [franchiseId]: { ...current, selected: nextSelected }
      }
    };
  }

  if (current.selected.length >= MAX_KEEPERS) {
    return {
      ok: false,
      error: `Maximum ${MAX_KEEPERS} keepers reached (confirmed NWL rule). Deselect a keeper before adding another player.`
    };
  }

  return {
    ok: true,
    action: "added",
    keeperMap: {
      ...keeperMap,
      [franchiseId]: { ...current, selected: [...current.selected, playerId] }
    }
  };
}

export function setKeeperLock(keeperMap, { franchiseId, locked }) {
  const current = keeperMap[franchiseId] || { selected: [], locked: false };
  return {
    ...keeperMap,
    [franchiseId]: { ...current, locked: Boolean(locked) }
  };
}

export function clearKeepers(keeperMap, franchiseId) {
  return {
    ...keeperMap,
    [franchiseId]: { selected: [], locked: false }
  };
}

export function filterForumTopics(topics, { category = "ALL", query = "", includeHidden = false } = {}) {
  const q = query.trim().toLowerCase();
  const filtered = topics.filter((topic) => {
    if (topic.hidden && !includeHidden) return false;
    if (category !== "ALL" && topic.category !== category) return false;
    if (!q) return true;
    const replyText = topic.replies.map((r) => r.body).join(" ");
    const haystack = [topic.title, topic.body, topic.category, replyText].join(" ").toLowerCase();
    return haystack.includes(q);
  });

  return filtered.sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

export function createForumTopic(topics, { title, category, body, authorId, linkedBallotId = "", nowIso = new Date().toISOString() }) {
  const cleanTitle = (title || "").trim();
  const cleanBody = (body || "").trim();
  if (cleanTitle.length < 4) {
    return { ok: false, error: "Topic title must be at least 4 characters." };
  }
  if (cleanBody.length < 8) {
    return { ok: false, error: "Message body must be at least 8 characters." };
  }

  const newTopic = {
    id: `TOP-${String(topics.length + 1).padStart(2, "0")}`,
    category: category || "General",
    title: cleanTitle,
    body: cleanBody,
    authorId,
    createdAtUtc: nowIso,
    editedAtUtc: null,
    pinned: false,
    hidden: false,
    linkedBallotId,
    replies: []
  };

  return { ok: true, topic: newTopic, topics: [newTopic, ...topics] };
}

export function addForumReply(topics, { topicId, authorId, body, nowIso = new Date().toISOString() }) {
  const cleanBody = (body || "").trim();
  if (cleanBody.length < 2) {
    return { ok: false, error: "Reply cannot be empty." };
  }
  const reply = {
    id: `REP-${Date.now().toString(36)}`,
    authorId,
    body: cleanBody,
    createdAtUtc: nowIso,
    editedAtUtc: null
  };
  const updated = topics.map((t) =>
    t.id === topicId ? { ...t, replies: [...t.replies, reply] } : t
  );
  return { ok: true, topics: updated };
}

export function editForumTopicBody(topics, { topicId, actorId, newBody, nowIso = new Date().toISOString() }) {
  const cleanBody = (newBody || "").trim();
  if (cleanBody.length < 8) {
    return { ok: false, error: "Edited topic body must be at least 8 characters." };
  }
  const target = topics.find((t) => t.id === topicId);
  if (!target) return { ok: false, error: "Topic not found." };
  if (target.authorId !== actorId) {
    return { ok: false, error: "You can only edit posts authored by your currently selected Demo Actor." };
  }
  const updated = topics.map((t) =>
    t.id === topicId ? { ...t, body: cleanBody, editedAtUtc: nowIso } : t
  );
  return { ok: true, topics: updated };
}

export function toggleTopicModeration(topics, { topicId, actorId, flag }) {
  if (actorId !== DEMO_MODERATOR_ID) {
    return { ok: false, error: `Only demo moderator ${DEMO_MODERATOR_ID} can pin, hide, or restore topics.` };
  }
  const updated = topics.map((t) =>
    t.id === topicId ? { ...t, [flag]: !t[flag] } : t
  );
  return { ok: true, topics: updated };
}
