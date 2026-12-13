"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { normalizePhone } from "@/lib/auth/identifier";
import { deleteChargeRule, setChargeRule } from "@/lib/data/delivery-charge";
import {
  deletePaymentAccount,
  savePaymentAccount,
  setPaymentAccountActive,
} from "@/lib/data/payment-accounts";
import { saveSettings } from "@/lib/data/settings";
import { fieldErrors } from "@/lib/validation/auth";
import {
  chargeRuleSchema,
  deliveryDefaultsSchema,
  generalSettingsSchema,
  paymentAccountSchema,
} from "@/lib/validation/settings";

const str = (formData, key) => String(formData.get(key) ?? "");
const checked = (formData, key) => formData.get(key) === "on";

// ---------------- General settings ----------------
export async function saveGeneralSettingsAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = generalSettingsSchema.safeParse({
    autoAssignEnabled: checked(formData, "autoAssignEnabled"),
    returnSystemEnabled: checked(formData, "returnSystemEnabled"),
    defaultCommissionPercent: str(formData, "defaultCommissionPercent"),
    minPayoutAmount: str(formData, "minPayoutAmount"),
    lowStockThreshold: str(formData, "lowStockThreshold"),
    noAcceptAlertHours: str(formData, "noAcceptAlertHours"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const result = await saveSettings(actor, parsed.data);
  revalidatePath("/admin/settings");
  return { success: result.changed ? "Settings saved." : "No changes to save." };
}

// ---------------- Delivery charge: defaults + kg-wise ----------------
export async function saveDeliveryDefaultsAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = deliveryDefaultsSchema.safeParse({
    defaultDeliveryCharge: str(formData, "defaultDeliveryCharge"),
    kgChargeEnabled: checked(formData, "kgChargeEnabled"),
    kgChargePerKg: str(formData, "kgChargePerKg"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const result = await saveSettings(actor, parsed.data);
  revalidatePath("/admin/delivery-charges");
  return { success: result.changed ? "Delivery charge settings saved." : "No changes to save." };
}

// ---------------- Delivery charge: location rules ----------------
export async function setChargeRuleAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = chargeRuleSchema.safeParse({
    level: str(formData, "level"),
    locationId: str(formData, "locationId"),
    amount: str(formData, "amount"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const result = await setChargeRule(actor, parsed.data);
  if (result.error) return { error: result.error };
  revalidatePath("/admin/delivery-charges");
  return { success: "Charge saved." };
}

// called directly from a button (edit amount inline)
export async function updateChargeRuleAmountAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = chargeRuleSchema.safeParse({
    level: str(formData, "level"),
    locationId: str(formData, "locationId"),
    amount: str(formData, "amount"),
  });
  if (!parsed.success) return { error: Object.values(fieldErrors(parsed.error))[0] ?? "Invalid amount" };
  const result = await setChargeRule(actor, parsed.data);
  if (!result.error) revalidatePath("/admin/delivery-charges");
  return result;
}

export async function deleteChargeRuleAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await deleteChargeRule(actor, str(formData, "id"));
  if (!result.error) revalidatePath("/admin/delivery-charges");
  return result;
}

// ---------------- Payment accounts (bKash / Nagad / bank) ----------------
export async function savePaymentAccountAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = paymentAccountSchema.safeParse({
    id: str(formData, "id") || undefined,
    type: str(formData, "type"),
    accountName: str(formData, "accountName"),
    accountNumber: str(formData, "accountNumber"),
    bankName: str(formData, "bankName"),
    branch: str(formData, "branch"),
    note: str(formData, "note"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const data = { ...parsed.data };
  if (data.type !== "BANK") data.accountNumber = normalizePhone(data.accountNumber);

  const result = await savePaymentAccount(actor, data);
  if (result.error) return { error: result.error };
  revalidatePath("/admin/payment-accounts");
  return { success: data.id ? "Account updated." : "Account added." };
}

export async function togglePaymentAccountAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await setPaymentAccountActive(actor, str(formData, "id"), str(formData, "isActive") === "true");
  if (!result.error) revalidatePath("/admin/payment-accounts");
  return result;
}

export async function deletePaymentAccountAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await deletePaymentAccount(actor, str(formData, "id"));
  if (!result.error) revalidatePath("/admin/payment-accounts");
  return result;
}
