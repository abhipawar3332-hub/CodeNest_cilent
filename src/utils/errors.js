const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

// Normalizes the different error shapes the app deals with: RTK Query
// (`{ status, data }` / `{ status: "FETCH_ERROR", error }`), axios
// (`error.response.data`) and plain `Error` instances.
export const getErrorMessage = (error, fallback = DEFAULT_MESSAGE) => {
  if (!error) return fallback;

  if (typeof error === "string") return error;

  const data = error.data ?? error.response?.data;

  if (typeof data === "string" && data.trim()) return data;

  const fromData =
    data?.message || data?.error?.message || (typeof data?.error === "string" ? data.error : null);
  if (fromData) return fromData;

  if (error.status === "FETCH_ERROR") {
    return "Network error. Please check your internet connection.";
  }

  if (typeof error.status === "number" && error.status >= 500) {
    return "Server error. Please try again later.";
  }

  if (!error.response && error.code === "ERR_NETWORK") {
    return "Network error. Please check your internet connection.";
  }

  if (typeof error.error === "string" && error.error.trim()) return error.error;

  if (error.message) return error.message;

  return fallback;
};

// True for the "not authenticated" responses that the auth bootstrap expects
// while a visitor is simply logged out.
export const isUnauthorizedError = (error) => {
  const status = error?.status ?? error?.response?.status;
  return status === 401 || status === 403;
};
