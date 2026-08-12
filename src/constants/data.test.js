import { describe, expect, it } from "vitest";
import { adminProfile, previousContests } from "./data";

describe("adminProfile", () => {
  it("exposes the fields the dashboard renders", () => {
    expect(adminProfile).toMatchObject({
      name: expect.any(String),
      email: expect.any(String),
      role: expect.any(String),
      profilePicture: expect.any(String),
    });
  });
});

describe("previousContests", () => {
  it("is a non-empty list with unique ids", () => {
    expect(previousContests.length).toBeGreaterThan(0);
    const ids = previousContests.map((contest) => contest.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every contest the fields the table renders", () => {
    for (const contest of previousContests) {
      expect(contest).toMatchObject({
        id: expect.any(Number),
        title: expect.any(String),
        startTime: expect.any(String),
        endTime: expect.any(String),
        totalProblems: expect.any(Number),
        participants: expect.any(Number),
      });
    }
  });
});
