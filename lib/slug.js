// "Rahim's Fashion House" -> "rahims-fashion-house". Non-latin names give "" (caller adds a fallback).
export function slugify(input) {
  return String(input ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

const CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
export function randomSuffix(length = 6) {
  let out = "";
  for (let i = 0; i < length; i++) out += CHARS[Math.floor(Math.random() * CHARS.length)];
  return out;
}
