import { useEffect } from "react";
import toast from "react-hot-toast";
import { getErrorMessage } from "../utils/errors";

const useMutationToast = ({
  isLoading,
  isSuccess,
  data,
  isError,
  error,
  loadingMessage,
  successMessage,
  errorMessage,
}) => {
  useEffect(() => {
    if (isLoading) {
      toast.loading(loadingMessage || "Processing...");
    } else if (isSuccess) {
      toast.dismiss();
      toast.success(data?.message || successMessage || "Operation successful");
    } else if (isError) {
      toast.dismiss();
      console.error("Mutation failed:", error);
      toast.error(getErrorMessage(error, errorMessage));
    }
  }, [
    isLoading,
    isSuccess,
    isError,
    data,
    error,
    loadingMessage,
    successMessage,
    errorMessage,
  ]);
};

export default useMutationToast;
