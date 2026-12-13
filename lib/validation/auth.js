import { z } from "zod";
import {
  isValidBdPhone,
  normalizeEmail,
  normalizePhone,
  normalizeUsername,
  USERNAME_REGEX,
} from "../auth/identifier.js";

const name = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(80, "Name is too long");

const phone = z
  .string()
  .trim()
  .refine(isValidBdPhone, "Enter a valid Bangladesh mobile number (01XXXXXXXXX)")
  .transform(normalizePhone);

const email = z
  .string()
  .trim()
  .max(120, "Email is too long")
  .pipe(z.email("Enter a valid email address"))
  .transform(normalizeEmail);

const username = z
  .string()
  .trim()
  .regex(
    USERNAME_REGEX,
    "Username must be 3-30 characters, start with a letter and use only letters, numbers or _",
  )
  .transform(normalizeUsername);

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your number, email or username"),
  password: z.string().min(1, "Enter your password"),
});

export const customerSignupSchema = z
  .object({
    name,
    phone,
    email,
    username,
    password,
    confirmPassword: z.string(),
    areaId: z.string().trim().min(1, "Select your division, district, thana and area"),
    addressLine: z
      .string()
      .trim()
      .min(5, "Enter your full address (house, road, village...)")
      .max(250, "Address is too long"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your number, email or username"),
});

export const createAdminSchema = z
  .object({
    name,
    phone,
    email,
    username,
    password,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

// Admin resets someone's password. Empty = auto-generate.
export const resetPasswordSchema = z.object({
  requestId: z.string().min(1),
  newPassword: z
    .string()
    .optional()
    .transform((v) => (v ?? "").trim())
    .refine((v) => v === "" || (v.length >= 8 && v.length <= 72), {
      message: "Password must be 8-72 characters, or leave it empty to generate one",
    }),
});

// Turns a zod error into { fieldName: "first message" }
export function fieldErrors(error) {
  const flat = z.flattenError(error).fieldErrors;
  const out = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (messages?.length) out[key] = messages[0];
  }
  return out;
}
