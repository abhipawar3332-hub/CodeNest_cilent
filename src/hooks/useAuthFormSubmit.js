import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { config } from "../constants/config";
import { authEndpoint, dispatchAuthSession } from "../utils/authSession";
import { getApiErrorMessage } from "../utils/errors";

// Email/password submit flow shared by the homepage login and signup forms.
const useAuthFormSubmit = ({
  userType,
  endpoints,
  loadingMessage,
  errorFallback,
  studentRedirect,
  onSubmit,
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const submit = async (formData) => {
    setIsLoading(true);
    const loadingToast = toast.loading(loadingMessage);

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_SERVER}${authEndpoint(userType, endpoints)}`,
        formData,
        config
      );

      const { success, message, user, host } = data;

      if (!success) return;

      if (!dispatchAuthSession(dispatch, { userType, user, host })) {
        toast.error("Unexpected response. Please try again.");
        return;
      }

      toast.success(message);
      onSubmit();
      navigate(userType === "admin" ? "/admin-dashboard" : studentRedirect);
    } catch (error) {
      toast.error(getApiErrorMessage(error, errorFallback));
    } finally {
      toast.dismiss(loadingToast);
      setIsLoading(false);
    }
  };

  return { submit, isLoading };
};

export default useAuthFormSubmit;
