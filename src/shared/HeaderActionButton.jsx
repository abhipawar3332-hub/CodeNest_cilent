/* eslint-disable react/prop-types */
import clsx from "clsx";

// Pill shaped action button used in the challenge/quiz/batch headers.
function HeaderActionButton({ label, icon: Icon, onClick, color, className }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-full font-medium shadow-lg transition duration-200 transform hover:scale-105 whitespace-nowrap text-sm sm:text-base",
        {
          "bg-green-500 text-white hover:bg-green-600": color === "green",
          "bg-indigo-600 text-white hover:bg-indigo-700": color === "indigo",
          "bg-red-600 text-white hover:bg-red-700": color === "red",
        },
        className
      )}
    >
      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
      {label}
    </button>
  );
}

export default HeaderActionButton;
