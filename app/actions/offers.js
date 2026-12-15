"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import { deleteOffer, saveOffer, setOfferActive } from "@/lib/data/offers";
import { parseJsonList, str } from "@/lib/form";
import { fieldErrors } from "@/lib/validation/auth";
import { offerSchema } from "@/lib/validation/catalog";

async function who() {
  const user = await requireRole("VENDOR", ...ADMIN_ROLES);
  const isAdmin = ADMIN_ROLES.includes(user.role);
  if (!isAdmin && user.vendor?.status !== "APPROVED") redirect("/vendor");
  return { user, isAdmin, vendorId: user.vendor?.id };
}
const refresh = () => {
  revalidatePath("/vendor/offers");
  revalidatePath("/admin/offers");
};

export async function saveOfferAction(_prev, formData) {
  const { user, isAdmin, vendorId } = await who();
  const parsed = offerSchema.safeParse({
    id: str(formData, "id"),
    title: str(formData, "title"),
    imageUrl: str(formData, "imageUrl"),
    imagePublicId: str(formData, "imagePublicId"),
    discountType: str(formData, "discountType"),
    discountValue: str(formData, "discountValue"),
    startsAt: str(formData, "startsAt"),
    endsAt: str(formData, "endsAt"),
    productIds: parseJsonList(str(formData, "productIds")).map(String),
  });
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const result = await saveOffer(user, { vendorId, data: parsed.data });
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };
  refresh();
  redirect(`${isAdmin ? "/admin/offers" : "/vendor/offers"}?saved=1`);
}

export async function toggleOfferAction(formData) {
  const { user, vendorId } = await who();
  const r = await setOfferActive(user, vendorId, str(formData, "id"), str(formData, "isActive") === "true");
  if (!r.error) refresh();
  return r;
}

export async function deleteOfferAction(formData) {
  const { user, vendorId } = await who();
  const r = await deleteOffer(user, vendorId, str(formData, "id"));
  if (!r.error) refresh();
  return r;
}
