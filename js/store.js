/**
 * NWL-001 Simulated In-Memory Store (v1.0 Nonproduction Sandbox)
 * Explicitly non-persisted; replaces silent localStorage writes to prevent stale whole-snapshot illusions.
 */

import {
  INITIAL_RULES_AND_AMENDMENTS,
  INITIAL_BALLOTS,
  INITIAL_KEEPERS,
  INITIAL_FORUM_TOPICS,
  buildSyntheticRosters
} from "./fixtures.js";

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

export function createInitialState() {
  return {
    activeView: "flagship",
    activeActorId: "F01",
    gameCenterFilter: "all",
    rulesFilters: {
      query: "",
      category: "ALL",
      recordType: "ALL"
    },
    rulesAndAmendments: clone(INITIAL_RULES_AND_AMENDMENTS),
    ballots: clone(INITIAL_BALLOTS),
    selectedBallotId: INITIAL_BALLOTS[0].id,
    rosters: buildSyntheticRosters(),
    keepers: clone(INITIAL_KEEPERS),
    selectedFranchiseId: "F01",
    forumFilters: {
      query: "",
      category: "ALL"
    },
    forumTopics: clone(INITIAL_FORUM_TOPICS),
    editingTopicId: null
  };
}

export function createStore() {
  let state = createInitialState();
  return {
    getState() {
      return state;
    },
    setState(patch) {
      state = { ...state, ...patch };
      return state;
    },
    resetBallots() {
      const fresh = clone(INITIAL_BALLOTS);
      state = {
        ...state,
        ballots: fresh,
        selectedBallotId: fresh[0].id
      };
      return state;
    }
  };
}
