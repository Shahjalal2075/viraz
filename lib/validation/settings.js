import { z } from "zod";
import { isValidBdPhone } from "../auth/identifier.js";

const money = (label, max = 1_000_000) =>
  z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, `${label} must be a number like 60 or 60.50`)
    .transform(Number)
    .refine((v) => v <= max, `${label} is too large`);

const percent = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a percentage like 10 or 7.5")
  .transform(Number)
  .refine((v) => v <= 100, "Cannot be more than 100");

const wholeNumber = (label, min, max) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, `${label} must be a whole number`)
    .transform(Number)
    .refine((v) => v >= min && v <= max, `${label} must be between ${min} and ${max}`);

export const generalSettingsSchema = z.object({
  autoAssignEnabled: z.boolean(),
  returnSystemEnabled: z.boolean(),
  defaultCommissionPercent: percent,
  minPayoutAmount: money("Minimum payout"),
  lowStockThreshold: wholeNumber("Low stock alert", 0, 100000),
  noAcceptAlertHours: wholeNumber("Hours", 1, 72),
});

export const deliveryDefaultsSchema = z
  .object({
    defaultDeliveryCharge: money("Default charge", 100000),
    kgChargeEnabled: z.boolean(),
    kgChargePerKg: money("Per kg charge", 100000),
  })
  .refine((v) => !v.kgChargeEnabled || v.kgChargePerKg > 0, {
    path: ["kgChargePerKg"],
    message: "Enter the per kg charge (more than 0) when kg-wise charge is ON",
  });

export const chargeRuleSchema = z.object({
  level: z.enum(["division", "district", "thana", "area"], {
    message: "Select at least a division",
  }),
  locationId: z.string().trim().min(1, "Select a location"),
  amount: money("Charge", 100000),
});

const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters`)
    .transform((v) => (v === "" ? null : v));

export const paymentAccountSchema = z
  .object({
    id: z.string().trim().optional(),
    type: z.enum(["BKASH", "NAGAD", "BANK"], { message: "Select a type" }),
    accountName: optionalText(80),
    accountNumber: z.string().trim().min(3, "Enter the account number").max(40, "Too long"),
    bankName: optionalText(80),
    branch: optionalText(80),
    note: optionalText(200),
  })
  .superRefine((v, ctx) => {
    if (v.type === "BANK") {
      if (!v.bankName) {
        ctx.addIssue({ code: "custom", path: ["bankName"], message: "Enter the bank name" });
      }
      if (!/^[0-9A-Za-z\- ]{5,40}$/.test(v.accountNumber)) {
        ctx.addIssue({
          code: "custom",
          path: ["accountNumber"],
          message: "Enter a valid account number (letters, numbers, - only)",
        });
      }
    } else if (!isValidBdPhone(v.accountNumber)) {
      ctx.addIssue({
        code: "custom",
        path: ["accountNumber"],
        message: "Enter a valid mobile number (01XXXXXXXXX)",
      });
    }
  });
