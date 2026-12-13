// Bangladesh mobile number: 01[3-9] + 8 digits  (e.g. 01712345678)
const BD_MOBILE = /^01[3-9]\d{8}$/;

// "+8801712-345678", "8801712345678", "01712 345678" -> "01712345678"
export function normalizePhone(input) {
  let s = String(input ?? "").replace(/[\s\-().]/g, "");
  if (s.startsWith("+880")) s = "0" + s.slice(4);
  else if (s.startsWith("880") && s.length === 13) s = "0" + s.slice(3);
  return s;
}

export function isValidBdPhone(input) {
  return BD_MOBILE.test(normalizePhone(input));
}

export function normalizeEmail(input) {
  return String(input ?? "").trim().toLowerCase();
}

// Username: starts with a letter, then letters/digits/underscore. 3-30 chars.
// Because it must start with a letter and cannot contain "@", it can never
// be confused with a phone number or an email.
export const USERNAME_REGEX = /^[a-zA-Z][a-zA-Z0-9_]{2,29}$/;

export function normalizeUsername(input) {
  return String(input ?? "").trim().toLowerCase();
}

// Login box accepts number, email or username. Returns { field, value }.
export function parseLoginIdentifier(input) {
  const raw = String(input ?? "").trim();
  if (raw.includes("@")) {
    return { field: "email", value: normalizeEmail(raw) };
  }
  if (/^[+\d][\d\s\-().]*$/.test(raw)) {
    return { field: "phone", value: normalizePhone(raw) };
  }
  return { field: "username", value: normalizeUsername(raw) };
}
