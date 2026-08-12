import { beforeEach, describe, expect, it, vi } from "vitest";
import { executeCode } from "./api";
import { LANGUAGE_VERSIONS } from "../constants/constant";

const post = vi.hoisted(() => vi.fn());

vi.mock("axios", () => ({
  default: { create: () => ({ post }) },
}));

const runResponse = ({ output, stderr = "", code = 0, time = 12, memory = 34 }) => ({
  data: { run: { output, stderr, code, time, memory } },
});

describe("executeCode", () => {
  beforeEach(() => {
    post.mockReset();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("returns an empty result list when there are no test cases", async () => {
    await expect(executeCode("python", "print(1)")).resolves.toEqual([]);
    expect(post).not.toHaveBeenCalled();
  });

  it("sends the language version and the source code to the runner", async () => {
    post.mockResolvedValue(runResponse({ output: "8\n" }));

    await executeCode("cpp", "int main(){}", [{ input: "3 5", output: "8" }]);

    expect(post).toHaveBeenCalledWith("/execute", {
      language: "cpp",
      version: LANGUAGE_VERSIONS.cpp,
      files: [{ content: "int main(){}" }],
      stdin: "3 5",
    });
  });

  it("marks a test case as passed when the trimmed output matches", async () => {
    post.mockResolvedValue(runResponse({ output: "8\n" }));

    const [result] = await executeCode("cpp", "src", [
      { input: "3 5", output: 8 },
    ]);

    expect(result).toEqual({
      input: "3 5",
      expectedOutput: "8",
      actualOutput: "8",
      executionTime: 12,
      memoryUsed: 34,
      status: "Pass",
      error: null,
    });
  });

  it("marks a test case as failed when the output differs", async () => {
    post.mockResolvedValue(runResponse({ output: "9\n" }));

    const [result] = await executeCode("cpp", "src", [
      { input: "3 5", output: "8" },
    ]);

    expect(result.status).toBe("Fail");
    expect(result.actualOutput).toBe("9");
  });

  it("marks a test case as failed when the runner exits non-zero", async () => {
    post.mockResolvedValue(runResponse({ output: "8\n", code: 1 }));

    const [result] = await executeCode("cpp", "src", [
      { input: "3 5", output: "8" },
    ]);

    expect(result.status).toBe("Fail");
  });

  it("runs every test case and preserves their order", async () => {
    post
      .mockResolvedValueOnce(runResponse({ output: "1\n" }))
      .mockResolvedValueOnce(runResponse({ output: "2\n" }));

    const results = await executeCode("cpp", "src", [
      { input: "a", output: "1" },
      { input: "b", output: "2" },
    ]);

    expect(post).toHaveBeenCalledTimes(2);
    expect(results.map((r) => r.input)).toEqual(["a", "b"]);
  });

  it("stops after the first test case that reports stderr", async () => {
    post
      .mockResolvedValueOnce(runResponse({ output: "", stderr: "  boom  " }))
      .mockResolvedValueOnce(runResponse({ output: "2\n" }));

    const results = await executeCode("cpp", "src", [
      { input: "a", output: "1" },
      { input: "b", output: "2" },
    ]);

    expect(post).toHaveBeenCalledTimes(1);
    expect(results).toHaveLength(1);
    expect(results[0].error).toBe("boom");
  });

  it("defaults execution time and memory when the runner omits them", async () => {
    post.mockResolvedValue({
      data: { run: { output: "1\n", stderr: "", code: 0 } },
    });

    const [result] = await executeCode("cpp", "src", [
      { input: "a", output: "1" },
    ]);

    expect(result.executionTime).toBe(0);
    expect(result.memoryUsed).toBe(0);
  });

  it("wraps runner failures in a generic error", async () => {
    post.mockRejectedValue(new Error("network down"));

    await expect(
      executeCode("cpp", "src", [{ input: "a", output: "1" }])
    ).rejects.toThrow("Error while executing code.");
  });

  describe("stdin formatting", () => {
    const stdinOf = () => post.mock.calls[0][1].stdin;

    it("splits space separated python input onto separate lines", async () => {
      post.mockResolvedValue(runResponse({ output: "8\n" }));

      await executeCode("python", "src", [{ input: "3 5\n7", output: "8" }]);

      expect(stdinOf()).toBe("3\n5\n7");
    });

    it("trims each line of javascript input", async () => {
      post.mockResolvedValue(runResponse({ output: "8\n" }));

      await executeCode("javascript", "src", [
        { input: "  3 5  \n  7  ", output: "8" },
      ]);

      expect(stdinOf()).toBe("3 5\n7");
    });

    it("passes other languages' input through untouched", async () => {
      post.mockResolvedValue(runResponse({ output: "8\n" }));

      await executeCode("java", "src", [{ input: "  3 5  \n 7 ", output: "8" }]);

      expect(stdinOf()).toBe("  3 5  \n 7 ");
    });
  });
});
