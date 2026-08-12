/* eslint-disable react/prop-types */
import { FaGoogle } from "react-icons/fa";
import ButtonSpinner from "./ButtonSpinner";

function GoogleAuthButton({ label, onClick, isLoading, disabled }) {
  return (
    <button
      type="button"
      className="w-full bg-[#34A853] text-white font-bold py-2 rounded-lg mt-4 hover:bg-[#2c8d44] transition"
      disabled={disabled}
      onClick={onClick}
    >
      <div className="flex items-center justify-center space-x-2">
        <FaGoogle className="w-5 h-5" />
        <span>{isLoading ? <ButtonSpinner /> : label}</span>
      </div>
    </button>
  );
}

export default GoogleAuthButton;
