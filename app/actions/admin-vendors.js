"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { reviewVendor, setVendorCommission } from "@/lib/data/vendors";
import { str } from "@/lib/form";
import { optionalPercent } from "@/lib/validation/common";

function refresh(vendorId) {
  revalidatePath("/admin/vendors");
  revalidatePath(`/admin/vendors/${vendorId}`);
  revalidatePath("/admin");
}

// action = approve | reject | suspend
export async function reviewVendorAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const vendorId = str(formData, "vendorId");
  const result = await reviewVendor(actor, vendorId, str(formData, "action"), str(formData, "reason"));
  if (!result.error) refresh(vendorId);
  return result;
}

export async function setVendorCommissionAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const vendorId = str(formData, "vendorId");
  const parsed = optionalPercent("Commission").safeParse(str(formData, "commissionRate"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const result = await setVendorCommission(actor, vendorId, parsed.data);
  if (result.error) return { error: result.error };
  refresh(vendorId);
  return { success: parsed.data === null ? "Now using the category or default rate." : `Commission set to ${parsed.data}%.` };
}
