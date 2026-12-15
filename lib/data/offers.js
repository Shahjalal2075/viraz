import "server-only";
import { prisma } from "../prisma.js";
import { ADMIN_ROLES, ROLES } from "../auth/constants.js";
import { toDateInput } from "../date.js";
import { validateUploadedImage } from "../cloudinary.js";
import { logActivity } from "./activity.js";

// vendorId given = only that shop's offers. Not given = all offers (admin).
export async function listOffers({ vendorId } = {}) {
  const rows = await prisma.offer.findMany({
    where: vendorId ? { vendorId } : {},
    orderBy: { createdAt: "desc" },
    include: {
      vendor: { select: { shopName: true } },
      _count: { select: { products: true } },
    },
  });
  const now = Date.now();
  return rows.map((o) => {
    const started = !o.startsAt || o.startsAt.getTime() <= now;
    const ended = o.endsAt && o.endsAt.getTime() < now;
    return {
      id: o.id,
      title: o.title,
      imageUrl: o.imageUrl,
      discountType: o.discountType,
      discountValue: Number(o.discountValue),
      startsAt: o.startsAt,
      endsAt: o.endsAt,
      isActive: o.isActive,
      shopName: o.vendor?.shopName ?? null,
      productCount: o._count.products,
      state: !o.isActive ? "off" : ended ? "ended" : started ? "running" : "scheduled",
    };
  });
}

export async function getOfferForEdit(id, vendorId) {
  const o = await prisma.offer.findFirst({
    where: { id, ...(vendorId ? { vendorId } : {}) },
    include: { products: { select: { id: true, name: true, unit: true, price: true, vendor: { select: { shopName: true } } } } },
  });
  if (!o) return null;
  return {
    id: o.id,
    title: o.title,
    imageUrl: o.imageUrl ?? "",
    discountType: o.discountType,
    discountValue: String(Number(o.discountValue)),
    startsAt: toDateInput(o.startsAt),
    endsAt: toDateInput(o.endsAt),
    products: o.products.map((p) => ({ id: p.id, name: p.name, unit: p.unit, price: Number(p.price), shopName: p.vendor.shopName })),
  };
}

// actor = vendor: only own products and own offers. actor = admin: any product, any offer.
export async function saveOffer(actor, { vendorId, data }) {
  const isAdmin = ADMIN_ROLES.includes(actor.role);
  if (!isAdmin && actor.role !== ROLES.VENDOR) return { error: "Not allowed." };

  const current = data.id ? await prisma.offer.findUnique({ where: { id: data.id } }) : null;
  if (data.id) {
    if (!current) return { error: "Offer not found." };
    if (!isAdmin && current.vendorId !== vendorId) return { error: "Offer not found." };
  }

  const productIds = [...new Set(data.productIds)];
  const found = await prisma.product.count({
    where: { id: { in: productIds }, deletedAt: null, ...(isAdmin ? {} : { vendorId }) },
  });
  if (found !== productIds.length) {
    return { fieldErrors: { productIds: isAdmin ? "One of the products no longer exists" : "You can only add your own products" } };
  }

  if (data.imageUrl && data.imageUrl !== current?.imageUrl) {
    // vendor offers and admin offers share the same upload folder
    if (!/^https:\/\/res\.cloudinary\.com\//.test(data.imageUrl) || !validateUploadedImage("offer-image", { url: data.imageUrl, publicId: data.imagePublicId ?? "" })) {
      return { fieldErrors: { imageUrl: "The picture upload could not be verified. Please upload it again." } };
    }
  }

  const fields = {
    title: data.title,
    imageUrl: data.imageUrl,
    discountType: data.discountType,
    discountValue: data.discountValue,
    startsAt: data.startsAt,
    endsAt: data.endsAt,
    products: { set: productIds.map((id) => ({ id })) },
  };
  let id;
  if (current) {
    await prisma.offer.update({ where: { id: current.id }, data: fields });
    id = current.id;
  } else {
    const created = await prisma.offer.create({
      data: { ...fields, vendorId: isAdmin ? null : vendorId, products: { connect: productIds.map((p) => ({ id: p })) } },
      select: { id: true },
    });
    id = created.id;
  }
  if (isAdmin) await logActivity(actor.id, current ? "OFFER_UPDATED" : "OFFER_ADDED", "Offer", id, { title: data.title, products: productIds.length });
  return { ok: true, id };
}

async function ownOffer(actor, vendorId, id) {
  const isAdmin = ADMIN_ROLES.includes(actor.role);
  if (!isAdmin && actor.role !== ROLES.VENDOR) return null;
  return prisma.offer.findFirst({ where: { id, ...(isAdmin ? {} : { vendorId }) }, select: { id: true, title: true } });
}

export async function setOfferActive(actor, vendorId, id, isActive) {
  const offer = await ownOffer(actor, vendorId, id);
  if (!offer) return { error: "Offer not found." };
  await prisma.offer.update({ where: { id }, data: { isActive: Boolean(isActive) } });
  if (ADMIN_ROLES.includes(actor.role)) await logActivity(actor.id, isActive ? "OFFER_ENABLED" : "OFFER_DISABLED", "Offer", id, { title: offer.title });
  return { ok: true };
}

export async function deleteOffer(actor, vendorId, id) {
  const offer = await ownOffer(actor, vendorId, id);
  if (!offer) return { error: "Offer not found." };
  await prisma.offer.delete({ where: { id } });
  if (ADMIN_ROLES.includes(actor.role)) await logActivity(actor.id, "OFFER_DELETED", "Offer", id, { title: offer.title });
  return { ok: true };
}

// Offers that are running now and include these products (for price calculation on customer pages).
export async function getActiveOffersForProducts(productIds) {
  const now = new Date();
  const offers = await prisma.offer.findMany({
    where: {
      isActive: true,
      products: { some: { id: { in: productIds } } },
      AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
    },
    select: { id: true, discountType: true, discountValue: true, startsAt: true, endsAt: true, isActive: true, products: { where: { id: { in: productIds } }, select: { id: true } } },
  });
  const byProduct = new Map();
  for (const o of offers) {
    for (const p of o.products) {
      const list = byProduct.get(p.id) ?? [];
      list.push({ id: o.id, discountType: o.discountType, discountValue: Number(o.discountValue), startsAt: o.startsAt, endsAt: o.endsAt, isActive: o.isActive });
      byProduct.set(p.id, list);
    }
  }
  return byProduct;
}
