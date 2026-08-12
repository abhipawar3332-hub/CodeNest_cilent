/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";

const THEMES = {
  blue: {
    title: "text-blue-700",
    suggestion: "bg-blue-100 text-blue-800 hover:bg-blue-200",
    userMessage: "bg-blue-100",
    submit: "bg-blue-600",
    submitHover: "hover:bg-blue-700",
  },
  green: {
    title: "text-green-700",
    suggestion: "bg-green-100 text-green-800 hover:bg-green-200",
    userMessage: "bg-green-100",
    submit: "bg-green-600",
    submitHover: "hover:bg-green-700",
  },
};

// Chat modal that asks the backend to generate questions from a prompt.
// `onSend` receives the prompt and resolves with the bot reply text.
function AiChatbotModal({
  title,
  greeting,
  suggestions,
  onSend,
  onClose,
  isLoading,
  theme = "blue",
}) {
  const chatRef = useRef(null);
  const [messages, setMessages] = useState([{ from: "bot", text: greeting }]);
  const [input, setInput] = useState("");

  const colors = THEMES[theme] ?? THEMES.blue;

  const sendMessage = async (msg = input.trim()) => {
    if (!msg) return;

    setMessages((prev) => [...prev, { from: "user", text: msg }]);
    setInput("");
    setMessages((prev) => [...prev, { from: "bot", text: "🤖 Thinking..." }]);

    try {
      const botReply = await onSend(msg);

      setMessages((prev) => [
        ...prev.slice(0, -1),
        { from: "bot", text: botReply },
      ]);

      if (botReply?.toLowerCase().includes("saved")) {
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (error) {
      console.error("Chatbot error:", error);
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { from: "bot", text: "❌ Error connecting to server." },
      ]);
    }
  };

  useEffect(() => {
    const escClose = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", escClose);
    return () => document.removeEventListener("keydown", escClose);
  }, [onClose]);

  useEffect(() => {
    chatRef.current?.scrollTo({
      top: chatRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    document.querySelector("input[type='text']")?.focus();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative z-50 w-full max-w-md bg-white rounded-xl shadow-2xl p-5 flex flex-col h-[600px]">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-red-500 text-xl font-bold"
          aria-label="Close"
        >
          &times;
        </button>

        <h2 className={`text-xl font-semibold mb-3 text-center ${colors.title}`}>
          {title}
        </h2>

        {/* Suggestions */}
        <div className="flex flex-wrap gap-2 mb-3">
          {suggestions.map((text, idx) => (
            <button
              key={idx}
              onClick={() => sendMessage(text)}
              className={`text-sm px-3 py-1 rounded-full transition ${colors.suggestion}`}
            >
              {text}
            </button>
          ))}
        </div>

        {/* Chat */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto bg-gray-50 p-3 rounded-md space-y-2 border border-gray-200"
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`max-w-[80%] px-4 py-2 text-sm rounded-lg whitespace-pre-line ${
                msg.from === "user"
                  ? `${colors.userMessage} text-right self-end ml-auto`
                  : "bg-white border self-start"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 mt-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask me to generate questions..."
            className="flex-1 border border-gray-300 rounded-md px-4 py-2"
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading}
            className={`${colors.submit} text-white px-4 py-2 rounded-lg transition ${
              isLoading ? "opacity-50 cursor-not-allowed" : colors.submitHover
            }`}
          >
            {isLoading ? "Generating..." : "Generate"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AiChatbotModal;
