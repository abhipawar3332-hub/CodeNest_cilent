import { describe, expect, it } from "vitest";
import authSlice, {
  hostExists,
  hostLoading,
  hostNotExists,
  setBatch,
  setBatchID,
  setChallenge,
  setChallengeID,
  setChallengeProgress,
  setQuestionData,
  setQuestionID,
  setQuiz,
  setQuizID,
  setSelectedTab,
  userExists,
  userLoading,
  userNotExists,
} from "./auth";

const reducer = authSlice.reducer;
const initialState = reducer(undefined, { type: "@@INIT" });

describe("authSlice", () => {
  it("has the expected initial state", () => {
    expect(initialState).toEqual({
      selectedTab: "contests",
      host: null,
      user: null,
      challengeID: null,
      questionID: null,
      questionData: null,
      challenge: null,
      challengeProgress: null,
      loading: { host: false, user: false },
      batchID: null,
      batch: null,
      quizID: null,
      quiz: null,
    });
  });

  it("ignores unknown actions", () => {
    expect(reducer(initialState, { type: "unknown/action" })).toBe(initialState);
  });

  it("sets the selected tab", () => {
    expect(reducer(initialState, setSelectedTab("quizzes")).selectedTab).toBe(
      "quizzes"
    );
  });

  describe("host lifecycle", () => {
    it("marks the host as loading", () => {
      const state = reducer(initialState, hostLoading());
      expect(state.loading.host).toBe(true);
      expect(state.loading.user).toBe(false);
    });

    it("stores the host and clears loading when the host exists", () => {
      const host = { _id: "h1", name: "Host" };
      const state = reducer(reducer(initialState, hostLoading()), hostExists(host));
      expect(state.host).toEqual(host);
      expect(state.loading.host).toBe(false);
    });

    it("clears the host and loading when the host does not exist", () => {
      const loaded = reducer(initialState, hostExists({ _id: "h1" }));
      const state = reducer(reducer(loaded, hostLoading()), hostNotExists());
      expect(state.host).toBeNull();
      expect(state.loading.host).toBe(false);
    });
  });

  describe("user lifecycle", () => {
    it("marks the user as loading", () => {
      const state = reducer(initialState, userLoading());
      expect(state.loading.user).toBe(true);
      expect(state.loading.host).toBe(false);
    });

    it("stores the user and clears loading when the user exists", () => {
      const user = { _id: "u1", email: "user@example.com" };
      const state = reducer(reducer(initialState, userLoading()), userExists(user));
      expect(state.user).toEqual(user);
      expect(state.loading.user).toBe(false);
    });

    it("clears the user and loading when the user does not exist", () => {
      const loaded = reducer(initialState, userExists({ _id: "u1" }));
      const state = reducer(reducer(loaded, userLoading()), userNotExists());
      expect(state.user).toBeNull();
      expect(state.loading.user).toBe(false);
    });
  });

  it.each([
    [setChallengeID, "challengeID", "c1"],
    [setQuestionID, "questionID", "q1"],
    [setQuestionData, "questionData", { title: "Two Sum" }],
    [setChallenge, "challenge", { _id: "c1", name: "Contest" }],
    [setChallengeProgress, "challengeProgress", { solved: 2 }],
    [setBatchID, "batchID", "b1"],
    [setBatch, "batch", { _id: "b1", name: "Batch A" }],
    [setQuizID, "quizID", "qz1"],
    [setQuiz, "quiz", { _id: "qz1", title: "Quiz 1" }],
  ])("%# stores the payload under the matching key", (action, key, payload) => {
    expect(reducer(initialState, action(payload))[key]).toEqual(payload);
  });

  it("allows resetting a stored value with null", () => {
    const withChallenge = reducer(initialState, setChallenge({ _id: "c1" }));
    expect(reducer(withChallenge, setChallenge(null)).challenge).toBeNull();
  });

  it("does not mutate the previous state", () => {
    const state = reducer(initialState, setChallengeID("c1"));
    expect(state).not.toBe(initialState);
    expect(initialState.challengeID).toBeNull();
  });
});
