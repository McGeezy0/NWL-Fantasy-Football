/**
 * NWL-001 UI Controller & Router (v1.0 Nonproduction Sandbox)
 * Zero external dependencies, zero inline event handlers, WCAG keyboard accessible.
 */

import {
  MAX_KEEPERS,
  DEMO_MODERATOR_ID,
  CONFIRMED_LEAGUE_FACTS,
  SYNTHETIC_FRANCHISES,
  SYNTHETIC_MATCHUPS,
  SYNTHETIC_HISTORY
} from "./fixtures.js";
import {
  filterRulesAndAmendments,
  createAmendmentDraft,
  castSimulatedVote,
  openSampleBallot,
  toggleKeeperSelection,
  setKeeperLock,
  clearKeepers,
  filterForumTopics,
  createForumTopic,
  addForumReply,
  editForumTopicBody,
  toggleTopicModeration
} from "./domain.js";
import { createStore } from "./store.js";

const store = createStore();

const FRANCHISE_BY_ID = Object.fromEntries(
  SYNTHETIC_FRANCHISES.map((f) => [f.id, f])
);

const VALID_VIEWS = new Set(["flagship", "rulebook", "ballots", "locker-room"]);
const FLAGSHIP_ANCHORS = new Set(["game-center", "standings", "franchises", "history-preview"]);

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function franchiseLabel(id) {
  const f = FRANCHISE_BY_ID[id];
  return f ? `${f.id} — ${f.name}` : id;
}

function announce(message) {
  const el = document.getElementById("global-announcer");
  if (!el) return;
  el.textContent = "";
  window.setTimeout(() => {
    el.textContent = message;
  }, 30);
}

function setFeedback(containerId, type, message) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!message) {
    el.innerHTML = "";
    return;
  }
  const cls =
    type === "error"
      ? "feedback-banner feedback-err"
      : type === "ok"
      ? "feedback-banner feedback-ok"
      : "feedback-banner feedback-info";
  el.innerHTML = `<div class="${cls}" role="status">${escapeHtml(message)}</div>`;
}

/* ==========================================================================
   Accessible :user-invalid ARIA Sync (modern-web-guidance)
   ========================================================================== */
function initAccessibleValidationSync() {
  const updateAria = (event) => {
    const input = event.target;
    if (!input || !input.matches || !input.matches("input, textarea, select")) return;
    const isInvalid = CSS.supports("selector(:user-invalid)")
      ? input.matches(":user-invalid")
      : !input.checkValidity();
    if (isInvalid) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  };

  document.addEventListener("blur", updateAria, true);
  document.addEventListener("input", (event) => {
    const input = event.target;
    if (!input || !input.matches || !input.matches("input, textarea, select")) return;
    if (input.getAttribute("aria-invalid") === "true") {
      updateAria(event);
    }
  });
}

/* ==========================================================================
   Navigation & Routing
   ========================================================================== */
function activateView(viewName, { scrollToAnchor = null, focusMain = false } = {}) {
  const targetView = VALID_VIEWS.has(viewName) ? viewName : "flagship";
  store.setState({ activeView: targetView });

  document.querySelectorAll(".module-view").forEach((section) => {
    const isMatch = section.dataset.view === targetView;
    section.hidden = !isMatch;
  });

  document.querySelectorAll(".nav-link[data-nav]").forEach((link) => {
    if (link.dataset.nav === targetView) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // Close mobile menu after navigating
  const nav = document.getElementById("primary-nav");
  const navToggle = document.getElementById("nav-toggle");
  if (nav && navToggle) {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (scrollToAnchor) {
    const anchorEl = document.getElementById(scrollToAnchor);
    if (anchorEl) {
      anchorEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
  }

  if (focusMain) {
    const main = document.getElementById("main-content");
    if (main) main.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

function handleHashRoute() {
  const raw = window.location.hash.replace(/^#/, "").trim();
  if (!raw || raw === "flagship") {
    activateView("flagship");
  } else if (FLAGSHIP_ANCHORS.has(raw)) {
    activateView("flagship", { scrollToAnchor: raw });
  } else if (VALID_VIEWS.has(raw)) {
    activateView(raw);
  } else {
    activateView("flagship");
  }
}

/* ==========================================================================
   Global Demo Actor Selector
   ========================================================================== */
function renderActorSelector() {
  const select = document.getElementById("global-actor-select");
  const hint = document.getElementById("actor-role-hint");
  const state = store.getState();

  if (select && select.options.length === 0) {
    select.innerHTML = SYNTHETIC_FRANCHISES.map((f) => {
      const modTag = f.isDemoMod ? " (Demo Moderator)" : "";
      return `<option value="${escapeHtml(f.id)}">${escapeHtml(f.id)} · ${escapeHtml(f.name)}${modTag}</option>`;
    }).join("");
  }

  if (select) {
    select.value = state.activeActorId;
  }

  const active = FRANCHISE_BY_ID[state.activeActorId];
  if (hint && active) {
    hint.textContent = active.isDemoMod
      ? "Role: Demo Moderator (F01 can open sample ballots & pin/hide forum threads)"
      : "Role: Demo Franchise Actor (no real auth)";
  }
}

/* ==========================================================================
   Module 1: Flagship Renderers
   ========================================================================== */
function renderConfirmedFacts() {
  const grid = document.getElementById("confirmed-facts-grid");
  const rbList = document.getElementById("rb-confirmed-list");

  if (grid) {
    grid.innerHTML = CONFIRMED_LEAGUE_FACTS.map(
      (fact) => `
      <article class="fact-card">
        <span class="fact-label">${escapeHtml(fact.label)}</span>
        <p class="fact-value">${escapeHtml(fact.value)}</p>
        <p class="fact-note">${escapeHtml(fact.note)}</p>
      </article>
    `
    ).join("");
  }

  if (rbList) {
    rbList.innerHTML = CONFIRMED_LEAGUE_FACTS.map(
      (fact) => `
      <div class="confirmed-item">
        <strong>${escapeHtml(fact.label)}: ${escapeHtml(fact.value)}</strong>
        <span class="muted-note">${escapeHtml(fact.note)}</span>
      </div>
    `
    ).join("");
  }
}

function renderGameCenter() {
  const grid = document.getElementById("game-center-grid");
  if (!grid) return;
  const filter = store.getState().gameCenterFilter;

  const list = SYNTHETIC_MATCHUPS.filter((m) => {
    if (filter === "close") return Math.abs(m.homeScore - m.awayScore) < 10;
    if (filter === "featured") return m.featured;
    return true;
  });

  grid.innerHTML = list
    .map((m) => {
      const home = FRANCHISE_BY_ID[m.homeId];
      const away = FRANCHISE_BY_ID[m.awayId];
      const homeLead = m.homeScore >= m.awayScore;
      return `
      <article class="matchup-card">
        <div class="matchup-meta">
          <span>WEEK ${m.week} · ${escapeHtml(m.label)}</span>
          <span class="badge badge-synthetic">${escapeHtml(m.status)}</span>
        </div>
        <div class="matchup-row ${homeLead ? "is-leading" : ""}">
          <div class="matchup-team">
            <span class="team-initials">${escapeHtml(home.initials)}</span>
            <span>${escapeHtml(home.name)}</span>
          </div>
          <span class="matchup-score">${m.homeScore.toFixed(1)}</span>
        </div>
        <div class="matchup-row ${!homeLead ? "is-leading" : ""}">
          <div class="matchup-team">
            <span class="team-initials">${escapeHtml(away.initials)}</span>
            <span>${escapeHtml(away.name)}</span>
          </div>
          <span class="matchup-score">${m.awayScore.toFixed(1)}</span>
        </div>
      </article>
    `;
    })
    .join("");
}

function renderStandings() {
  const tbody = document.getElementById("standings-tbody");
  if (!tbody) return;
  const keepers = store.getState().keepers;

  tbody.innerHTML = SYNTHETIC_FRANCHISES.map((f, idx) => {
    const count = keepers[f.id]?.selected?.length || 0;
    return `
      <tr>
        <td class="mono-cell">#${idx + 1}</td>
        <td>
          <span class="team-initials">${escapeHtml(f.initials)}</span>
          <strong>${escapeHtml(f.name)}</strong>
          <span class="muted-note">(${escapeHtml(f.id)})</span>
        </td>
        <td class="mono-cell">${escapeHtml(f.record)}</td>
        <td class="mono-cell">${f.pointsFor.toFixed(1)}</td>
        <td class="mono-cell">${escapeHtml(f.streak)}</td>
        <td class="mono-cell">${count}/${MAX_KEEPERS}</td>
      </tr>
    `;
  }).join("");
}

function renderFlagshipFranchises() {
  const grid = document.getElementById("flagship-franchises-grid");
  if (!grid) return;

  grid.innerHTML = SYNTHETIC_FRANCHISES.map(
    (f) => `
    <article class="franchise-card">
      <div class="helmet-thumb-wrap">
        <img
          src="assets/helmet-reference.webp"
          alt="${escapeHtml(f.name)} (${escapeHtml(f.initials)}) demo helmet — ${escapeHtml(f.tintLabel)} tint variation"
          class="helmet-img tint-${escapeHtml(f.tint)}"
          width="54"
          height="54"
          loading="lazy"
        >
      </div>
      <div class="franchise-card-info">
        <h3>${escapeHtml(f.name)}</h3>
        <p class="franchise-card-meta">${escapeHtml(f.id)} · [${escapeHtml(f.initials)}] · Tint: ${escapeHtml(f.tintLabel)}</p>
        <p class="muted-note">Synthetic demo franchise</p>
      </div>
    </article>
  `
  ).join("");
}

function renderHistoryVaults() {
  const cardsHtml = SYNTHETIC_HISTORY.map(
    (h) => `
    <article class="history-card">
      <span class="badge badge-synthetic">${escapeHtml(h.badge)}</span>
      <h3 class="history-season">${escapeHtml(h.seasonLabel)}</h3>
      <p class="history-official-note"><strong>Official Record:</strong> ${escapeHtml(h.officialStatus)}</p>
      <div class="history-synthetic-box">
        <strong>Synthetic Prototype Example:</strong><br>
        ${escapeHtml(h.syntheticResult)}
      </div>
    </article>
  `
  ).join("");

  const flagshipGrid = document.getElementById("flagship-history-grid");
  const lockerGrid = document.getElementById("locker-history-grid");
  if (flagshipGrid) flagshipGrid.innerHTML = cardsHtml;
  if (lockerGrid) lockerGrid.innerHTML = cardsHtml;
}

/* ==========================================================================
   Module 2: Rules & Amendment Center Renderer
   ========================================================================== */
function renderRulesModule() {
  const state = store.getState();
  const filtered = filterRulesAndAmendments(state.rulesAndAmendments, state.rulesFilters);
  const countEl = document.getElementById("rules-results-count");
  const listEl = document.getElementById("rules-list");

  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${state.rulesAndAmendments.length} synthetic example records.`;
  }

  if (!listEl) return;

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <p><strong>No matching example topics or synthetic drafts found.</strong></p>
        <p>Try clearing your search query or switching category/type filters.</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered
    .map((item) => {
      const typeBadge =
        item.recordType === "EXAMPLE_TOPIC"
          ? '<span class="badge badge-synthetic">CR-004 EXAMPLE TOPIC</span>'
          : '<span class="badge badge-cyan">SYNTHETIC DRAFT</span>';
      return `
      <article class="rule-card">
        <div class="rule-card-top">
          <span class="rule-code">${escapeHtml(item.code)} · ${escapeHtml(item.category)}</span>
          ${typeBadge}
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.summary)}</p>
        <p class="muted-note"><strong>Rationale:</strong> ${escapeHtml(item.rationale)}</p>
        <div class="rule-disclaimer">${escapeHtml(item.disclaimer)}</div>
      </article>
    `;
    })
    .join("");
}

/* ==========================================================================
   Module 3: Ballot Center Renderer
   ========================================================================== */
function renderBallotModule() {
  const state = store.getState();
  const actorEl = document.getElementById("ballot-active-actor");
  const listEl = document.getElementById("ballot-selector-list");
  const detailEl = document.getElementById("ballot-detail-container");
  const modHint = document.getElementById("mod-ballot-hint");
  const modSubmit = document.getElementById("open-ballot-submit");

  if (actorEl) {
    actorEl.textContent = franchiseLabel(state.activeActorId);
  }

  const isMod = state.activeActorId === DEMO_MODERATOR_ID;
  if (modHint) {
    modHint.textContent = isMod
      ? "Active as F01 (Demo Moderator). You may open a new local sample ballot."
      : "Switch Demo Actor to F01 Bench Bandits (Demo Moderator) to open a sample ballot.";
  }
  if (modSubmit) {
    modSubmit.disabled = !isMod;
  }

  if (listEl) {
    listEl.innerHTML = state.ballots
      .map((b) => {
        const isSelected = b.id === state.selectedBallotId;
        const statusBadge =
          b.status === "OPEN"
            ? '<span class="badge badge-confirmed">OPEN</span>'
            : '<span class="badge badge-closed">CLOSED</span>';
        return `
        <button
          type="button"
          class="ballot-tab-btn ${isSelected ? "is-selected" : ""}"
          data-select-ballot="${escapeHtml(b.id)}"
          aria-pressed="${isSelected ? "true" : "false"}"
        >
          <span class="ballot-tab-top">
            <span>${escapeHtml(b.id)} · ${escapeHtml(b.version)}</span>
            ${statusBadge}
          </span>
          <strong>${escapeHtml(b.title)}</strong>
          <span class="muted-note">${b.ledger.length} simulated vote(s)</span>
        </button>
      `;
      })
      .join("");
  }

  const ballot = state.ballots.find((b) => b.id === state.selectedBallotId) || state.ballots[0];
  if (!detailEl || !ballot) return;

  const counts = Object.fromEntries(ballot.choices.map((c) => [c, 0]));
  ballot.ledger.forEach((entry) => {
    if (counts[entry.choice] !== undefined) counts[entry.choice] += 1;
  });

  const actorHasVoted = ballot.ledger.some(
    (e) => e.actorId === state.activeActorId && e.version === ballot.version
  );

  const ledgerRows =
    ballot.ledger.length === 0
      ? '<tr><td colspan="4" class="muted-note">No simulated votes recorded yet.</td></tr>'
      : ballot.ledger
          .map(
            (entry) => `
        <tr>
          <td><strong>${escapeHtml(franchiseLabel(entry.actorId))}</strong></td>
          <td>${escapeHtml(entry.choice)}</td>
          <td class="mono-cell">${escapeHtml(entry.version)}</td>
          <td class="mono-cell">${escapeHtml(entry.timestampUtc)}</td>
        </tr>
      `
          )
          .join("");

  detailEl.innerHTML = `
    <div class="section-header">
      <div>
        <span class="section-kicker">${escapeHtml(ballot.id)} · Ref ${escapeHtml(ballot.refCode)} · ${escapeHtml(ballot.version)}</span>
        <h2 class="section-title">${escapeHtml(ballot.title)}</h2>
      </div>
      <span class="badge ${ballot.status === "OPEN" ? "badge-confirmed" : "badge-closed"}">${escapeHtml(ballot.status)}</span>
    </div>
    <p class="section-intro">${escapeHtml(ballot.summary)}</p>
    <p class="muted-note"><strong>Quorum / Threshold Note:</strong> ${escapeHtml(ballot.quorumNote)}</p>

    <div class="tally-grid" aria-label="Simulated vote counts">
      ${ballot.choices
        .map(
          (choice) => `
        <div class="tally-box">
          <div class="tally-num">${counts[choice]}</div>
          <div class="tally-label">${escapeHtml(choice)}</div>
        </div>
      `
        )
        .join("")}
      <div class="tally-box">
        <div class="tally-num">${ballot.ledger.length}/12</div>
        <div class="tally-label">Simulated Cast</div>
      </div>
    </div>

    <form id="cast-vote-form" data-ballot-id="${escapeHtml(ballot.id)}" novalidate>
      <fieldset class="ballot-choices-fieldset">
        <legend>Cast Simulated Vote as ${escapeHtml(franchiseLabel(state.activeActorId))}</legend>
        ${ballot.choices
          .map(
            (choice, idx) => `
          <label class="radio-option">
            <input type="radio" name="ballotChoice" value="${escapeHtml(choice)}" id="choice-${idx}">
            <span>${escapeHtml(choice)}</span>
          </label>
        `
          )
          .join("")}
      </fieldset>

      <div class="form-actions">
        <button type="submit" class="btn btn-primary">
          Submit Simulated Vote
        </button>
        <span class="muted-note">
          ${
            ballot.status !== "OPEN"
              ? "Closed ballot — submitting will demonstrate the closed-ballot validation block."
              : actorHasVoted
              ? "This demo actor already voted — submitting again will demonstrate duplicate-vote blocking."
              : "In-memory only. No real vote or pass/fail outcome is computed."
          }
        </span>
      </div>
    </form>

    <div class="panel-section">
      <h3 class="subsection-title">Named Fictional Vote Ledger (UTC Timestamps)</h3>
      <div class="table-wrap" role="region" aria-label="Named fictional vote ledger" tabindex="0">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Demo Franchise</th>
              <th scope="col">Choice</th>
              <th scope="col">Version</th>
              <th scope="col">UTC Timestamp</th>
            </tr>
          </thead>
          <tbody>${ledgerRows}</tbody>
        </table>
      </div>
    </div>
  `;
}

/* ==========================================================================
   Module 4: Locker Room Renderer (Keepers & Forum)
   ========================================================================== */
function renderKeeperModule() {
  const state = store.getState();
  const listEl = document.getElementById("locker-franchise-list");
  const panelEl = document.getElementById("keeper-panel");

  if (listEl) {
    listEl.innerHTML = SYNTHETIC_FRANCHISES.map((f) => {
      const isSelected = f.id === state.selectedFranchiseId;
      const count = state.keepers[f.id]?.selected?.length || 0;
      const locked = Boolean(state.keepers[f.id]?.locked);
      return `
        <button
          type="button"
          class="franchise-select-btn"
          role="option"
          aria-selected="${isSelected ? "true" : "false"}"
          data-select-franchise="${escapeHtml(f.id)}"
        >
          <span class="franchise-select-left">
            <img
              src="assets/helmet-reference.webp"
              alt=""
              aria-hidden="true"
              class="helmet-mini tint-${escapeHtml(f.tint)}"
              width="30"
              height="30"
            >
            <span>
              <strong>${escapeHtml(f.name)}</strong><br>
              <span class="muted-note">${escapeHtml(f.id)} · [${escapeHtml(f.initials)}]</span>
            </span>
          </span>
          <span class="badge ${locked ? "badge-gold" : "badge-confirmed"}">${count}/${MAX_KEEPERS}${locked ? " LOCKED" : ""}</span>
        </button>
      `;
    }).join("");
  }

  if (!panelEl) return;
  const franchise = FRANCHISE_BY_ID[state.selectedFranchiseId] || SYNTHETIC_FRANCHISES[0];
  const roster = state.rosters[franchise.id] || [];
  const keeperRecord = state.keepers[franchise.id] || { selected: [], locked: false };
  const selectedIds = keeperRecord.selected;
  const isLocked = keeperRecord.locked;

  panelEl.innerHTML = `
    <div class="keeper-header">
      <div>
        <span class="badge badge-synthetic">FICTIONAL DEMO ROSTER · ELIGIBILITY PLACEHOLDER</span>
        <h3 class="section-title">${escapeHtml(franchise.name)} (${escapeHtml(franchise.id)})</h3>
      </div>
      <div class="keeper-counter" aria-live="polite">
        Keepers Selected: ${selectedIds.length} / ${MAX_KEEPERS}
      </div>
    </div>

    <div class="roster-list">
      ${roster
        .map((player) => {
          const isKept = selectedIds.includes(player.id);
          return `
          <article class="player-card ${isKept ? "is-kept" : ""}">
            <div>
              <div class="player-name">${escapeHtml(player.name)}</div>
              <div class="player-meta">${escapeHtml(player.pos)} · ${escapeHtml(player.roundLabel)}</div>
              <div class="muted-note">${escapeHtml(player.eligibilityNote)}</div>
            </div>
            <button
              type="button"
              class="btn ${isKept ? "btn-primary" : "btn-secondary"}"
              data-toggle-keeper="${escapeHtml(player.id)}"
              aria-pressed="${isKept ? "true" : "false"}"
            >
              ${isKept ? "Kept (Click to Remove)" : "Select Keeper"}
            </button>
          </article>
        `;
        })
        .join("")}
    </div>

    <div class="form-actions">
      <button type="button" class="btn btn-primary" data-keeper-lock="${isLocked ? "unlock" : "lock"}">
        ${isLocked ? "Unlock / Edit Keepers" : "Simulate Keeper Lock-In"}
      </button>
      <button type="button" class="btn btn-ghost" data-keeper-clear="true">
        Clear Keepers
      </button>
      <span class="muted-note">In-memory simulation only. Official keeper deadlines are not yet ratified.</span>
    </div>
  `;
}

function renderForumBallotSelect() {
  const select = document.getElementById("topic-ballot-link");
  if (!select) return;
  const ballots = store.getState().ballots;
  select.innerHTML =
    '<option value="">None (No linked sample ballot)</option>' +
    ballots
      .map(
        (b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.id)} — ${escapeHtml(b.title)}</option>`
      )
      .join("");
}

function renderForumModule() {
  const state = store.getState();
  const listEl = document.getElementById("forum-topics-list");
  if (!listEl) return;

  const isMod = state.activeActorId === DEMO_MODERATOR_ID;
  const visibleTopics = filterForumTopics(state.forumTopics, {
    ...state.forumFilters,
    includeHidden: isMod
  });

  if (visibleTopics.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <p><strong>No synthetic discussion topics match your filters.</strong></p>
        <p>Try clearing search filters or posting a new synthetic topic below.</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = visibleTopics
    .map((topic) => {
      const canEdit = topic.authorId === state.activeActorId;
      const isEditing = state.editingTopicId === topic.id;
      const linkedBallot = topic.linkedBallotId
        ? state.ballots.find((b) => b.id === topic.linkedBallotId)
        : null;

      return `
      <article class="topic-card ${topic.pinned ? "is-pinned" : ""} ${topic.hidden ? "is-hidden-topic" : ""}">
        <div class="topic-header">
          <div class="topic-badges">
            <span class="badge badge-cyan">${escapeHtml(topic.category)}</span>
            <span class="badge badge-synthetic">SYNTHETIC THREAD</span>
            ${topic.pinned ? '<span class="badge badge-gold">PINNED</span>' : ""}
            ${topic.hidden ? '<span class="badge badge-closed">HIDDEN (MOD VIEW)</span>' : ""}
          </div>
          <span class="mono-cell muted-note">${escapeHtml(topic.id)}</span>
        </div>

        <h3 class="topic-title">${escapeHtml(topic.title)}</h3>
        <div class="topic-meta">
          Author: <strong>${escapeHtml(franchiseLabel(topic.authorId))}</strong> · Posted ${escapeHtml(topic.createdAtUtc)}
          ${topic.editedAtUtc ? ` · Edited ${escapeHtml(topic.editedAtUtc)}` : ""}
        </div>

        ${
          isEditing
            ? `
          <form class="edit-box" data-save-edit-topic="${escapeHtml(topic.id)}">
            <label for="edit-body-${escapeHtml(topic.id)}" class="field-label">Edit your synthetic post</label>
            <textarea id="edit-body-${escapeHtml(topic.id)}" class="textarea-control" rows="3" required minlength="8">${escapeHtml(topic.body)}</textarea>
            <div class="form-actions">
              <button type="submit" class="btn btn-primary btn-sm">Save Edit</button>
              <button type="button" class="btn btn-ghost btn-sm" data-cancel-edit="true">Cancel</button>
            </div>
          </form>
        `
            : `<p class="topic-body">${escapeHtml(topic.body)}</p>`
        }

        <div class="topic-actions">
          ${
            linkedBallot
              ? `<button type="button" class="btn btn-outline btn-sm" data-open-linked-ballot="${escapeHtml(linkedBallot.id)}">View Linked Ballot: ${escapeHtml(linkedBallot.id)}</button>`
              : ""
          }
          ${
            canEdit && !isEditing
              ? `<button type="button" class="btn btn-ghost btn-sm" data-start-edit-topic="${escapeHtml(topic.id)}">Edit Own Post</button>`
              : ""
          }
          ${
            isMod
              ? `
            <button type="button" class="btn btn-ghost btn-sm" data-mod-pin="${escapeHtml(topic.id)}">${topic.pinned ? "Unpin" : "Pin"} (F01)</button>
            <button type="button" class="btn btn-ghost btn-sm" data-mod-hide="${escapeHtml(topic.id)}">${topic.hidden ? "Restore" : "Hide"} (F01)</button>
          `
              : ""
          }
        </div>

        <div class="replies-list" aria-label="Replies">
          ${
            topic.replies.length === 0
              ? '<p class="muted-note">No replies yet.</p>'
              : topic.replies
                  .map(
                    (r) => `
              <div class="reply-item">
                <div class="reply-meta"><strong>${escapeHtml(franchiseLabel(r.authorId))}</strong> · ${escapeHtml(r.createdAtUtc)}</div>
                <div>${escapeHtml(r.body)}</div>
              </div>
            `
                  )
                  .join("")
          }
        </div>

        <form class="reply-form" data-reply-topic="${escapeHtml(topic.id)}" novalidate>
          <label for="reply-input-${escapeHtml(topic.id)}" class="sr-only">Write a synthetic reply</label>
          <input type="text" id="reply-input-${escapeHtml(topic.id)}" class="text-input" placeholder="Write a synthetic reply as ${escapeHtml(state.activeActorId)}..." required>
          <button type="submit" class="btn btn-secondary btn-sm">Reply</button>
        </form>
      </article>
    `;
    })
    .join("");
}

function renderAll() {
  renderActorSelector();
  renderConfirmedFacts();
  renderGameCenter();
  renderStandings();
  renderFlagshipFranchises();
  renderHistoryVaults();
  renderRulesModule();
  renderBallotModule();
  renderKeeperModule();
  renderForumBallotSelect();
  renderForumModule();
}

/* ==========================================================================
   Event Wiring (Delegated, Zero Inline Handlers)
   ========================================================================== */
function bindEvents() {
  // Hash router
  window.addEventListener("hashchange", handleHashRoute);

  // Mobile nav toggle
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryNav.classList.toggle("is-open", !expanded);
    });
  }

  // Motion pause toggle
  const motionToggle = document.getElementById("motion-toggle");
  if (motionToggle) {
    motionToggle.addEventListener("click", () => {
      const paused = document.body.classList.toggle("motion-paused");
      motionToggle.setAttribute("aria-pressed", String(paused));
      motionToggle.textContent = paused ? "Resume Motion" : "Pause Motion";
      announce(paused ? "Animations paused." : "Animations resumed.");
    });
  }

  // Global demo actor selector
  const actorSelect = document.getElementById("global-actor-select");
  if (actorSelect) {
    actorSelect.addEventListener("change", (e) => {
      store.setState({ activeActorId: e.target.value, editingTopicId: null });
      renderActorSelector();
      renderBallotModule();
      renderForumModule();
      announce(`Switched simulated demo actor to ${franchiseLabel(e.target.value)}.`);
    });
  }

  // Delegated click handler for nav, filters, ballot selection, keepers, forum controls
  document.addEventListener("click", (e) => {
    const navEl = e.target.closest("[data-nav]");
    if (navEl) {
      e.preventDefault();
      const target = navEl.dataset.nav;
      window.location.hash = target;
      activateView(target, { focusMain: true });
      return;
    }

    const jumpEl = e.target.closest("[data-jump]");
    if (jumpEl) {
      e.preventDefault();
      const anchor = jumpEl.dataset.jump;
      window.location.hash = anchor;
      activateView("flagship", { scrollToAnchor: anchor });
      return;
    }

    // Game Center filters
    const gcBtn = e.target.closest("[data-gc-filter]");
    if (gcBtn) {
      store.setState({ gameCenterFilter: gcBtn.dataset.gcFilter });
      document.querySelectorAll("[data-gc-filter]").forEach((btn) => {
        const active = btn === gcBtn;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      renderGameCenter();
      return;
    }

    // Rules category filters
    const ruleCatBtn = e.target.closest("[data-rule-cat]");
    if (ruleCatBtn) {
      const state = store.getState();
      store.setState({
        rulesFilters: { ...state.rulesFilters, category: ruleCatBtn.dataset.ruleCat }
      });
      document.querySelectorAll("[data-rule-cat]").forEach((btn) => {
        const active = btn === ruleCatBtn;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      renderRulesModule();
      return;
    }

    // Rules recordType filters
    const ruleStatusBtn = e.target.closest("[data-rule-status]");
    if (ruleStatusBtn) {
      const state = store.getState();
      store.setState({
        rulesFilters: { ...state.rulesFilters, recordType: ruleStatusBtn.dataset.ruleStatus }
      });
      document.querySelectorAll("[data-rule-status]").forEach((btn) => {
        const active = btn === ruleStatusBtn;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      renderRulesModule();
      return;
    }

    // Clear rules filters
    if (e.target.closest("#rules-clear-filters")) {
      const searchInput = document.getElementById("rules-search");
      if (searchInput) searchInput.value = "";
      store.setState({
        rulesFilters: { query: "", category: "ALL", recordType: "ALL" }
      });
      document.querySelectorAll("[data-rule-cat]").forEach((btn) => {
        const active = btn.dataset.ruleCat === "ALL";
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      document.querySelectorAll("[data-rule-status]").forEach((btn) => {
        const active = btn.dataset.ruleStatus === "ALL";
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      renderRulesModule();
      return;
    }

    // Ballot selector
    const ballotTab = e.target.closest("[data-select-ballot]");
    if (ballotTab) {
      store.setState({ selectedBallotId: ballotTab.dataset.selectBallot });
      setFeedback("ballot-feedback", "", "");
      renderBallotModule();
      return;
    }

    // Reset ballot simulation
    if (e.target.closest("#ballot-reset-btn")) {
      store.resetBallots();
      renderBallotModule();
      renderForumBallotSelect();
      setFeedback("ballot-feedback", "info", "Ballot simulation reset to initial synthetic state.");
      return;
    }

    // Locker Room: Select franchise
    const franBtn = e.target.closest("[data-select-franchise]");
    if (franBtn) {
      store.setState({ selectedFranchiseId: franBtn.dataset.selectFranchise });
      setFeedback("keeper-feedback", "", "");
      renderKeeperModule();
      return;
    }

    // Locker Room: Toggle keeper
    const keeperBtn = e.target.closest("[data-toggle-keeper]");
    if (keeperBtn) {
      const state = store.getState();
      const result = toggleKeeperSelection(state.keepers, {
        franchiseId: state.selectedFranchiseId,
        playerId: keeperBtn.dataset.toggleKeeper
      });
      if (!result.ok) {
        setFeedback("keeper-feedback", "error", result.error);
        return;
      }
      store.setState({ keepers: result.keeperMap });
      renderKeeperModule();
      renderStandings();
      const count = result.keeperMap[state.selectedFranchiseId].selected.length;
      setFeedback(
        "keeper-feedback",
        "ok",
        `Keeper ${result.action}. ${franchiseLabel(state.selectedFranchiseId)} now has ${count}/${MAX_KEEPERS} simulated keepers selected.`
      );
      return;
    }

    // Locker Room: Lock/unlock keepers
    const lockBtn = e.target.closest("[data-keeper-lock]");
    if (lockBtn) {
      const state = store.getState();
      const lock = lockBtn.dataset.keeperLock === "lock";
      const updated = setKeeperLock(state.keepers, {
        franchiseId: state.selectedFranchiseId,
        locked: lock
      });
      store.setState({ keepers: updated });
      renderKeeperModule();
      setFeedback(
        "keeper-feedback",
        "info",
        lock
          ? `Simulated keepers locked for ${franchiseLabel(state.selectedFranchiseId)} (in-memory only).`
          : `Simulated keepers unlocked for editing.`
      );
      return;
    }

    // Locker Room: Clear keepers
    if (e.target.closest("[data-keeper-clear]")) {
      const state = store.getState();
      const updated = clearKeepers(state.keepers, state.selectedFranchiseId);
      store.setState({ keepers: updated });
      renderKeeperModule();
      renderStandings();
      setFeedback("keeper-feedback", "info", `Cleared simulated keepers for ${franchiseLabel(state.selectedFranchiseId)}.`);
      return;
    }

    // Forum category filter
    const forumCatBtn = e.target.closest("[data-forum-cat]");
    if (forumCatBtn) {
      const state = store.getState();
      store.setState({
        forumFilters: { ...state.forumFilters, category: forumCatBtn.dataset.forumCat }
      });
      document.querySelectorAll("[data-forum-cat]").forEach((btn) => {
        const active = btn === forumCatBtn;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      renderForumModule();
      return;
    }

    // Clear forum filters
    if (e.target.closest("#forum-clear-filters")) {
      const forumSearch = document.getElementById("forum-search");
      if (forumSearch) forumSearch.value = "";
      store.setState({ forumFilters: { query: "", category: "ALL" } });
      document.querySelectorAll("[data-forum-cat]").forEach((btn) => {
        const active = btn.dataset.forumCat === "ALL";
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      renderForumModule();
      return;
    }

    // Open linked ballot from forum thread
    const linkedBallotBtn = e.target.closest("[data-open-linked-ballot]");
    if (linkedBallotBtn) {
      store.setState({ selectedBallotId: linkedBallotBtn.dataset.openLinkedBallot });
      window.location.hash = "ballots";
      activateView("ballots", { focusMain: true });
      renderBallotModule();
      return;
    }

    // Forum edit own post
    const startEditBtn = e.target.closest("[data-start-edit-topic]");
    if (startEditBtn) {
      store.setState({ editingTopicId: startEditBtn.dataset.startEditTopic });
      renderForumModule();
      return;
    }

    if (e.target.closest("[data-cancel-edit]")) {
      store.setState({ editingTopicId: null });
      renderForumModule();
      return;
    }

    // Forum moderation (pin / hide)
    const modPinBtn = e.target.closest("[data-mod-pin]");
    if (modPinBtn) {
      const state = store.getState();
      const res = toggleTopicModeration(state.forumTopics, {
        topicId: modPinBtn.dataset.modPin,
        actorId: state.activeActorId,
        flag: "pinned"
      });
      if (!res.ok) {
        setFeedback("forum-feedback", "error", res.error);
        return;
      }
      store.setState({ forumTopics: res.topics });
      renderForumModule();
      setFeedback("forum-feedback", "ok", "Updated topic pin state (F01 demo moderation).");
      return;
    }

    const modHideBtn = e.target.closest("[data-mod-hide]");
    if (modHideBtn) {
      const state = store.getState();
      const res = toggleTopicModeration(state.forumTopics, {
        topicId: modHideBtn.dataset.modHide,
        actorId: state.activeActorId,
        flag: "hidden"
      });
      if (!res.ok) {
        setFeedback("forum-feedback", "error", res.error);
        return;
      }
      store.setState({ forumTopics: res.topics });
      renderForumModule();
      setFeedback("forum-feedback", "ok", "Updated topic visibility state (F01 demo moderation).");
    }
  });

  // Search inputs
  const rulesSearch = document.getElementById("rules-search");
  if (rulesSearch) {
    rulesSearch.addEventListener("input", (e) => {
      const state = store.getState();
      store.setState({ rulesFilters: { ...state.rulesFilters, query: e.target.value } });
      renderRulesModule();
    });
  }

  const forumSearch = document.getElementById("forum-search");
  if (forumSearch) {
    forumSearch.addEventListener("input", (e) => {
      const state = store.getState();
      store.setState({ forumFilters: { ...state.forumFilters, query: e.target.value } });
      renderForumModule();
    });
  }

  // Delegated submit handler for all forms
  document.addEventListener("submit", (e) => {
    const form = e.target;

    // 1. Amendment Draft Form
    if (form.id === "amendment-draft-form") {
      e.preventDefault();
      const state = store.getState();
      const res = createAmendmentDraft(state.rulesAndAmendments, {
        title: document.getElementById("amend-title")?.value,
        constitutionRef: document.getElementById("amend-ref")?.value,
        proposedWording: document.getElementById("amend-wording")?.value,
        rationale: document.getElementById("amend-rationale")?.value,
        authorId: state.activeActorId
      });
      if (!res.ok) {
        setFeedback("amendment-feedback", "error", res.error);
        return;
      }
      store.setState({ rulesAndAmendments: res.items });
      form.reset();
      renderRulesModule();
      setFeedback(
        "amendment-feedback",
        "ok",
        `Saved synthetic local draft ${res.draft.code} (non-persisted, not ratified).`
      );
      return;
    }

    // 2. Cast Simulated Vote Form
    if (form.id === "cast-vote-form") {
      e.preventDefault();
      const state = store.getState();
      const selectedRadio = form.querySelector('input[name="ballotChoice"]:checked');
      const res = castSimulatedVote(state.ballots, {
        ballotId: form.dataset.ballotId,
        actorId: state.activeActorId,
        choice: selectedRadio ? selectedRadio.value : ""
      });
      if (!res.ok) {
        setFeedback("ballot-feedback", "error", res.error);
        return;
      }
      store.setState({ ballots: res.ballots });
      renderBallotModule();
      setFeedback(
        "ballot-feedback",
        "ok",
        `Recorded simulated vote (${res.entry.choice}) for ${franchiseLabel(state.activeActorId)} on ${form.dataset.ballotId} (${res.entry.version}).`
      );
      return;
    }

    // 3. Demo Moderator Open Sample Ballot
    if (form.id === "open-ballot-form") {
      e.preventDefault();
      const state = store.getState();
      const res = openSampleBallot(state.ballots, {
        actorId: state.activeActorId,
        title: document.getElementById("new-ballot-title")?.value,
        summary: document.getElementById("new-ballot-summary")?.value
      });
      if (!res.ok) {
        setFeedback("ballot-feedback", "error", res.error);
        return;
      }
      store.setState({ ballots: res.ballots, selectedBallotId: res.ballot.id });
      form.reset();
      renderBallotModule();
      renderForumBallotSelect();
      setFeedback("ballot-feedback", "ok", `Opened new sample ballot ${res.ballot.id} (in-memory demo only).`);
      return;
    }

    // 4. New Forum Topic
    if (form.id === "new-topic-form") {
      e.preventDefault();
      const state = store.getState();
      const res = createForumTopic(state.forumTopics, {
        title: document.getElementById("topic-title")?.value,
        category: document.getElementById("topic-category")?.value,
        linkedBallotId: document.getElementById("topic-ballot-link")?.value,
        body: document.getElementById("topic-body")?.value,
        authorId: state.activeActorId
      });
      if (!res.ok) {
        setFeedback("forum-feedback", "error", res.error);
        return;
      }
      store.setState({ forumTopics: res.topics });
      form.reset();
      renderForumModule();
      setFeedback("forum-feedback", "ok", `Posted synthetic topic ${res.topic.id} in ${res.topic.category}.`);
      return;
    }

    // 5. Forum Reply Form
    if (form.matches("[data-reply-topic]")) {
      e.preventDefault();
      const state = store.getState();
      const topicId = form.dataset.replyTopic;
      const input = form.querySelector("input");
      const res = addForumReply(state.forumTopics, {
        topicId,
        authorId: state.activeActorId,
        body: input?.value
      });
      if (!res.ok) {
        setFeedback("forum-feedback", "error", res.error);
        return;
      }
      store.setState({ forumTopics: res.topics });
      renderForumModule();
      setFeedback("forum-feedback", "ok", `Added synthetic reply to ${topicId}.`);
      return;
    }

    // 6. Save Forum Post Edit
    if (form.matches("[data-save-edit-topic]")) {
      e.preventDefault();
      const state = store.getState();
      const topicId = form.dataset.saveEditTopic;
      const textarea = form.querySelector("textarea");
      const res = editForumTopicBody(state.forumTopics, {
        topicId,
        actorId: state.activeActorId,
        newBody: textarea?.value
      });
      if (!res.ok) {
        setFeedback("forum-feedback", "error", res.error);
        return;
      }
      store.setState({ forumTopics: res.topics, editingTopicId: null });
      renderForumModule();
      setFeedback("forum-feedback", "ok", `Updated your synthetic post on ${topicId}.`);
    }
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
initAccessibleValidationSync();
renderAll();
bindEvents();
handleHashRoute();
