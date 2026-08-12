/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import { FaCheckCircle, FaClock, FaTimesCircle } from "react-icons/fa";
import { formatTime } from "../../constants/constant";
import useChallengeCountdown from "../../hooks/useChallengeCountdown";

function ChallengeTimer({
  challengeData,
  isChallengeLoading,
  onChallengeStatusChange,
}) {
  const { timeLeft, hasStarted, hasEnded } = useChallengeCountdown(
    challengeData,
    { enabled: !isChallengeLoading }
  );

  const statusChangeRef = useRef(onChallengeStatusChange);
  statusChangeRef.current = onChallengeStatusChange;

  // Notify the parent component of the current challenge status
  useEffect(() => {
    statusChangeRef.current({ hasStarted, hasEnded });
  }, [hasStarted, hasEnded]);

  return (
    <div className="flex flex-col items-center justify-center space-y-6 p-6 bg-gradient-to-br from-gray-800 via-gray-700 to-gray-900 shadow-md rounded-lg border border-gray-600 w-full max-w-lg mx-auto mt-10 transition duration-300 transform hover:scale-105 hover:shadow-2xl hover:bg-opacity-90 relative">
      {/* Pattern overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent opacity-20 pointer-events-none rounded-lg"></div>

      {/* Content */}
      <div className="relative z-10">
        {hasEnded ? (
          <div className="text-center animate-fade-in">
            <FaTimesCircle className="text-red-500 text-6xl mb-4 animate-bounce" />
            <h2 className="text-2xl font-bold text-red-600">Challenge Ended</h2>
            <p className="text-gray-300 mt-3">Thanks for participating!</p>
          </div>
        ) : !hasStarted ? (
          <div className="text-center animate-fade-in">
            <FaClock className="text-yellow-500 text-6xl mb-4 animate-spin-slow" />
            <h2 className="text-2xl font-bold text-yellow-600">
              Challenge Starting Soon
            </h2>
            <p className="text-gray-300 mt-3 text-lg">
              Countdown: {timeLeft ? formatTime(timeLeft) : "Loading..."}
            </p>
          </div>
        ) : (
          <div className="text-center animate-fade-in">
            <FaCheckCircle className="text-green-500 text-6xl mb-4 animate-pulse" />
            <h2 className="text-2xl font-bold text-green-600">
              Challenge Live!
            </h2>
            <p className="text-gray-300 mt-3 text-lg">
              Time Left: {timeLeft ? formatTime(timeLeft) : "Loading..."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChallengeTimer;
