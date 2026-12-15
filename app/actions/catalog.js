"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import {
  addAttributeValue, deleteAttributeValue, deleteBrand, deleteCategory, saveBrand, saveCategory,
  setBrandActive, setCategoryActive, updateAttributeValue,
} from "@/lib/data/catalog";
import { deleteBanner, saveBanner, setBannerActive } from "@/lib/data/banners";
import { str } from "@/lib/form";
import { fieldErrors } from "@/lib/validation/auth";
import { attributeValueSchema, bannerSchema, brandSchema, categorySchema } from "@/lib/validation/catalog";

const pick = (formData, keys) => Object.fromEntries(keys.map((k) => [k, str(formData, k)]));

// ------------------------- Categories -------------------------
export async function saveCategoryAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = categorySchema.safeParse(pick(formData, ["id", "name", "imageUrl", "imagePublicId", "commissionRate", "sortOrder"]));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const result = await saveCategory(actor, parsed.data);
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };
  revalidatePath("/admin/categories");
  return { success: parsed.data.id ? "Category updated." : "Category added." };
}
export async function toggleCategoryAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const r = await setCategoryActive(actor, str(formData, "id"), str(formData, "isActive") === "true");
  if (!r.error) revalidatePath("/admin/categories");
  return r;
}
export async function deleteCategoryAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const r = await deleteCategory(actor, str(formData, "id"));
  if (!r.error) revalidatePath("/admin/categories");
  return r;
}

// ------------------------- Brands -------------------------
export async function saveBrandAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = brandSchema.safeParse(pick(formData, ["id", "name", "logoUrl", "logoPublicId"]));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const result = await saveBrand(actor, parsed.data);
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };
  revalidatePath("/admin/brands");
  return { success: parsed.data.id ? "Brand updated." : "Brand added." };
}
export async function toggleBrandAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const r = await setBrandActive(actor, str(formData, "id"), str(formData, "isActive") === "true");
  if (!r.error) revalidatePath("/admin/brands");
  return r;
}
export async function deleteBrandAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const r = await deleteBrand(actor, str(formData, "id"));
  if (!r.error) revalidatePath("/admin/brands");
  return r;
}

// ------------------------- Sizes and colours -------------------------
export async function addAttributeValueAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = attributeValueSchema.safeParse(pick(formData, ["attribute", "value", "colorHex"]));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const result = await addAttributeValue(actor, parsed.data);
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };
  revalidatePath("/admin/attributes");
  return { success: `${parsed.data.value} added.` };
}
export async function updateAttributeValueAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = attributeValueSchema.safeParse(pick(formData, ["attribute", "value", "colorHex"]));
  if (!parsed.success) return { error: Object.values(fieldErrors(parsed.error))[0] };
  const r = await updateAttributeValue(actor, str(formData, "id"), parsed.data);
  if (!r.error) revalidatePath("/admin/attributes");
  return r;
}
export async function deleteAttributeValueAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const r = await deleteAttributeValue(actor, str(formData, "id"));
  if (!r.error) revalidatePath("/admin/attributes");
  return r;
}

// ------------------------- Homepage banners -------------------------
export async function saveBannerAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const parsed = bannerSchema.safeParse(pick(formData, ["id", "title", "imageUrl", "imagePublicId", "linkUrl", "sortOrder"]));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const result = await saveBanner(actor, parsed.data);
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };
  revalidatePath("/admin/banners");
  return { success: parsed.data.id ? "Banner updated." : "Banner added." };
}
export async function toggleBannerAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const r = await setBannerActive(actor, str(formData, "id"), str(formData, "isActive") === "true");
  if (!r.error) revalidatePath("/admin/banners");
  return r;
}
export async function deleteBannerAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const r = await deleteBanner(actor, str(formData, "id"));
  if (!r.error) revalidatePath("/admin/banners");
  return r;
}
