import { z } from "zod";
import { isValidBdPhone, normalizePhone } from "../auth/identifier.js";
import { optionalPhone, optionalText, text } from "./common.js";

const emptyToNull = (v) => (v === "" || v === undefined ? null : v);

const maybe = (max) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters`)
    .optional()
    .transform((v) => emptyToNull(v));

// A picture that was uploaded to Cloudinary. The server re-checks the link (see lib/cloudinary.js).
const image = (label) => ({
  url: z.string().trim().min(1, `${label} is required`),
  publicId: z.string().trim().min(1, `${label} is required`),
});

export const vendorAccountSchema = z.object({
  name: text("Name", 2, 80),
  phone: z
    .string()
    .trim()
    .refine(isValidBdPhone, "Enter a valid Bangladesh mobile number (01XXXXXXXXX)")
    .transform(normalizePhone),
});

// Payout details: a full bank account OR a bKash/Nagad number (at least one).
function payoutRule(v, ctx) {
  const bankAny = v.bankName || v.bankAccountName || v.bankAccountNumber;
  const bankFull = v.bankName && v.bankAccountName && v.bankAccountNumber;
  const mobileAny = v.mobileBankingType || v.mobileBankingNumber;
  const mobileFull = v.mobileBankingType && v.mobileBankingNumber;

  if (bankAny && !bankFull) {
    ctx.addIssue({ code: "custom", path: ["bankAccountNumber"], message: "Fill bank name, account name and account number, or leave all three empty" });
  }
  if (mobileAny && !mobileFull) {
    ctx.addIssue({ code: "custom", path: ["mobileBankingNumber"], message: "Choose bKash/Nagad and enter the number, or leave both empty" });
  }
  if (mobileFull && !isValidBdPhone(v.mobileBankingNumber)) {
    ctx.addIssue({ code: "custom", path: ["mobileBankingNumber"], message: "Enter a valid mobile number (01XXXXXXXXX)" });
  }
  if (!bankFull && !mobileFull) {
    ctx.addIssue({ code: "custom", path: ["bankAccountNumber"], message: "Add a bank account or a bKash/Nagad number for payouts" });
  }
}

const payoutFields = {
  bankName: maybe(80),
  bankAccountName: maybe(80),
  bankAccountNumber: maybe(40),
  mobileBankingType: z
    .enum(["", "BKASH", "NAGAD"])
    .optional()
    .transform((v) => emptyToNull(v)),
  mobileBankingNumber: maybe(20),
};

function normalizePayout(v) {
  return {
    ...v,
    mobileBankingNumber: v.mobileBankingNumber ? normalizePhone(v.mobileBankingNumber) : null,
  };
}

export const vendorApplicationSchema = z
  .object({
    shopName: text("Shop name", 2, 80),
    shopPhone: optionalPhone,
    description: optionalText(500),
    areaId: z.string().trim().min(1, "Select your division, district, thana and area"),
    addressLine: text("Address", 5, 250),
    logoUrl: image("Shop logo").url,
    logoPublicId: image("Shop logo").publicId,
    bannerUrl: maybe(500),
    bannerPublicId: maybe(300),
    ...payoutFields,
    documentType: z.enum(["TRADE_LICENSE", "NID"], { message: "Select the document type" }),
    documentNumber: text("Document number", 3, 40),
    documentUrl: image("Document picture").url,
    documentPublicId: image("Document picture").publicId,
  })
  .superRefine(payoutRule)
  .transform(normalizePayout);

// Approved vendor edits: logo, banner, description, policy, phone, payout info.
export const shopSettingsSchema = z
  .object({
    shopPhone: optionalPhone,
    description: optionalText(500),
    policy: optionalText(3000),
    logoUrl: image("Shop logo").url,
    logoPublicId: image("Shop logo").publicId,
    bannerUrl: maybe(500),
    bannerPublicId: maybe(300),
    ...payoutFields,
  })
  .superRefine(payoutRule)
  .transform(normalizePayout);

export const reasonSchema = z.object({
  reason: text("Reason", 3, 300),
});
