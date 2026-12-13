// Fixed to Bangladesh time so server and browser always print the same text.
const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export function formatDateTime(value) {
  return dateTime.format(new Date(value));
}
