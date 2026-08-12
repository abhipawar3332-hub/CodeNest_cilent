import { render, screen } from "@testing-library/react";
import { act } from "react";
import moment from "moment";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ChallengeTimer from "./ChallengeTimer";

const NOW = new Date("2025-01-01T12:00:00Z");

const challengeAt = (startOffsetMs, endOffsetMs) => ({
  startTime: moment(NOW).add(startOffsetMs, "milliseconds").toISOString(),
  endTime: moment(NOW).add(endOffsetMs, "milliseconds").toISOString(),
});

const MINUTE = 60 * 1000;

describe("ChallengeTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows a loading countdown until the challenge data arrives", () => {
    const onChallengeStatusChange = vi.fn();
    render(
      <ChallengeTimer
        isChallengeLoading
        challengeData={null}
        onChallengeStatusChange={onChallengeStatusChange}
      />
    );

    expect(screen.getByText(/Challenge Starting Soon/)).toBeInTheDocument();
    expect(screen.getByText(/Loading\.\.\./)).toBeInTheDocument();
    expect(onChallengeStatusChange).not.toHaveBeenCalled();
  });

  it("counts down to the start time before the challenge begins", () => {
    render(
      <ChallengeTimer
        isChallengeLoading={false}
        challengeData={challengeAt(5 * MINUTE, 65 * MINUTE)}
        onChallengeStatusChange={vi.fn()}
      />
    );

    expect(screen.getByText(/Challenge Starting Soon/)).toBeInTheDocument();
    expect(screen.getByText(/Countdown: 00:05:00/)).toBeInTheDocument();
  });

  it("shows the remaining time while the challenge is live", () => {
    render(
      <ChallengeTimer
        isChallengeLoading={false}
        challengeData={challengeAt(-5 * MINUTE, 25 * MINUTE)}
        onChallengeStatusChange={vi.fn()}
      />
    );

    expect(screen.getByText(/Challenge Live!/)).toBeInTheDocument();
    expect(screen.getByText(/Time Left: 00:25:00/)).toBeInTheDocument();
  });

  it("shows the ended state once the end time has passed", () => {
    render(
      <ChallengeTimer
        isChallengeLoading={false}
        challengeData={challengeAt(-65 * MINUTE, -5 * MINUTE)}
        onChallengeStatusChange={vi.fn()}
      />
    );

    expect(screen.getByText(/Challenge Ended/)).toBeInTheDocument();
  });

  it("ticks the countdown every second", () => {
    render(
      <ChallengeTimer
        isChallengeLoading={false}
        challengeData={challengeAt(-5 * MINUTE, 25 * MINUTE)}
        onChallengeStatusChange={vi.fn()}
      />
    );

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText(/Time Left: 00:24:58/)).toBeInTheDocument();
  });

  it("reports the challenge status to the parent", () => {
    const onChallengeStatusChange = vi.fn();
    render(
      <ChallengeTimer
        isChallengeLoading={false}
        challengeData={challengeAt(-5 * MINUTE, 25 * MINUTE)}
        onChallengeStatusChange={onChallengeStatusChange}
      />
    );

    expect(onChallengeStatusChange).toHaveBeenCalledWith({
      hasStarted: false,
      hasEnded: false,
    });
    expect(onChallengeStatusChange).toHaveBeenLastCalledWith({
      hasStarted: true,
      hasEnded: false,
    });
  });

  it("stops ticking after unmount", () => {
    const clearInterval = vi.spyOn(globalThis, "clearInterval");
    const { unmount } = render(
      <ChallengeTimer
        isChallengeLoading={false}
        challengeData={challengeAt(-5 * MINUTE, 25 * MINUTE)}
        onChallengeStatusChange={vi.fn()}
      />
    );

    unmount();
    expect(clearInterval).toHaveBeenCalled();
    clearInterval.mockRestore();
  });
});
