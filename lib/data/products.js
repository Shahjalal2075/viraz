import "server-only";
import { prisma } from "../prisma.js";
import { ADMIN_ROLES, ROLES } from "../auth/constants.js";
import { destroyImage, validateUploadedImage } from "../cloudinary.js";
import { toDateInput } from "../date.js";
import { computePrice } from "../pricing.js";
import { randomSuffix, slugify } from "../slug.js";
import { logActivity } from "./activity.js";
import { createNotifications } from "./notifications.js";
import { getSetting } from "./settings.js";

export const PRODUCT_PAGE_SIZE = 20;

// What customers may see: live product + live shop (used by the customer pages in a later module).
export const liveProductWhere = {
  status: "APPROVED",
  deletedAt: null,
  vendor: { status: "APPROVED" },
};

// ---------------------------------------------------------------------
// Checks shared by the form and the CSV import
// ---------------------------------------------------------------------
async function checkRefs(db, data, current) {
  const errors = {};

  const category = await db.category.findUnique({ where: { id: data.categoryId }, select: { isActive: true } });
  if (!category || (!category.isActive && data.categoryId !== current?.categoryId)) {
    errors.categoryId = "Select a valid category";
  }
  if (data.brandId) {
    const brand = await db.brand.findUnique({ where: { id: data.brandId }, select: { isActive: true } });
    if (!brand || (!brand.isActive && data.brandId !== current?.brandId)) errors.brandId = "Select a valid brand";
  }

  const ids = [...new Set(data.variants.flatMap((v) => [v.sizeValueId, v.colorValueId]).filter(Boolean))];
  if (ids.length) {
    const values = await db.attributeValue.findMany({
      where: { id: { in: ids } },
      select: { id: true, attribute: { select: { name: true } } },
    });
    const byId = new Map(values.map((v) => [v.id, v.attribute.name]));
    const bad = data.variants.some(
      (v) => (v.sizeValueId && byId.get(v.sizeValueId) !== "Size") || (v.colorValueId && byId.get(v.colorValueId) !== "Color"),
    );
    if (bad) errors.variants = "A selected size or colour does not exist";
  }

  const badImage = data.images.some(
    (img) => img.publicId && !validateUploadedImage("product-image", { url: img.url, publicId: img.publicId }),
  );
  if (badImage) errors.images = "A picture upload could not be verified. Please upload it again.";
  return errors;
}

function productFields(data) {
  return {
    categoryId: data.categoryId,
    brandId: data.brandId,
    name: data.name,
    description: data.description,
    unit: data.unit,
    price: data.price,
    discountType: data.discount?.type ?? null,
    discountValue: data.discount?.value ?? null,
    discountStartsAt: data.discount ? data.discountStartsAt : null,
    discountEndsAt: data.discount ? data.discountEndsAt : null,
  };
}

// New products go live straight away (shop is already approved). Admin can restrict later.
export async function createProductTx(tx, vendorId, data) {
  return tx.product.create({
    data: {
      ...productFields(data),
      vendorId,
      slug: `${slugify(data.name) || "product"}-${randomSuffix()}`,
      status: "APPROVED",
      approvedAt: new Date(),
      images: { create: data.images.map((img, position) => ({ url: img.url, publicId: img.publicId, position })) },
      variants: {
        create: data.variants.map((v) => ({ sizeValueId: v.sizeValueId, colorValueId: v.colorValueId, stock: v.stock })),
      },
    },
    select: { id: true },
  });
}

const variantKey = (v) => `${v.sizeValueId ?? ""}|${v.colorValueId ?? ""}`;

// ---------------------------------------------------------------------
// Create / edit (vendor: own products. admin: any product, never creates)
// ---------------------------------------------------------------------
export async function saveProduct(actor, { productId, vendorId, data }) {
  const isAdmin = ADMIN_ROLES.includes(actor.role);
  if (!isAdmin && actor.role !== ROLES.VENDOR) return { error: "Not allowed." };

  let current = null;
  if (productId) {
    current = await prisma.product.findFirst({
      where: { id: productId, deletedAt: null },
      include: { images: true, variants: { include: { _count: { select: { orderItems: true } } } } },
    });
    if (!current) return { error: "Product not found." };
    if (!isAdmin && current.vendorId !== vendorId) return { error: "Product not found." };
  } else if (isAdmin) {
    return { error: "Admins cannot add products." };
  }

  const ownerId = current ? current.vendorId : vendorId;
  const vendor = await prisma.vendor.findUnique({ where: { id: ownerId }, select: { id: true, status: true, userId: true } });
  if (!vendor) return { error: "Shop not found." };
  if (!isAdmin && vendor.status !== "APPROVED") return { error: "Your shop is not approved." };

  const fieldErrors = await checkRefs(prisma, data, current);
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  let removedImages = [];
  let keptAtZero = 0;
  let id;

  if (!current) {
    const created = await prisma.$transaction((tx) => createProductTx(tx, ownerId, data));
    id = created.id;
  } else {
    id = current.id;
    await prisma.$transaction(async (tx) => {
      await tx.product.update({ where: { id }, data: productFields(data) });

      // pictures: replace the list, remember which Cloudinary ones are gone
      const keep = new Set(data.images.map((i) => i.url));
      removedImages = current.images.filter((i) => i.publicId && !keep.has(i.url)).map((i) => i.publicId);
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productImage.createMany({
        data: data.images.map((img, position) => ({ productId: id, url: img.url, publicId: img.publicId, position })),
      });

      // variations: update stock, add new, remove (or zero out if already ordered)
      const existing = new Map(current.variants.map((v) => [variantKey(v), v]));
      const wanted = new Set(data.variants.map(variantKey));
      for (const v of data.variants) {
        const found = existing.get(variantKey(v));
        if (found) await tx.productVariant.update({ where: { id: found.id }, data: { stock: v.stock } });
        else await tx.productVariant.create({ data: { productId: id, sizeValueId: v.sizeValueId, colorValueId: v.colorValueId, stock: v.stock } });
      }
      for (const [key, v] of existing) {
        if (wanted.has(key)) continue;
        if (v._count.orderItems > 0) {
          await tx.productVariant.update({ where: { id: v.id }, data: { stock: 0 } });
          keptAtZero++;
        } else {
          await tx.productVariant.delete({ where: { id: v.id } });
        }
      }
    });
    for (const publicId of removedImages) await destroyImage(publicId);
    if (isAdmin) {
      await logActivity(actor.id, "PRODUCT_EDITED", "Product", id, { name: data.name, price: data.price });
      await createNotifications([vendor.userId], {
        type: "PRODUCT_EDITED",
        title: "Admin edited your product",
        message: `${data.name} was changed by the admin.`,
        link: `/vendor/products/${id}/edit`,
      });
    }
  }
  return { ok: true, productId: id, keptAtZero };
}

// ---------------------------------------------------------------------
// Restrict (admin), feature (admin), delete (owner or admin)
// ---------------------------------------------------------------------
// "Restricted" is stored as status REJECTED + reason. Restricted products are hidden from customers.
export async function setProductRestricted(actor, productId, restricted, reason) {
  if (!ADMIN_ROLES.includes(actor.role)) return { error: "Not allowed." };
  const clean = String(reason ?? "").trim();
  if (restricted && (clean.length < 3 || clean.length > 300)) return { error: "Write the reason (3-300 characters)." };

  const product = await prisma.product.findFirst({
    where: { id: productId, deletedAt: null },
    select: { id: true, name: true, vendor: { select: { userId: true } } },
  });
  if (!product) return { error: "Product not found." };

  await prisma.product.update({
    where: { id: productId },
    data: restricted
      ? { status: "REJECTED", rejectReason: clean, isFeatured: false }
      : { status: "APPROVED", rejectReason: null, approvedAt: new Date() },
  });
  await createNotifications([product.vendor.userId], {
    type: "PRODUCT_STATUS",
    title: restricted ? "A product was restricted" : "A product is live again",
    message: restricted ? `${product.name}: ${clean}` : `${product.name} is visible to customers again.`,
    link: `/vendor/products/${productId}/edit`,
  });
  await logActivity(actor.id, restricted ? "PRODUCT_RESTRICTED" : "PRODUCT_UNRESTRICTED", "Product", productId, {
    name: product.name,
    reason: restricted ? clean : undefined,
  });
  return { ok: true };
}

export async function setProductFeatured(actor, productId, featured) {
  if (!ADMIN_ROLES.includes(actor.role)) return { error: "Not allowed." };
  const res = await prisma.product.updateMany({
    where: { id: productId, deletedAt: null, ...(featured ? { status: "APPROVED" } : {}) },
    data: { isFeatured: Boolean(featured) },
  });
  if (res.count === 0) return { error: featured ? "Only live products can be featured." : "Product not found." };
  await logActivity(actor.id, featured ? "PRODUCT_FEATURED" : "PRODUCT_UNFEATURED", "Product", productId);
  return { ok: true };
}

// Soft delete: old orders keep pointing at the product.
export async function deleteProduct(actor, productId, vendorId) {
  const isAdmin = ADMIN_ROLES.includes(actor.role);
  if (!isAdmin && actor.role !== ROLES.VENDOR) return { error: "Not allowed." };

  const product = await prisma.product.findFirst({
    where: { id: productId, deletedAt: null, ...(isAdmin ? {} : { vendorId }) },
    select: { id: true, name: true, vendor: { select: { userId: true } } },
  });
  if (!product) return { error: "Product not found." };

  await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { deletedAt: new Date(), isFeatured: false, offers: { set: [] } } }),
    prisma.cartItem.deleteMany({ where: { productId } }),
    prisma.wishlistItem.deleteMany({ where: { productId } }),
  ]);
  if (isAdmin) {
    await logActivity(actor.id, "PRODUCT_REMOVED", "Product", productId, { name: product.name });
    await createNotifications([product.vendor.userId], {
      type: "PRODUCT_REMOVED",
      title: "A product was removed",
      message: `${product.name} was removed by the admin.`,
      link: "/vendor/products",
    });
  }
  return { ok: true };
}

// ---------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------
function rowFrom(p, threshold) {
  const offers = p.offers ?? [];
  const price = computePrice(
    { price: p.price, discountType: p.discountType, discountValue: p.discountValue, discountStartsAt: p.discountStartsAt, discountEndsAt: p.discountEndsAt },
    offers.map((o) => ({ ...o, discountValue: Number(o.discountValue) })),
  );
  const stocks = p.variants.map((v) => Number(v.stock));
  const total = stocks.reduce((a, b) => a + b, 0);
  return {
    id: p.id,
    name: p.name,
    unit: p.unit,
    status: p.status,
    rejectReason: p.rejectReason,
    isFeatured: p.isFeatured,
    imageUrl: p.images[0]?.url ?? null,
    price: price.original,
    finalPrice: price.final,
    discountSource: price.source,
    totalStock: total,
    variantCount: p.variants.length,
    outOfStock: total <= 0,
    lowStock: total > 0 && stocks.some((s) => s <= threshold),
    createdAt: p.createdAt,
    category: p.category?.name ?? null,
    shopName: p.vendor?.shopName ?? null,
    vendorId: p.vendorId,
  };
}

const ROW_INCLUDE = {
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
  variants: { select: { stock: true } },
  category: { select: { name: true } },
  vendor: { select: { shopName: true } },
  offers: { where: { isActive: true }, select: { id: true, discountType: true, discountValue: true, startsAt: true, endsAt: true, isActive: true } },
};

// filters.status: "LIVE" | "RESTRICTED" | undefined
export async function listProducts({ vendorId, q, status, categoryId, page = 1 } = {}) {
  const where = {
    deletedAt: null,
    ...(vendorId ? { vendorId } : {}),
    ...(status === "LIVE" ? { status: "APPROVED" } : status === "RESTRICTED" ? { status: "REJECTED" } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
  };
  const threshold = Number(await getSetting("lowStockThreshold"));
  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (Math.max(1, page) - 1) * PRODUCT_PAGE_SIZE,
      take: PRODUCT_PAGE_SIZE,
      include: ROW_INCLUDE,
    }),
    prisma.product.count({ where }),
  ]);
  return { total, pages: Math.max(1, Math.ceil(total / PRODUCT_PAGE_SIZE)), rows: rows.map((p) => rowFrom(p, threshold)) };
}

export async function getProductForEdit(id, vendorId) {
  const p = await prisma.product.findFirst({
    where: { id, deletedAt: null, ...(vendorId ? { vendorId } : {}) },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: { orderBy: { id: "asc" } },
      vendor: { select: { shopName: true } },
    },
  });
  if (!p) return null;
  return {
    id: p.id,
    vendorId: p.vendorId,
    shopName: p.vendor.shopName,
    name: p.name,
    description: p.description,
    categoryId: p.categoryId,
    brandId: p.brandId ?? "",
    unit: p.unit,
    price: Number(p.price),
    discountType: p.discountType ?? "",
    discountValue: p.discountValue === null ? "" : String(Number(p.discountValue)),
    discountStartsAt: toDateInput(p.discountStartsAt),
    discountEndsAt: toDateInput(p.discountEndsAt),
    status: p.status,
    rejectReason: p.rejectReason,
    images: p.images.map((i) => ({ url: i.url, publicId: i.publicId })),
    variants: p.variants.map((v) => ({ sizeValueId: v.sizeValueId ?? "", colorValueId: v.colorValueId ?? "", stock: String(Number(v.stock)) })),
  };
}

// For the "pick products" box in the offer form.
export async function searchProductsForPicker({ vendorId, q, limit = 20 }) {
  const rows = await prisma.product.findMany({
    where: {
      deletedAt: null,
      ...(vendorId ? { vendorId } : {}),
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { name: "asc" },
    take: limit,
    select: { id: true, name: true, unit: true, price: true, vendor: { select: { shopName: true } } },
  });
  return rows.map((r) => ({ id: r.id, name: r.name, unit: r.unit, price: Number(r.price), shopName: r.vendor.shopName }));
}

export async function getProductCounts(vendorId) {
  const where = { deletedAt: null, ...(vendorId ? { vendorId } : {}) };
  const [live, restricted] = await Promise.all([
    prisma.product.count({ where: { ...where, status: "APPROVED" } }),
    prisma.product.count({ where: { ...where, status: "REJECTED" } }),
  ]);
  return { live, restricted, total: live + restricted };
}
