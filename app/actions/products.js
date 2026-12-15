"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireApprovedVendor, requireRole } from "@/lib/auth/dal";
import { importProductsCsv, CSV_MAX_BYTES } from "@/lib/data/csv-import";
import { deleteProduct, saveProduct, setProductFeatured, setProductRestricted } from "@/lib/data/products";
import { parseJsonList, str } from "@/lib/form";
import { productSchema } from "@/lib/validation/catalog";

function refresh() {
  revalidatePath("/vendor/products");
  revalidatePath("/vendor");
  revalidatePath("/admin/products");
  revalidatePath("/admin");
}

// Used by the vendor (add + edit own product) and by the admin (edit any product)
export async function saveProductAction(_prev, formData) {
  const user = await requireRole("VENDOR", ...ADMIN_ROLES);
  const isAdmin = ADMIN_ROLES.includes(user.role);
  if (!isAdmin && user.vendor?.status !== "APPROVED") redirect("/vendor");

  const parsed = productSchema.safeParse({
    name: str(formData, "name"),
    description: str(formData, "description"),
    categoryId: str(formData, "categoryId"),
    brandId: str(formData, "brandId"),
    unit: str(formData, "unit"),
    price: str(formData, "price"),
    discountType: str(formData, "discountType"),
    discountValue: str(formData, "discountValue"),
    discountStartsAt: str(formData, "discountStartsAt"),
    discountEndsAt: str(formData, "discountEndsAt"),
    images: parseJsonList(str(formData, "images")),
    variants: parseJsonList(str(formData, "variants")),
  });
  if (!parsed.success) {
    const errors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (!errors[key]) errors[key] = issue.message;
    }
    return { fieldErrors: errors };
  }

  const result = await saveProduct(user, {
    productId: str(formData, "productId") || undefined,
    vendorId: user.vendor?.id,
    data: parsed.data,
  });
  if (result.error || result.fieldErrors) return { error: result.error, fieldErrors: result.fieldErrors };

  refresh();
  const note = result.keptAtZero ? "&note=kept" : "";
  redirect(`${isAdmin ? "/admin/products" : "/vendor/products"}?saved=1${note}`);
}

export async function deleteProductAction(formData) {
  const user = await requireRole("VENDOR", ...ADMIN_ROLES);
  const result = await deleteProduct(user, str(formData, "id"), user.vendor?.id);
  if (!result.error) refresh();
  return result;
}

// Admin: stop / allow a product (customers cannot see a restricted product)
export async function setRestrictedAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await setProductRestricted(actor, str(formData, "id"), str(formData, "restricted") === "true", str(formData, "reason"));
  if (!result.error) refresh();
  return result;
}

export async function setFeaturedAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await setProductFeatured(actor, str(formData, "id"), str(formData, "isFeatured") === "true");
  if (!result.error) refresh();
  return result;
}

export async function importCsvAction(_prev, formData) {
  const user = await requireApprovedVendor();
  const file = formData.get("file");
  if (!file || typeof file === "string" || file.size === 0) return { errors: [{ row: 0, message: "Choose a CSV file first." }] };
  if (file.size > CSV_MAX_BYTES) return { errors: [{ row: 0, message: "The file is bigger than 1 MB." }] };
  if (!/\.csv$/i.test(file.name ?? "")) return { errors: [{ row: 0, message: "The file must be a .csv file." }] };

  const result = await importProductsCsv(user.vendor.id, await file.text(), productSchema);
  if (result.errors) return { errors: result.errors };
  refresh();
  return { success: `${result.products} product(s) with ${result.variations} size/colour row(s) added and live.` };
}
