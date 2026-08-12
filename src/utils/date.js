import moment from "moment";

// "1 December 2024, 2:30 PM"
export const formatDisplayDateTime = (date) =>
  moment(date).format("D MMMM YYYY, h:mm A");

// "1 December 2024"
export const formatDisplayDate = (date) => moment(date).format("D MMMM YYYY");

// "2024-12-01T14:30", the value accepted by <input type="datetime-local" />
export const formatInputDateTime = (date) =>
  moment(date).format("YYYY-MM-DDTHH:mm");

export const convertToUTC = (localDateTime) =>
  new Date(localDateTime).toISOString();
