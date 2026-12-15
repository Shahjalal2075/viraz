import "server-only";
import { prisma } from "../prisma.js";
import { destroyImage, validateUploadedImage } from "../cloudinary.js";
import { logActivity } from "./activity.js";

export function listBanners({ onlyActive = false } = {}) {
  return prisma.banner.findMany({
    where: onlyActive ? { isActive: true } : {},
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function saveBanner(actor, data) {
  const current = data.id ? await prisma.banner.findUnique({ where: { id: data.id } }) : null;
  if (data.id && !current) return { error: "Banner not found." };

  if (data.imageUrl !== current?.imageUrl) {
    if (!validateUploadedImage("banner", { url: data.imageUrl, publicId: data.imagePublicId })) {
      return { fieldErrors: { imageUrl: "The picture upload could not be verified. Please upload it again." } };
    }
  }
  const fields = {
    title: data.title,
    imageUrl: data.imageUrl,
    publicId: data.imageUrl === current?.imageUrl ? current.publicId : data.imagePublicId,
    linkUrl: data.linkUrl,
    sortOrder: data.sortOrder,
  };
  if (current) {
    await prisma.banner.update({ where: { id: current.id }, data: fields });
    if (current.publicId && current.publicId !== fields.publicId) await destroyImage(current.publicId);
    await logActivity(actor.id, "BANNER_UPDATED", "Banner", current.id, { title: data.title });
    return { ok: true, id: current.id };
  }
  const created = await prisma.banner.create({ data: fields, select: { id: true } });
  await logActivity(actor.id, "BANNER_ADDED", "Banner", created.id, { title: data.title });
  return { ok: true, id: created.id };
}

export async function setBannerActive(actor, id, isActive) {
  const res = await prisma.banner.updateMany({ where: { id }, data: { isActive: Boolean(isActive) } });
  if (res.count === 0) return { error: "Banner not found." };
  await logActivity(actor.id, isActive ? "BANNER_ENABLED" : "BANNER_DISABLED", "Banner", id);
  return { ok: true };
}

export async function deleteBanner(actor, id) {
  const banner = await prisma.banner.findUnique({ where: { id } });
  if (!banner) return { error: "Banner not found." };
  await prisma.banner.delete({ where: { id } });
  await destroyImage(banner.publicId);
  await logActivity(actor.id, "BANNER_DELETED", "Banner", id, { title: banner.title });
  return { ok: true };
}
