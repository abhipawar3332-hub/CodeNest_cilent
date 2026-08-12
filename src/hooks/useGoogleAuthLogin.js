import { useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { config } from "../constants/config";
import { authEndpoint, dispatchAuthSession } from "../utils/authSession";
import { getNetworkErrorMessage } from "../utils/errors";

// Google "auth-code" login shared by the homepage login and signup forms.
const useGoogleAuthLogin = ({ userType, onSubmit, studentRedirect }) => {
  const [googleLoginLoading, setGoogleLoginLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const responseGoogle = async (response) => {
    let googleLoginToast;
    try {
      setGoogleLoginLoading(true);
      googleLoginToast = toast.loading(
        "Logging you in with Google... please wait."
      );

      const authCode = response?.code;
      if (!authCode) {
        toast.error("Google authentication failed. Please try again.");
        return;
      }

      const endpoint = authEndpoint(userType, {
        admin: "/admin/loginWithGoogle",
        student: "/user/loginWithGoogle",
      });

      const { data } = await axios.post(
        `${import.meta.env.VITE_SERVER}${endpoint}`,
        { code: authCode },
        config
      );

      const { success, message, user, host } = data;

      if (!success) {
        toast.error("Login failed. Please try again.");
        return;
      }

      if (!dispatchAuthSession(dispatch, { userType, user, host })) {
        toast.error("Unexpected response from the server. Please try again.");
        return;
      }

      toast.success(message);
      onSubmit();
      navigate(userType === "admin" ? "/admin-dashboard" : studentRedirect);
    } catch (error) {
      console.log("Error during Google login:", error);
      toast.error(
        getNetworkErrorMessage(error, "Google login failed. Please try again.")
      );
    } finally {
      toast.dismiss(googleLoginToast);
      setGoogleLoginLoading(false);
    }
  };

  const handleLoginWithGoogle = useGoogleLogin({
    onSuccess: responseGoogle,
    onError: responseGoogle,
    flow: "auth-code",
  });

  return { handleLoginWithGoogle, googleLoginLoading };
};

export default useGoogleAuthLogin;
