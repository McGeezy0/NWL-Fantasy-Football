/* NWL Network — Interactive Experience Controller (cinematic-v1)
 * Zero external dependencies, zero live network calls, accessible keyboard & reduced-motion support.
 */
(function () {
  "use strict";

  const DATA = window.NWL_DATA;
  if (!DATA) return;

  const state = {
    motionPaused: false,
    activeReelId: DATA.storyReels[0].id,
    selectedRosterId: DATA.franchises[0].rosterId,
    keepersByRoster: {}, // { [rosterId]: Set<playerId> }
    lockedKeepersByRoster: {}, // { [rosterId]: boolean }
    activeSeason: "2026",
    activeOpsTab: "standings",
    ruleQuery: "",
    ruleCategory: "ALL",
    ballotVotes: {}, // { [proposalId]: { [franchiseKey]: option } }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* Bespoke geometric club crest SVG (no NFL marks, unified gold/obsidian/scarlet palette) */
  function createClubCrestSvg(rosterId, label) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("class", "club-crest-svg");
    svg.setAttribute("aria-hidden", "true");

    const accents = ["#D4A853", "#E12D39", "#E8C374", "#C9963B"];
    const accent = accents[(rosterId - 1) % accents.length];
    const initials = label
      .replace(/[^A-Za-z0-9 ]/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "NW";

    const shapes = [
      "M32 4 L56 14 V34 C56 47 45 56 32 60 C19 56 8 47 8 34 V14 Z",
      "M32 4 L58 20 L50 54 L32 60 L14 54 L6 20 Z",
      "M14 8 H50 L56 26 L32 60 L8 26 Z",
      "M32 5 L55 18 V46 L32 59 L9 46 V18 Z",
    ];
    const pathD = shapes[(rosterId - 1) % shapes.length];

    const shield = document.createElementNS(ns, "path");
    shield.setAttribute("d", pathD);
    shield.setAttribute("fill", "#0B0C10");
    shield.setAttribute("stroke", accent);
    shield.setAttribute("stroke-width", "2.6");
    svg.appendChild(shield);

    const inner = document.createElementNS(ns, "path");
    inner.setAttribute("d", "M16 24 H48");
    inner.setAttribute("stroke", "rgba(212,168,83,0.35)");
    inner.setAttribute("stroke-width", "1.4");
    svg.appendChild(inner);

    const txt = document.createElementNS(ns, "text");
    txt.setAttribute("x", "32");
    txt.setAttribute("y", "42");
    txt.setAttribute("text-anchor", "middle");
    txt.setAttribute("fill", "#F4F1EA");
    txt.setAttribute("font-family", "Impact, Arial Narrow, sans-serif");
    txt.setAttribute("font-size", "19");
    txt.setAttribute("letter-spacing", "1");
    txt.textContent = initials;
    svg.appendChild(txt);

    return svg;
  }

  /* 1. MOTION CONTROL & REDUCED-MOTION RESPECT */
  function initMotionControls() {
    const btn = document.getElementById("motion-toggle");
    const label = document.getElementById("motion-toggle-label");
    const video = document.getElementById("hero-video");
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function applyMotionState(paused) {
      state.motionPaused = paused;
      document.body.classList.toggle("motion-paused", paused);
      btn.setAttribute("aria-pressed", String(paused));
      label.textContent = paused ? "Resume Motion" : "Pause Motion";
      if (video) {
        if (paused) {
          video.pause();
        } else {
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        }
      }
    }

    if (prefersReduced) {
      applyMotionState(true);
    }

    btn.addEventListener("click", function () {
      applyMotionState(!state.motionPaused);
    });

    // Scroll reveal observer
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && !prefersReduced) {
      const io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealEls.forEach(function (node) {
        io.observe(node);
      });
    } else {
      revealEls.forEach(function (node) {
        node.classList.add("is-visible");
      });
    }
  }

  /* 2. 2026 POSTSEASON & FILM ROOM REELS */
  function renderPostseason() {
    const container = document.getElementById("playoff-stage");
    container.innerHTML = "";

    // Col 1: Week 15 Finals
    const col1 = el("article", "stage-col");
    col1.appendChild(el("h3", "", "Week 15 Quarterfinals · Final"));
    DATA.postseason2026.week15Finals.forEach(function (m) {
      const box = el("div", "matchup-box");
      box.appendChild(el("div", "matchup-label", m.bracket));
      const rowW = el("div", "matchup-row is-winner");
      rowW.appendChild(el("span", "", m.winner));
      rowW.appendChild(el("span", "matchup-score", m.winnerPts.toFixed(2)));
      const rowL = el("div", "matchup-row");
      rowL.appendChild(el("span", "", m.loser));
      rowL.appendChild(el("span", "matchup-score", m.loserPts.toFixed(2)));
      box.appendChild(rowW);
      box.appendChild(rowL);
      box.appendChild(el("div", "matchup-meta", "Verified Final · Margin +" + m.margin.toFixed(2)));
      col1.appendChild(box);
    });

    // Col 2: Week 16 Semifinals
    const col2 = el("article", "stage-col");
    col2.appendChild(el("h3", "", "Week 16 Semifinals · Underway"));
    DATA.postseason2026.week16Semifinals.forEach(function (s) {
      const box = el("div", "matchup-box");
      box.appendChild(el("div", "matchup-label", s.bracket));
      const rowA = el("div", "matchup-row");
      rowA.appendChild(el("span", "", s.teamA));
      rowA.appendChild(el("span", "matchup-meta", s.seedA));
      const rowB = el("div", "matchup-row");
      rowB.appendChild(el("span", "", s.teamB));
      rowB.appendChild(el("span", "matchup-meta", s.seedB));
      box.appendChild(rowA);
      box.appendChild(rowB);
      box.appendChild(el("div", "matchup-meta", s.status));
      col2.appendChild(box);
    });

    // Col 3: Week 17 Unclaimed Crown
    const col3 = el("article", "stage-col stage-col-crown");
    col3.appendChild(el("h3", "", "Week 17 Title · Unclaimed"));
    const crownBox = el("div", "matchup-box");
    crownBox.appendChild(el("span", "badge badge-live-outline", "NO 2026 CHAMPION YET"));
    crownBox.appendChild(el("p", "", DATA.postseason2026.championshipWeek17.detail));
    crownBox.appendChild(el("p", "matchup-meta", DATA.postseason2026.caveat));
    col3.appendChild(crownBox);

    container.appendChild(col1);
    container.appendChild(col2);
    container.appendChild(col3);
  }

  function renderStoryReels() {
    const tabContainer = document.getElementById("reel-tabs");
    const viewer = document.getElementById("reel-viewer");
    tabContainer.innerHTML = "";

    DATA.storyReels.forEach(function (reel) {
      const isSelected = reel.id === state.activeReelId;
      const btn = el("button", "reel-btn");
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(isSelected));
      btn.appendChild(el("span", "reel-btn-stat", reel.headlineStat));
      btn.appendChild(el("span", "reel-btn-title", reel.title));
      btn.addEventListener("click", function () {
        state.activeReelId = reel.id;
        renderStoryReels();
      });
      tabContainer.appendChild(btn);
    });

    const active = DATA.storyReels.find(function (r) {
      return r.id === state.activeReelId;
    }) || DATA.storyReels[0];

    viewer.innerHTML = "";
    viewer.appendChild(el("span", "badge badge-verified", active.tag));
    viewer.appendChild(el("h4", "reel-stat-hero", active.headlineStat + " — " + active.title));
    viewer.appendChild(el("p", "", active.summary));

    const ul = el("ul", "reel-facts");
    active.verifiedFacts.forEach(function (fact) {
      ul.appendChild(el("li", "", fact));
    });
    viewer.appendChild(ul);
    viewer.appendChild(el("p", "reel-editorial", active.editorialNote));
  }

  /* 3. 12 PRO FRANCHISES GALLERY & INTERACTIVE DOSSIER + MAX-2 KEEPER LOCK-IN */
  function getKeeperSet(rosterId) {
    if (!state.keepersByRoster[rosterId]) {
      state.keepersByRoster[rosterId] = new Set();
    }
    return state.keepersByRoster[rosterId];
  }

  function renderFranchiseGallery() {
    const grid = document.getElementById("franchise-grid");
    grid.innerHTML = "";

    DATA.franchises.forEach(function (club) {
      const isSelected = club.rosterId === state.selectedRosterId;
      const card = el("button", "franchise-card" + (isSelected ? " is-selected" : ""));
      card.type = "button";
      card.setAttribute("role", "listitem");
      card.setAttribute("aria-pressed", String(isSelected));

      const top = el("div", "franchise-card-top");
      top.appendChild(createClubCrestSvg(club.rosterId, club.label));

      const info = el("div");
      const rankLine = "#" + club.record2026.rank + " · ROSTER " + club.rosterId + (club.allTime.championships > 0 ? " · ★ CHAMP" : "");
      info.appendChild(el("div", "club-rank", rankLine));
      info.appendChild(el("h3", "club-name", club.label));
      if (club.isDisplayNameFallback) {
        info.appendChild(el("div", "matchup-meta", "Sleeper display name (team name unset)"));
      }
      top.appendChild(info);

      const meta = el("div", "club-meta-row");
      const rec = club.record2026.wins + "-" + club.record2026.losses + (club.record2026.ties ? "-" + club.record2026.ties : "");
      meta.appendChild(el("span", "club-record-pill", "2026: " + rec));
      meta.appendChild(el("span", "", club.record2026.pf.toFixed(2) + " PF"));

      card.appendChild(top);
      card.appendChild(meta);

      card.addEventListener("click", function () {
        state.selectedRosterId = club.rosterId;
        renderFranchiseGallery();
        renderFranchiseDossier();
      });

      grid.appendChild(card);
    });
  }

  function renderFranchiseDossier(feedbackMsg, isError) {
    const panel = document.getElementById("franchise-dossier");
    const club = DATA.franchises.find(function (f) {
      return f.rosterId === state.selectedRosterId;
    }) || DATA.franchises[0];

    const keptSet = getKeeperSet(club.rosterId);
    const isLocked = Boolean(state.lockedKeepersByRoster[club.rosterId]);

    panel.innerHTML = "";

    // Header
    const head = el("div", "dossier-head");
    const titleGroup = el("div", "dossier-title-group");
    titleGroup.appendChild(createClubCrestSvg(club.rosterId, club.label));
    const titleText = el("div");
    titleText.appendChild(el("p", "kicker", "FRANCHISE DOSSIER · 2026 SEED #" + club.record2026.rank));
    const h3 = el("h3", "sub-heading", club.label);
    h3.id = "dossier-club-name";
    titleText.appendChild(h3);
    const subNote = club.isDisplayNameFallback
      ? "Sleeper Display Name (no custom team name set in 2026)"
      : "Sleeper Handle: " + club.displayName;
    titleText.appendChild(el("p", "matchup-meta", subNote));
    titleGroup.appendChild(titleText);
    head.appendChild(titleGroup);

    const badges = el("div", "badge-row");
    badges.appendChild(el("span", "badge badge-verified", "VERIFIED 2026 ROSTER"));
    if (club.allTime.championships > 0) {
      badges.appendChild(el("span", "badge badge-live-outline", club.allTime.championships + "× NWL CHAMPION"));
    }
    head.appendChild(badges);
    panel.appendChild(head);

    // 4-Season Pedigree Stats
    const statsGrid = el("div", "dossier-stats-grid");
    const stats = [
      { label: "2026 Regular Season", val: club.record2026.wins + "-" + club.record2026.losses },
      { label: "2026 Points For", val: club.record2026.pf.toFixed(2) },
      { label: "All-Time Reg. Record", val: club.allTime.wins + "-" + club.allTime.losses + " (" + club.allTime.seasonsPlayed + " yr)" },
      { label: "All-Time Points For", val: club.allTime.pf.toFixed(2) },
    ];
    stats.forEach(function (st) {
      const box = el("div", "dossier-stat");
      box.appendChild(el("div", "dossier-stat-label", st.label));
      box.appendChild(el("div", "dossier-stat-val", st.val));
      statsGrid.appendChild(box);
    });
    panel.appendChild(statsGrid);

    // Columns: Interactive Max-2 Keeper Roster + 4-Season History
    const cols = el("div", "dossier-columns");

    // Left: Roster & Max-2 Keeper Lock-In
    const left = el("div");
    const kHead = el("div", "keeper-header");
    const kTitle = el("div");
    kTitle.appendChild(el("p", "kicker", "INTERACTIVE MAX-2 KEEPER DESK · SIMULATED"));
    kTitle.appendChild(el("h4", "", "2026 Verified Roster (" + club.roster2026.length + " Players)"));
    kHead.appendChild(kTitle);
    kHead.appendChild(el("span", "keeper-meter", keptSet.size + " / 2 KEEPERS" + (isLocked ? " · LOCKED" : "")));
    left.appendChild(kHead);

    left.appendChild(
      el(
        "p",
        "matchup-meta",
        "Authoritative NWL baseline enforces a hard maximum of 2 keepers. Exact round penalties & lock deadlines remain unconfirmed pending the written constitution."
      )
    );

    const fb = el("div", "keeper-feedback" + (isError ? " is-error" : " is-ok"));
    fb.setAttribute("aria-live", "polite");
    fb.textContent = feedbackMsg || (isLocked ? "Simulated keeper lock saved locally for this preview session." : "Select up to 2 players below to test Max-2 Keeper enforcement.");
    left.appendChild(fb);

    const rosterGrid = el("div", "roster-grid");
    club.roster2026.forEach(function (p) {
      const isKept = keptSet.has(p.id);
      const pBtn = el("button", "player-btn" + (isKept ? " is-kept" : ""));
      pBtn.type = "button";
      pBtn.setAttribute("aria-pressed", String(isKept));

      const leftInfo = el("span");
      leftInfo.appendChild(el("strong", "", p.name));
      leftInfo.appendChild(el("span", "matchup-meta", " · " + p.nflTeam + " (" + p.slot + ")"));

      pBtn.appendChild(leftInfo);
      pBtn.appendChild(el("span", "player-pos", isKept ? "KEPT · " + p.pos : p.pos));

      pBtn.addEventListener("click", function () {
        if (state.lockedKeepersByRoster[club.rosterId]) {
          renderFranchiseDossier("Keepers are locked for " + club.label + ". Click 'Unlock / Clear' to modify selections.", true);
          return;
        }
        if (keptSet.has(p.id)) {
          keptSet.delete(p.id);
          renderFranchiseDossier("Removed " + p.name + " from keeper list (" + keptSet.size + "/2).", false);
        } else if (keptSet.size >= 2) {
          renderFranchiseDossier("MAX-2 KEEPER RULE ENFORCED: Cannot select " + p.name + ". Deselect a current keeper first (2/2 limit reached).", true);
        } else {
          keptSet.add(p.id);
          renderFranchiseDossier("Added " + p.name + " as keeper (" + keptSet.size + "/2).", false);
        }
      });

      rosterGrid.appendChild(pBtn);
    });
    left.appendChild(rosterGrid);

    const kActions = el("div", "keeper-actions");
    const lockBtn = el("button", "btn btn-gold", isLocked ? "Keepers Locked (Simulated)" : "Lock Keepers (Simulated)");
    lockBtn.type = "button";
    lockBtn.addEventListener("click", function () {
      if (keptSet.size === 0) {
        renderFranchiseDossier("Select at least 1 keeper (up to 2 max) before locking simulated keepers.", true);
        return;
      }
      state.lockedKeepersByRoster[club.rosterId] = true;
      renderFranchiseDossier("Locked " + keptSet.size + "/2 simulated keepers for " + club.label + " (non-persisted preview).", false);
    });

    const clearBtn = el("button", "btn btn-ghost", "Unlock / Clear");
    clearBtn.type = "button";
    clearBtn.addEventListener("click", function () {
      keptSet.clear();
      state.lockedKeepersByRoster[club.rosterId] = false;
      renderFranchiseDossier("Cleared keeper selections for " + club.label + " (0/2).", false);
    });

    kActions.appendChild(lockBtn);
    kActions.appendChild(clearBtn);
    left.appendChild(kActions);

    // Right: 4-Season Pedigree & Name Lineage
    const right = el("div");
    right.appendChild(el("p", "kicker", "FRANCHISE PEDIGREE · 2023–2026"));
    right.appendChild(el("h4", "", "Season-by-Season Record"));

    const ul = el("ul", "history-list");
    club.seasonHistory.forEach(function (sh) {
      const li = el("li", "history-row");
      const leftTxt = el("span");
      leftTxt.appendChild(el("strong", "", sh.season + " · " + sh.label));
      const rightTxt = el("span", "matchup-score", sh.wins + "-" + sh.losses + " · " + sh.pf.toFixed(2) + " PF");
      li.appendChild(leftTxt);
      li.appendChild(rightTxt);
      ul.appendChild(li);
    });
    right.appendChild(ul);

    cols.appendChild(left);
    cols.appendChild(right);
    panel.appendChild(cols);
  }

  /* 4. CHAMPIONSHIP VAULT */
  function renderVault() {
    const champGrid = document.getElementById("vault-champions");
    champGrid.innerHTML = "";

    DATA.championsVault.champions.forEach(function (c) {
      const card = el("article", "vault-card");
      card.appendChild(el("span", "badge badge-verified", c.status));
      card.appendChild(el("div", "vault-year", c.season));
      card.appendChild(el("h3", "vault-champ", c.champion));
      card.appendChild(el("div", "vault-score", "Final (Wk " + c.week + "): " + c.score));
      card.appendChild(el("p", "vault-detail", "Defeated " + c.runnerUp + " · " + c.note));
      champGrid.appendChild(card);
    });

    // Illuminated Empty 2026 Throne
    const throne = DATA.championsVault.throne2026;
    const tCard = el("article", "vault-card vault-card-throne");
    tCard.appendChild(el("span", "badge badge-live-outline", "UNCLAIMED THRONE"));
    tCard.appendChild(el("div", "vault-year", throne.season));
    tCard.appendChild(el("h3", "vault-champ", throne.status));
    tCard.appendChild(el("p", "vault-detail", "Remaining contenders: " + throne.contenders.join(" · ")));
    tCard.appendChild(el("p", "vault-detail", throne.caveat));
    champGrid.appendChild(tCard);

    // Toilet Bowl
    const tbGrid = document.getElementById("vault-toilet");
    tbGrid.innerHTML = "";
    DATA.championsVault.toiletBowl.forEach(function (tb) {
      const card = el("article", "toilet-card");
      card.appendChild(el("div", "club-rank", tb.season + " TOILET BOWL FINAL"));
      card.appendChild(el("p", "", tb.recordedWinner + " vs. " + tb.recordedLoser + " (" + tb.score + ")"));
      card.appendChild(el("p", "matchup-meta", tb.note));
      tbGrid.appendChild(card);
    });
  }

  /* 5. INTEGRATED LEAGUE OPERATIONS HUB */
  function initOpsTabs() {
    const tabs = Array.from(document.querySelectorAll(".ops-tab"));
    const panels = {
      standings: document.getElementById("panel-standings"),
      rules: document.getElementById("panel-rules"),
      ballots: document.getElementById("panel-ballots"),
      locker: document.getElementById("panel-locker"),
    };

    function activateTab(tabKey) {
      state.activeOpsTab = tabKey;
      tabs.forEach(function (btn) {
        const active = btn.getAttribute("data-ops-tab") === tabKey;
        btn.setAttribute("aria-selected", String(active));
      });
      Object.keys(panels).forEach(function (k) {
        panels[k].hidden = k !== tabKey;
      });
    }

    tabs.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        activateTab(btn.getAttribute("data-ops-tab"));
      });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const next = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
          tabs[next].focus();
          activateTab(tabs[next].getAttribute("data-ops-tab"));
        }
      });
    });
  }

  function renderStandings() {
    const seasonObj = DATA.seasonsStandings[state.activeSeason];
    const noteEl = document.getElementById("season-note");
    const tbody = document.getElementById("standings-tbody");
    noteEl.textContent = seasonObj.season + " Season (League ID " + seasonObj.leagueId + "): " + seasonObj.note;

    tbody.innerHTML = "";
    seasonObj.standings.forEach(function (row) {
      const tr = document.createElement("tr");
      tr.appendChild(el("td", "", String(row.rank)));
      const nameCell = el("td");
      nameCell.appendChild(el("strong", "", row.label));
      if (row.isDisplayNameFallback) {
        nameCell.appendChild(el("span", "matchup-meta", " (display name)"));
      }
      tr.appendChild(nameCell);
      tr.appendChild(el("td", "", row.wins + "–" + row.losses + "–" + row.ties));
      tr.appendChild(el("td", "", row.pf.toFixed(2)));
      tr.appendChild(el("td", "", row.pa.toFixed(2)));
      const finishLabel =
        row.playoffFinish === 1
          ? "★ Champion"
          : row.playoffFinish === 2
          ? "Runner-Up"
          : row.playoffFinish
          ? "#" + row.playoffFinish
          : row.playoffStatus === "in_progress"
          ? "In Progress"
          : "—";
      tr.appendChild(el("td", "", finishLabel));
      tbody.appendChild(tr);
    });
  }

  function initStandingsSwitcher() {
    const btns = document.querySelectorAll(".season-btn");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeSeason = btn.getAttribute("data-season");
        btns.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderStandings();
      });
    });
    renderStandings();
  }

  /* Rulebook & Amendments */
  function renderRules() {
    const list = document.getElementById("rules-list");
    const countEl = document.getElementById("rules-count");
    const q = state.ruleQuery.trim().toLowerCase();
    const cat = state.ruleCategory;

    const matches = DATA.rulesCenter.items.filter(function (item) {
      const catOk = cat === "ALL" || item.category === cat;
      const textOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);
      return catOk && textOk;
    });

    countEl.textContent = "Showing " + matches.length + " of " + DATA.rulesCenter.items.length + " entries.";
    list.innerHTML = "";

    if (matches.length === 0) {
      const empty = el("div", "rule-card");
      empty.appendChild(el("h4", "", "No matching rules or examples"));
      empty.appendChild(el("p", "", "Try clearing your search filter or switching to 'All Categories'."));
      list.appendChild(empty);
      return;
    }

    matches.forEach(function (item) {
      const card = el("article", "rule-card");
      const badgeClass = item.status === "UNRATIFIED EXAMPLE" ? "badge badge-simulated" : "badge badge-verified";
      const row = el("div", "badge-row");
      row.appendChild(el("span", badgeClass, item.status));
      row.appendChild(el("span", "badge badge-editorial", item.category));
      card.appendChild(row);
      card.appendChild(el("h4", "", item.code + " · " + item.title));
      card.appendChild(el("p", "", item.body));
      list.appendChild(card);
    });
  }

  function initRulesCenter() {
    document.getElementById("constitution-notice").textContent = DATA.rulesCenter.constitutionNotice;
    const searchInput = document.getElementById("rule-search");
    const catSelect = document.getElementById("rule-category");
    const clearBtn = document.getElementById("rule-clear");

    searchInput.addEventListener("input", function () {
      state.ruleQuery = searchInput.value;
      renderRules();
    });
    catSelect.addEventListener("change", function () {
      state.ruleCategory = catSelect.value;
      renderRules();
    });
    clearBtn.addEventListener("click", function () {
      state.ruleQuery = "";
      state.ruleCategory = "ALL";
      searchInput.value = "";
      catSelect.value = "ALL";
      renderRules();
    });
    renderRules();
  }

  /* Simulated Ballot Center */
  function setBallotFeedback(msg, isError) {
    const fb = document.getElementById("ballot-feedback");
    fb.textContent = msg;
    fb.className = "ballot-feedback " + (isError ? "is-error" : "is-ok");
  }

  function renderBallots() {
    const grid = document.getElementById("ballot-list");
    const select = document.getElementById("ballot-franchise");
    const activeVoter = select.value;
    grid.innerHTML = "";

    DATA.ballotCenter.proposals.forEach(function (prop) {
      const card = el("article", "ballot-card");
      const isClosed = prop.status === "CLOSED";
      const votesMap = state.ballotVotes[prop.id] || {};
      const alreadyVoted = Boolean(votesMap[activeVoter]);

      const badges = el("div", "badge-row");
      badges.appendChild(el("span", isClosed ? "badge badge-simulated" : "badge badge-verified", prop.status));
      badges.appendChild(el("span", "badge badge-editorial", prop.code));
      card.appendChild(badges);

      card.appendChild(el("h4", "", prop.title));
      card.appendChild(el("p", "", prop.summary));

      const form = document.createElement("form");
      const optionsDiv = el("div", "ballot-options");
      prop.options.forEach(function (opt, idx) {
        const lbl = el("label", "ballot-radio-label");
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "vote-" + prop.id;
        radio.value = opt;
        radio.id = prop.id + "-opt-" + idx;
        lbl.appendChild(radio);
        lbl.appendChild(el("span", "", opt));
        optionsDiv.appendChild(lbl);
      });
      form.appendChild(optionsDiv);

      const submitBtn = el("button", "btn " + (isClosed ? "btn-ghost" : "btn-gold"), isClosed ? "Ballot Closed" : "Cast Simulated Vote");
      submitBtn.type = "submit";
      form.appendChild(submitBtn);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const voterLabel = select.options[select.selectedIndex].text;
        if (isClosed) {
          setBallotFeedback("REJECTED (" + prop.code + "): This sample ballot is CLOSED and cannot accept new votes.", true);
          return;
        }
        const checked = form.querySelector("input[type='radio']:checked");
        if (!checked) {
          setBallotFeedback("VALIDATION ERROR (" + prop.code + "): Please select an option before submitting.", true);
          return;
        }
        if (!state.ballotVotes[prop.id]) state.ballotVotes[prop.id] = {};
        if (state.ballotVotes[prop.id][activeVoter]) {
          setBallotFeedback("DUPLICATE VOTE BLOCKED (" + prop.code + "): " + voterLabel + " already voted in this simulation.", true);
          return;
        }
        state.ballotVotes[prop.id][activeVoter] = checked.value;
        setBallotFeedback("SIMULATED VOTE RECORDED (" + prop.code + "): " + voterLabel + " chose '" + checked.value + "' (non-persisted).", false);
        renderBallots();
      });

      card.appendChild(form);

      // Tally display (zero fabricated thresholds)
      const counts = {};
      prop.options.forEach(function (o) { counts[o] = 0; });
      Object.values(votesMap).forEach(function (v) { counts[v] = (counts[v] || 0) + 1; });
      const tallyParts = prop.options.map(function (o) { return o + ": " + counts[o]; });
      const statusSuffix = alreadyVoted ? " · Active demo club voted" : "";
      card.appendChild(el("div", "tally-list", "Simulated Tally (unratified thresholds): " + tallyParts.join(" | ") + statusSuffix));

      grid.appendChild(card);
    });
  }

  function initBallotCenter() {
    document.getElementById("ballot-notice").textContent = DATA.ballotCenter.notice;
    const select = document.getElementById("ballot-franchise");
    DATA.franchises.forEach(function (f) {
      const opt = document.createElement("option");
      opt.value = f.franchiseKey;
      opt.textContent = f.label;
      select.appendChild(opt);
    });
    select.addEventListener("change", renderBallots);

    document.getElementById("ballot-reset").addEventListener("click", function () {
      state.ballotVotes = {};
      setBallotFeedback("Simulation reset — all temporary client-side ballot votes cleared.", false);
      renderBallots();
    });

    renderBallots();
  }

  /* Bootstrap */
  initMotionControls();
  renderPostseason();
  renderStoryReels();
  renderFranchiseGallery();
  renderFranchiseDossier();
  renderVault();
  initOpsTabs();
  initStandingsSwitcher();
  initRulesCenter();
  initBallotCenter();
})();
