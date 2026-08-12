/* eslint-disable react/prop-types */
import { formatDisplayDateTime } from "../utils/date";

// Gradient card showing a labelled date in the challenge/quiz/batch headers.
function HeaderDateCard({ label, icon: Icon, date }) {
  return (
    <section className="flex flex-col items-start bg-gradient-to-r from-indigo-200 to-indigo-300 text-indigo-800 py-4 px-6 rounded-lg font-semibold shadow-md w-full sm:w-auto max-w-xs transition duration-300 transform hover:scale-105">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="text-indigo-600" />
        <span className="font-bold text-indigo-700">{label}</span>
      </div>
      <span className="text-gray-700">{formatDisplayDateTime(date)}</span>
    </section>
  );
}

export default HeaderDateCard;
