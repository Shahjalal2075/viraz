// Show a stored date in an <input type="date"> (Bangladesh time, UTC+6).
export function toDateInput(value) {
  if (!value) return "";
  const d = new Date(new Date(value).getTime() + 6 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}
