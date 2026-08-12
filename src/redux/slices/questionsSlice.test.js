import { describe, expect, it } from "vitest";
import reducer, { setError, setLoading, setQuestions } from "./questionsSlice";

const initialState = reducer(undefined, { type: "@@INIT" });

describe("questionsSlice", () => {
  it("has the expected initial state", () => {
    expect(initialState).toEqual({ questions: [], loading: false, error: null });
  });

  it("stores the questions list", () => {
    const questions = [{ _id: "q1" }, { _id: "q2" }];
    expect(reducer(initialState, setQuestions(questions)).questions).toEqual(
      questions
    );
  });

  it("replaces an existing questions list", () => {
    const withQuestions = reducer(initialState, setQuestions([{ _id: "q1" }]));
    expect(reducer(withQuestions, setQuestions([])).questions).toEqual([]);
  });

  it("toggles the loading flag", () => {
    const loading = reducer(initialState, setLoading(true));
    expect(loading.loading).toBe(true);
    expect(reducer(loading, setLoading(false)).loading).toBe(false);
  });

  it("stores and clears the error", () => {
    const failed = reducer(initialState, setError("boom"));
    expect(failed.error).toBe("boom");
    expect(reducer(failed, setError(null)).error).toBeNull();
  });

  it("keeps unrelated fields untouched", () => {
    const state = reducer(
      reducer(initialState, setQuestions([{ _id: "q1" }])),
      setLoading(true)
    );
    expect(state.questions).toEqual([{ _id: "q1" }]);
    expect(state.error).toBeNull();
  });
});
