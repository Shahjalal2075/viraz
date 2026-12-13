"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROLES, ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { createAdmin, resetUserPassword, setAdminStatus } from "@/lib/auth/service";
import { createAdminSchema, fieldErrors, resetPasswordSchema } from "@/lib/validation/auth";

const str = (formData, key) => String(formData.get(key) ?? "");

// Super Admin only
export async function createAdminAction(_prev, formData) {
  const actor = await requireRole(ROLES.SUPER_ADMIN);

  const values = {
    name: str(formData, "name"),
    phone: str(formData, "phone"),
    email: str(formData, "email"),
    username: str(formData, "username"),
  };
  const parsed = createAdminSchema.safeParse({
    ...values,
    password: str(formData, "password"),
    confirmPassword: str(formData, "confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error), values };

  const result = await createAdmin(actor, parsed.data);
  if (result.error || result.fieldErrors) {
    return { error: result.error, fieldErrors: result.fieldErrors, values };
  }
  revalidatePath("/admin/admins");
  return { success: `Admin "${result.admin.name}" created.` };
}

// Super Admin only
export async function setAdminStatusAction(formData) {
  const actor = await requireRole(ROLES.SUPER_ADMIN);
  await setAdminStatus(actor, str(formData, "adminId"), str(formData, "status"));
  revalidatePath("/admin/admins");
}

// Admin + Super Admin (admins' own passwords: Super Admin only, checked in service)
export async function resetPasswordAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);

  const parsed = resetPasswordSchema.safeParse({
    requestId: str(formData, "requestId"),
    newPassword: str(formData, "newPassword"),
  });
  if (!parsed.success) {
    return { error: Object.values(fieldErrors(parsed.error))[0] ?? "Invalid input" };
  }

  const result = await resetUserPassword(actor, parsed.data.requestId, parsed.data.newPassword);
  if (result.error) return { error: result.error };

  revalidatePath("/admin/password-resets");
  revalidatePath("/admin");
  return { done: { userName: result.userName, tempPassword: result.tempPassword } };
}
