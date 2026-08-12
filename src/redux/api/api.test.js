import { configureStore } from "@reduxjs/toolkit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api from "./api";
import { server } from "../../constants/config";

const makeStore = () =>
  configureStore({
    reducer: { [api.reducerPath]: api.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(api.middleware),
  });

let fetchMock;

/**
 * Dispatches an endpoint and returns the request the base query issued.
 */
const captureRequest = async (endpointName, arg) => {
  const store = makeStore();
  await store.dispatch(api.endpoints[endpointName].initiate(arg));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const request = fetchMock.mock.calls[0][0];
  return {
    url: request.url,
    path: request.url.slice(server.length),
    method: request.method,
    credentials: request.credentials,
    body: await request.clone().text(),
  };
};

beforeEach(() => {
  fetchMock = vi.fn(
    async () =>
      new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
  );
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("api configuration", () => {
  it("is mounted under the 'api' reducer path", () => {
    expect(api.reducerPath).toBe("api");
    expect(makeStore().getState()).toHaveProperty("api");
  });

  it("exports a hook for every endpoint", () => {
    for (const endpointName of Object.keys(api.endpoints)) {
      const capitalized =
        endpointName.charAt(0).toUpperCase() + endpointName.slice(1);
      const hookName = [`use${capitalized}Query`, `use${capitalized}Mutation`].find(
        (name) => typeof api[name] === "function"
      );
      expect(hookName, `missing hook for endpoint ${endpointName}`).toBeDefined();
    }
  });

  it("resolves urls against the configured server", async () => {
    const request = await captureRequest("myChallenges");
    expect(request.url).toBe(`${server}/admin/challenges`);
  });
});

describe("challenge endpoints", () => {
  it("fetches the host's challenges", async () => {
    const request = await captureRequest("myChallenges");
    expect(request).toMatchObject({
      path: "/admin/challenges",
      method: "GET",
      credentials: "include",
    });
  });

  it("creates a challenge", async () => {
    const request = await captureRequest("createChallenge", { name: "Contest" });
    expect(request).toMatchObject({ path: "/challenge/create", method: "POST" });
    expect(JSON.parse(request.body)).toEqual({ name: "Contest" });
  });

  it("fetches a single challenge by id", async () => {
    const request = await captureRequest("challengeData", "c1");
    expect(request.path).toBe("/challenge/c1");
  });

  it("updates a challenge", async () => {
    const request = await captureRequest("editChallengeData", {
      id: "c1",
      data: { name: "Renamed" },
    });
    expect(request).toMatchObject({
      path: "/challenge/c1/update",
      method: "PUT",
    });
    expect(JSON.parse(request.body)).toEqual({ name: "Renamed" });
  });

  it("deletes a challenge", async () => {
    const request = await captureRequest("deleteChallenge", "c1");
    expect(request).toMatchObject({
      path: "/admin/challenge/delete/c1",
      method: "DELETE",
    });
  });

  it("adds a question to a challenge", async () => {
    const request = await captureRequest("addQuestion", {
      challengeID: "c1",
      questionID: { questionID: "q1" },
    });
    expect(request).toMatchObject({
      path: "/challenge/c1/add-question",
      method: "PUT",
    });
    expect(JSON.parse(request.body)).toEqual({ questionID: "q1" });
  });

  it("removes a question from a challenge", async () => {
    const request = await captureRequest("removeQuestion", {
      id: "c1",
      data: { questionID: "q1" },
    });
    expect(request).toMatchObject({
      path: "/challenge/c1/remove-question",
      method: "DELETE",
    });
  });
});

describe("question and test case endpoints", () => {
  it("fetches all questions", async () => {
    expect((await captureRequest("getQuestions")).path).toBe("/question/all");
  });

  it("fetches question details", async () => {
    expect((await captureRequest("questionDetails", "q1")).path).toBe(
      "/question/detail/q1"
    );
  });

  it("creates a question", async () => {
    const request = await captureRequest("newQuestion", { title: "Two Sum" });
    expect(request).toMatchObject({ path: "/question/create", method: "POST" });
  });

  it("updates a question", async () => {
    const request = await captureRequest("updateQuestion", {
      id: "q1",
      data: { title: "Two Sum" },
    });
    expect(request).toMatchObject({ path: "/question/update/q1", method: "PUT" });
  });

  it("fetches the test cases of a question", async () => {
    expect((await captureRequest("getTestCases", "q1")).path).toBe(
      "/testCase/questions/q1/testcases"
    );
  });

  it("adds a test case", async () => {
    const request = await captureRequest("addTestCase", {
      id: "q1",
      data: { input: "1", output: "1" },
    });
    expect(request).toMatchObject({
      path: "/testCase/questions/q1/testcases",
      method: "POST",
    });
  });

  it("updates a test case", async () => {
    const request = await captureRequest("updateTestCase", {
      id: "t1",
      data: { input: "2" },
    });
    expect(request).toMatchObject({
      path: "/testCase/testcases/t1",
      method: "PUT",
    });
  });

  it("deletes a test case", async () => {
    const request = await captureRequest("deleteTestCase", "t1");
    expect(request).toMatchObject({
      path: "/testCase/testcases/t1",
      method: "DELETE",
    });
  });
});

describe("participation endpoints", () => {
  it("joins a challenge", async () => {
    const request = await captureRequest("joinChallenge", { code: "ABC" });
    expect(request).toMatchObject({ path: "/challenge/join", method: "POST" });
  });

  it("ends a challenge", async () => {
    const request = await captureRequest("endChallenge", { challengeID: "c1" });
    expect(request).toMatchObject({ path: "/challenge/end", method: "POST" });
  });

  it("fetches submissions for a challenge question", async () => {
    expect(
      (await captureRequest("getSubmissions", {
        challengeID: "c1",
        questionID: "q1",
      })).path
    ).toBe("/submission/challenge/c1/question/q1");
  });

  it("submits code", async () => {
    const request = await captureRequest("submitCode", { code: "print(1)" });
    expect(request).toMatchObject({ path: "/submission/", method: "POST" });
  });

  it("fetches challenge progress", async () => {
    expect((await captureRequest("getProgress", "c1")).path).toBe(
      "/challenge/progress/c1"
    );
  });

  it("recalculates the leaderboard with a POST", async () => {
    const request = await captureRequest("calculateLeaderboard", "c1");
    expect(request).toMatchObject({
      path: "/challenge/leaderboard/c1",
      method: "POST",
    });
  });

  it("reads the leaderboard with a GET", async () => {
    const request = await captureRequest("getLeaderboard", "c1");
    expect(request).toMatchObject({
      path: "/challenge/leaderboard/c1",
      method: "GET",
    });
  });
});

describe("auth and profile endpoints", () => {
  it("updates the host profile", async () => {
    const request = await captureRequest("updateHost", { name: "Host" });
    expect(request).toMatchObject({ path: "/admin/profile", method: "PUT" });
  });

  it("logs the user out", async () => {
    const request = await captureRequest("userLogout");
    expect(request).toMatchObject({ path: "/user/logout", method: "POST" });
  });

  it("logs the host out", async () => {
    const request = await captureRequest("hostLogout");
    expect(request).toMatchObject({ path: "/admin/logout", method: "POST" });
  });
});

describe("batch and quiz endpoints", () => {
  it("fetches the host's batches", async () => {
    expect((await captureRequest("myBatches")).path).toBe("/api/batches/");
  });

  it("creates a batch", async () => {
    const request = await captureRequest("createBatche", { name: "Batch A" });
    expect(request).toMatchObject({ path: "/api/batches", method: "POST" });
  });

  it("sends a batch join request", async () => {
    const request = await captureRequest("joinBatchReq", { code: "XYZ" });
    expect(request).toMatchObject({ path: "/api/batches/join", method: "POST" });
  });

  it("fetches batch data scoped to a user", async () => {
    expect(
      (await captureRequest("batchData", { batchId: "b1", userId: "u1" })).path
    ).toBe("/api/batches/b1?userId=u1");
  });

  it("fetches a student's quiz performance", async () => {
    expect((await captureRequest("studentQuizPerformance", "b1")).path).toBe(
      "/api/batches/b1/performance"
    );
  });

  it("updates and deletes a batch", async () => {
    expect(
      await captureRequest("editBtachData", { id: "b1", data: { name: "B" } })
    ).toMatchObject({ path: "/api/batches/b1", method: "PUT" });

    fetchMock.mockClear();
    expect(await captureRequest("deleteBatch", "b1")).toMatchObject({
      path: "/api/batches/b1",
      method: "DELETE",
    });
  });

  it("manages batch join requests", async () => {
    const request = await captureRequest("batchReqests", {
      id: "b1",
      data: { userId: "u1", action: "approve" },
    });
    expect(request).toMatchObject({
      path: "/api/batches/manageRequest/b1",
      method: "POST",
    });
  });

  it("reads, creates, updates and deletes quizzes", async () => {
    expect((await captureRequest("quizData", "qz1")).path).toBe(
      "/api/quizzes/qz1"
    );

    fetchMock.mockClear();
    expect(
      await captureRequest("createQuiz", { id: "b1", data: { title: "Quiz" } })
    ).toMatchObject({ path: "/api/quizzes/b1", method: "POST" });

    fetchMock.mockClear();
    expect(
      await captureRequest("editQuizData", { id: "qz1", data: { title: "Q" } })
    ).toMatchObject({ path: "/api/quizzes/qz1", method: "PUT" });

    fetchMock.mockClear();
    expect(await captureRequest("deleteQuiz", "qz1")).toMatchObject({
      path: "/api/quizzes/qz1",
      method: "DELETE",
    });
  });

  it("manages quiz questions", async () => {
    expect(
      await captureRequest("addQuestionToQuiz", { quizId: "qz1" })
    ).toMatchObject({ path: "/api/quiz/questions", method: "POST" });

    fetchMock.mockClear();
    expect(
      await captureRequest("addMultipleQuestionToQuiz", { questions: [] })
    ).toMatchObject({
      path: "/api/quiz/questions/create-multiple",
      method: "POST",
    });

    fetchMock.mockClear();
    expect(
      await captureRequest("editQuizQuestion", { id: "qq1", data: {} })
    ).toMatchObject({ path: "/api/quiz/questions/qq1", method: "PUT" });

    fetchMock.mockClear();
    expect(await captureRequest("deleteQuizQuestion", "qq1")).toMatchObject({
      path: "/api/quiz/questions/qq1",
      method: "DELETE",
    });
  });

  it("fetches the quiz leaderboard", async () => {
    expect((await captureRequest("getQuizLeaderboard", "qz1")).path).toBe(
      "/api/quizzes/leaderboard/qz1"
    );
  });

  it("initializes a quiz submission", async () => {
    expect(await captureRequest("quizInitialize", { quizId: "qz1" })).toMatchObject(
      { path: "/api/quizzes/sumbission/initialize", method: "POST" }
    );
  });

  it("submits a quiz question and reads the submission back", async () => {
    expect(
      await captureRequest("submitQuizQuestion", { questionId: "qq1" })
    ).toMatchObject({ path: "/api/quiz/questions/submit", method: "POST" });

    fetchMock.mockClear();
    expect(
      (await captureRequest("getUserQuizSubmission", {
        userId: "u1",
        quizId: "qz1",
      })).path
    ).toBe("/api/quizzes/submit/user/u1/quiz/qz1");
  });
});

describe("chatbot endpoints", () => {
  it("generates DSA questions", async () => {
    expect(
      await captureRequest("generateQuestionsFromAI", { topic: "arrays" })
    ).toMatchObject({ path: "/chatbot/dsa", method: "POST" });
  });

  it("generates MCQ questions", async () => {
    expect(
      await captureRequest("addQuestionToQuizWithAI", { topic: "js" })
    ).toMatchObject({ path: "/chatbot/mcq", method: "POST" });
  });
});
