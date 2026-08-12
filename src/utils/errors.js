// Extracts a human readable message from an axios/RTK Query error.
export const getApiErrorMessage = (error, fallback = "Something Went Wrong") =>
  error?.response?.data?.message || error?.data?.message || fallback;

// Maps network/server failures to a friendly message, falling back to the API message.
export const getNetworkErrorMessage = (error, fallback) => {
  if (!error?.response) return "Network error. Please check your internet connection.";
  if (error.response.status >= 500) return "Server error. Please try again later.";
  return getApiErrorMessage(error, fallback);
};
