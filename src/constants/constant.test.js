import { describe, expect, it } from "vitest";
import { CODE_SNIPPETS, LANGUAGE_VERSIONS, formatTime } from "./constant";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe("LANGUAGE_VERSIONS / CODE_SNIPPETS", () => {
  it("declares a version for every supported language", () => {
    expect(Object.keys(LANGUAGE_VERSIONS).sort()).toEqual([
      "cpp",
      "java",
      "javascript",
      "python",
    ]);
  });

  it("ships a boilerplate snippet for every supported language", () => {
    for (const language of Object.keys(LANGUAGE_VERSIONS)) {
      expect(CODE_SNIPPETS[language]).toBeTypeOf("string");
      expect(CODE_SNIPPETS[language].length).toBeGreaterThan(0);
    }
  });
});

describe("formatTime", () => {
  it("formats zero as a padded hh:mm:ss", () => {
    expect(formatTime(0)).toBe("00:00:00");
  });

  it("pads single digit components", () => {
    expect(formatTime(5 * MINUTE + 7 * SECOND)).toBe("00:05:07");
  });

  it("formats durations under a day without the day part", () => {
    expect(formatTime(23 * HOUR + 59 * MINUTE + 59 * SECOND)).toBe("23:59:59");
  });

  it("includes the day count once the duration exceeds a day", () => {
    expect(formatTime(DAY + 2 * HOUR + 3 * MINUTE + 4 * SECOND)).toBe(
      "1d 02:03:04"
    );
  });

  it("truncates sub-second precision", () => {
    expect(formatTime(1500)).toBe("00:00:01");
  });
});
