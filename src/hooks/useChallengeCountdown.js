import { useEffect, useState } from "react";

// Tracks whether a timed challenge/quiz is upcoming, live or over and how much
// time is left in the current phase (milliseconds).
const useChallengeCountdown = (challenge, { enabled = true } = {}) => {
  const [timeLeft, setTimeLeft] = useState(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);

  useEffect(() => {
    if (!enabled || !challenge) return;

    const startTime = new Date(challenge.startTime).getTime();
    const endTime = new Date(challenge.endTime).getTime();

    const updateTimer = () => {
      const currentTime = Date.now();
      if (currentTime < startTime) {
        setHasStarted(false);
        setHasEnded(false);
        setTimeLeft(startTime - currentTime);
      } else if (currentTime <= endTime) {
        setHasStarted(true);
        setHasEnded(false);
        setTimeLeft(endTime - currentTime);
      } else {
        setHasStarted(false);
        setHasEnded(true);
        setTimeLeft(0);
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, [challenge, enabled]);

  return { timeLeft, hasStarted, hasEnded };
};

export default useChallengeCountdown;
