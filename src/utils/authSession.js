import { hostExists, userExists } from "../redux/reducers/auth";

// Stores the authenticated entity for the given user type.
// Returns false when the response does not carry the expected entity.
export const dispatchAuthSession = (dispatch, { userType, user, host }) => {
  if (userType === "admin" && host) {
    dispatch(hostExists(host));
    return true;
  }
  if (userType === "student" && user) {
    dispatch(userExists(user));
    return true;
  }
  return false;
};

export const authEndpoint = (userType, { admin, student }) =>
  userType === "admin" ? admin : student;
