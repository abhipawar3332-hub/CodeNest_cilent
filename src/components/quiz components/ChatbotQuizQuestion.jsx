/* eslint-disable react/prop-types */
import { useSelector } from "react-redux";
import { useAddQuestionToQuizWithAIMutation } from "../../redux/api/api";
import AiChatbotModal from "../../shared/AiChatbotModal";

const SUGGESTIONS = [
  "Add 5 easy math questions",
  "Generate 3 medium science questions",
  "Give me 2 hard history questions",
  "Create 4 geography questions",
  "Add 5 programming-related questions",
];

export const ChatbotQuizQuestion = ({ onClose }) => {
  const { quizID } = useSelector((state) => state.auth);
  const [addQuestionToQuizWithAI, { isLoading }] =
    useAddQuestionToQuizWithAIMutation();

  const handleSend = async (message) => {
    const res = await addQuestionToQuizWithAI({ message, quizID }).unwrap();
    return res.message;
  };

  return (
    <AiChatbotModal
      title="MCQ Question AI Chatbot"
      greeting="Hi there! Ask me to generate multiple-choice questions!"
      suggestions={SUGGESTIONS}
      onSend={handleSend}
      onClose={onClose}
      isLoading={isLoading}
      theme="blue"
    />
  );
};
