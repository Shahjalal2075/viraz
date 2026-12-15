import { z } from "zod";
import { isValidBdPhone, normalizePhone } from "../auth/identifier.js";

export const money = (label, { max = 1_000_000, positive = false } = {}) =>
  z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, `${label} must be a number like 60 or 60.50`)
    .transform(Number)
    .refine((v) => v <= max, `${label} is too large`)
    .refine((v) => !positive || v > 0, `${label} must be more than 0`);

export const percent = (label = "Percentage") =>
  z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, `${label} must be a number like 10 or 7.5`)
    .transform(Number)
    .refine((v) => v <= 100, "Cannot be more than 100");

export const wholeNumber = (label, min, max) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} must be a whole number`)
    .transform(Number)
    .refine((v) => v >= min && v <= max, `${label} must be between ${min} and ${max}`);

export const text = (label, min, max) =>
  z
    .string()
    .trim()
    .min(min, min === 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

// "" -> null
export const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters`)
    .transform((v) => (v === "" ? null : v));

export const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === "" || isValidBdPhone(v), "Enter a valid mobile number (01XXXXXXXXX)")
  .transform((v) => (v === "" ? null : normalizePhone(v)));

// "" -> null, otherwise a percentage
export const optionalPercent = (label) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d+(\.\d{1,2})?$/.test(v), `${label} must be a number like 10 or 7.5`)
    .transform((v) => (v === "" ? null : Number(v)))
    .refine((v) => v === null || v <= 100, "Cannot be more than 100");

// "" -> null. Only https links are accepted for pictures.
export const optionalHttpsUrl = z
  .string()
  .trim()
  .max(500, "Link is too long")
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/.test(v), "Enter a link that starts with https://")
  .transform((v) => (v === "" ? null : v));

// "" -> null, otherwise a valid date.
// A plain date (2026-12-20) means Bangladesh time: start of that day, or with {end:true} the end of that day.
export const optionalDate = (label, { end = false } = {}) =>
  z
    .string()
    .trim()
    .refine((v) => v === "" || !Number.isNaN(parseDate(v, end).getTime()), `${label} is not a valid date`)
    .transform((v) => (v === "" ? null : parseDate(v, end)));

function parseDate(value, end) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T${end ? "23:59:59.999" : "00:00:00.000"}+06:00`);
  }
  return new Date(value);
}
