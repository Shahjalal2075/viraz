"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireApprovedVendor, requireRole } from "@/lib/auth/dal";
import { createSession } from "@/lib/auth/session";
import { submitVendorApplication, registerVendorAccount, updateShopSettings } from "@/lib/data/vendors";
import { str } from "@/lib/form";
import { createAdminSchema, fieldErrors } from "@/lib/validation/auth";
import { shopSettingsSchema, vendorApplicationSchema } from "@/lib/validation/vendor";

// Step 1: open a vendor account (same login rules as everybody)
export async function vendorRegisterAction(_prev, formData) {
  const values = { name: str(formData, "name"), phone: str(formData, "phone"), email: str(formData, "email"), username: str(formData, "username") };
  const parsed = createAdminSchema.safeParse({
    ...values,
    password: str(formData, "password"),
    confirmPassword: str(formData, "confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const result = await registerVendorAccount(parsed.data);
  if (result.fieldErrors || result.error) return { fieldErrors: result.fieldErrors, error: result.error, values };

  await createSession(result.user);
  redirect("/vendor");
}

const SHOP_FIELDS = [
  "shopName", "shopPhone", "description", "areaId", "addressLine",
  "logoUrl", "logoPublicId", "bannerUrl", "bannerPublicId",
  "bankName", "bankAccountName", "bankAccountNumber", "mobileBankingType", "mobileBankingNumber",
  "documentType", "documentNumber", "documentUrl", "documentPublicId",
];

// Step 2: the shop application (also used to send it again after a rejection)
export async function submitApplicationAction(_prev, formData) {
  const user = await requireRole("VENDOR");
  const raw = Object.fromEntries(SHOP_FIELDS.map((key) => [key, str(formData, key)]));

  const parsed = vendorApplicationSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const result = await submitVendorApplication(user, parsed.data);
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };

  revalidatePath("/vendor");
  redirect("/vendor");
}

const SETTINGS_FIELDS = [
  "shopPhone", "description", "policy", "logoUrl", "logoPublicId", "bannerUrl", "bannerPublicId",
  "bankName", "bankAccountName", "bankAccountNumber", "mobileBankingType", "mobileBankingNumber",
];

export async function updateShopSettingsAction(_prev, formData) {
  const user = await requireApprovedVendor();
  const raw = Object.fromEntries(SETTINGS_FIELDS.map((key) => [key, str(formData, key)]));

  const parsed = shopSettingsSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const result = await updateShopSettings(user.vendor.id, parsed.data);
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };
  revalidatePath("/vendor/shop");
  return { success: "Shop settings saved." };
}
