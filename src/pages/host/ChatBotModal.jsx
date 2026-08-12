/* eslint-disable react/prop-types */
import { useSelector } from "react-redux";
import { useGenerateQuestionsFromAIMutation } from "../../redux/api/api";
import AiChatbotModal from "../../shared/AiChatbotModal";

const SUGGESTIONS = [
  "Add 1 easy array question",
  "Generate 2 medium string problems",
  "Give me 2 hard graph questions",
  "Create 4 sorting questions",
  "Add 3 tree traversal questions",
];

export const ChatBotModal = ({ onClose }) => {
  const { challengeID } = useSelector((state) => state.auth);
  const [generateQuestions, { isLoading }] =
    useGenerateQuestionsFromAIMutation();

  const handleSend = async (message) => {
    const res = await generateQuestions({ message, challengeID }).unwrap();
    return res.message;
  };

  return (
    <AiChatbotModal
      title="DSA Question AI Chatbot"
      greeting="Hi there! Ask me to generate coding questions!"
      suggestions={SUGGESTIONS}
      onSend={handleSend}
      onClose={onClose}
      isLoading={isLoading}
      theme="green"
    />
  );
};
