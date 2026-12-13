"use server";

import { revalidatePath } from "next/cache";
import { ADMIN_ROLES } from "@/lib/auth/constants";
import { requireRole } from "@/lib/auth/dal";
import {
  addLocations,
  deleteLocation,
  renameLocation,
  setLocationActive,
} from "@/lib/data/location-admin";

const str = (formData, key) => String(formData.get(key) ?? "");
const refresh = () => revalidatePath("/admin/locations");

export async function addLocationsAction(_prev, formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await addLocations(actor, str(formData, "level"), str(formData, "parentId") || null, str(formData, "names"));
  if (result.error) return { error: result.error };
  refresh();

  const parts = [`Added ${result.added}.`];
  if (result.skipped.length) {
    parts.push(`Skipped ${result.skipped.length} that already exist: ${result.skipped.slice(0, 5).join(", ")}${result.skipped.length > 5 ? "..." : ""}`);
  }
  return { success: parts.join(" ") };
}

export async function renameLocationAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await renameLocation(actor, str(formData, "level"), str(formData, "id"), str(formData, "name"));
  if (!result.error) refresh();
  return result;
}

export async function toggleLocationAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await setLocationActive(actor, str(formData, "level"), str(formData, "id"), str(formData, "isActive") === "true");
  if (!result.error) refresh();
  return result;
}

export async function deleteLocationAction(formData) {
  const actor = await requireRole(...ADMIN_ROLES);
  const result = await deleteLocation(actor, str(formData, "level"), str(formData, "id"));
  if (!result.error) refresh();
  return result;
}
