const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

export const validateEmail = (email) => {
  if (!email) return "Email is required.";
  if (!GMAIL_REGEX.test(email))
    return "Email must be a valid Gmail address (e.g., example@gmail.com).";
  return "";
};

export const validatePassword = (password, { minLength } = {}) => {
  if (!password) return "Password is required.";
  if (minLength && password.length < minLength)
    return `Password must be at least ${minLength} characters.`;
  return "";
};

export const validateUsername = (username) =>
  username ? "" : "Username is required.";

// Builds an errors object out of field -> message entries, dropping empty ones.
export const collectErrors = (entries) =>
  Object.fromEntries(Object.entries(entries).filter(([, message]) => message));
