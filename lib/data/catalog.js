import "server-only";
import { prisma } from "../prisma.js";
import { validateUploadedImage } from "../cloudinary.js";
import { randomSuffix, slugify } from "../slug.js";
import { logActivity } from "./activity.js";

async function uniqueSlug(model, name, fallback) {
  const base = slugify(name) || fallback;
  for (let i = 0; i < 20; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`;
    if (!(await prisma[model].findUnique({ where: { slug }, select: { id: true } }))) return slug;
  }
  return `${base}-${randomSuffix()}`;
}

async function nameTaken(model, name, exceptId) {
  const clash = await prisma[model].findFirst({
    where: { name: { equals: name, mode: "insensitive" }, ...(exceptId ? { id: { not: exceptId } } : {}) },
    select: { id: true },
  });
  return Boolean(clash);
}

// ---------------------------- Categories ----------------------------
export async function listCategories() {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { deletedAt: null } } } } },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    imageUrl: c.imageUrl,
    commissionRate: c.commissionRate === null ? null : Number(c.commissionRate),
    isActive: c.isActive,
    sortOrder: c.sortOrder,
    productCount: c._count.products,
  }));
}

export async function saveCategory(actor, data) {
  if (await nameTaken("category", data.name, data.id)) {
    return { fieldErrors: { name: "A category with this name already exists" } };
  }
  const current = data.id ? await prisma.category.findUnique({ where: { id: data.id } }) : null;
  if (data.id && !current) return { error: "Category not found." };

  if (data.imageUrl && data.imageUrl !== current?.imageUrl) {
    if (!validateUploadedImage("category-image", { url: data.imageUrl, publicId: data.imagePublicId })) {
      return { fieldErrors: { imageUrl: "The picture upload could not be verified. Please upload it again." } };
    }
  }
  const fields = {
    name: data.name,
    imageUrl: data.imageUrl,
    commissionRate: data.commissionRate,
    sortOrder: data.sortOrder,
  };
  if (current) {
    await prisma.category.update({ where: { id: current.id }, data: fields });
    await logActivity(actor.id, "CATEGORY_UPDATED", "Category", current.id, { name: data.name, commissionRate: data.commissionRate });
    return { ok: true, id: current.id };
  }
  const created = await prisma.category.create({
    data: { ...fields, slug: await uniqueSlug("category", data.name, "category") },
    select: { id: true },
  });
  await logActivity(actor.id, "CATEGORY_ADDED", "Category", created.id, { name: data.name });
  return { ok: true, id: created.id };
}

export async function setCategoryActive(actor, id, isActive) {
  const res = await prisma.category.updateMany({ where: { id }, data: { isActive: Boolean(isActive) } });
  if (res.count === 0) return { error: "Category not found." };
  await logActivity(actor.id, isActive ? "CATEGORY_ENABLED" : "CATEGORY_DISABLED", "Category", id);
  return { ok: true };
}

export async function deleteCategory(actor, id) {
  const cat = await prisma.category.findUnique({ where: { id }, select: { name: true } });
  if (!cat) return { error: "Category not found." };
  const used = await prisma.product.count({ where: { categoryId: id } });
  if (used > 0) return { error: `"${cat.name}" has ${used} product(s). Turn it off instead of deleting.` };
  await prisma.category.delete({ where: { id } });
  await logActivity(actor.id, "CATEGORY_DELETED", "Category", id, { name: cat.name });
  return { ok: true };
}

// ---------------------------- Brands ----------------------------
export async function listBrands() {
  const rows = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: { where: { deletedAt: null } } } } },
  });
  return rows.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    logoUrl: b.logoUrl,
    isActive: b.isActive,
    productCount: b._count.products,
  }));
}

export async function saveBrand(actor, data) {
  if (await nameTaken("brand", data.name, data.id)) {
    return { fieldErrors: { name: "A brand with this name already exists" } };
  }
  const current = data.id ? await prisma.brand.findUnique({ where: { id: data.id } }) : null;
  if (data.id && !current) return { error: "Brand not found." };

  if (data.logoUrl && data.logoUrl !== current?.logoUrl) {
    if (!validateUploadedImage("brand-logo", { url: data.logoUrl, publicId: data.logoPublicId })) {
      return { fieldErrors: { logoUrl: "The logo upload could not be verified. Please upload it again." } };
    }
  }
  if (current) {
    await prisma.brand.update({ where: { id: current.id }, data: { name: data.name, logoUrl: data.logoUrl } });
    await logActivity(actor.id, "BRAND_UPDATED", "Brand", current.id, { name: data.name });
    return { ok: true, id: current.id };
  }
  const created = await prisma.brand.create({
    data: { name: data.name, logoUrl: data.logoUrl, slug: await uniqueSlug("brand", data.name, "brand") },
    select: { id: true },
  });
  await logActivity(actor.id, "BRAND_ADDED", "Brand", created.id, { name: data.name });
  return { ok: true, id: created.id };
}

export async function setBrandActive(actor, id, isActive) {
  const res = await prisma.brand.updateMany({ where: { id }, data: { isActive: Boolean(isActive) } });
  if (res.count === 0) return { error: "Brand not found." };
  await logActivity(actor.id, isActive ? "BRAND_ENABLED" : "BRAND_DISABLED", "Brand", id);
  return { ok: true };
}

export async function deleteBrand(actor, id) {
  const brand = await prisma.brand.findUnique({ where: { id }, select: { name: true } });
  if (!brand) return { error: "Brand not found." };
  const used = await prisma.product.count({ where: { brandId: id } });
  if (used > 0) return { error: `"${brand.name}" is used by ${used} product(s). Turn it off instead of deleting.` };
  await prisma.brand.delete({ where: { id } });
  await logActivity(actor.id, "BRAND_DELETED", "Brand", id, { name: brand.name });
  return { ok: true };
}

// ---------------------------- Sizes and colours ----------------------------
// Only two attributes exist: "Size" and "Color". Admin manages their values (S, M, L / Red, Blue...).
export async function ensureAttributes() {
  const existing = await prisma.attribute.findMany({ select: { name: true } });
  const have = new Set(existing.map((a) => a.name));
  for (const name of ["Size", "Color"]) {
    if (!have.has(name)) await prisma.attribute.upsert({ where: { name }, update: {}, create: { name } });
  }
}

export async function listAttributeValues() {
  await ensureAttributes();
  const attrs = await prisma.attribute.findMany({
    include: {
      values: {
        orderBy: { value: "asc" },
        include: { _count: { select: { sizeVariants: true, colorVariants: true } } },
      },
    },
  });
  const shape = (name) =>
    (attrs.find((a) => a.name === name)?.values ?? []).map((v) => ({
      id: v.id,
      value: v.value,
      colorHex: v.colorHex,
      usedCount: v._count.sizeVariants + v._count.colorVariants,
    }));
  return { sizes: shape("Size"), colors: shape("Color") };
}

export async function addAttributeValue(actor, { attribute, value, colorHex }) {
  await ensureAttributes();
  const attr = await prisma.attribute.findUnique({ where: { name: attribute } });
  const clash = await prisma.attributeValue.findFirst({
    where: { attributeId: attr.id, value: { equals: value, mode: "insensitive" } },
    select: { id: true },
  });
  if (clash) return { fieldErrors: { value: `"${value}" already exists` } };
  const created = await prisma.attributeValue.create({
    data: { attributeId: attr.id, value, colorHex: attribute === "Color" && colorHex ? colorHex.toUpperCase() : null },
    select: { id: true },
  });
  await logActivity(actor.id, "ATTRIBUTE_VALUE_ADDED", "AttributeValue", created.id, { attribute, value });
  return { ok: true, id: created.id };
}

export async function updateAttributeValue(actor, id, { value, colorHex }) {
  const current = await prisma.attributeValue.findUnique({ where: { id }, include: { attribute: true } });
  if (!current) return { error: "Not found." };
  const clash = await prisma.attributeValue.findFirst({
    where: { attributeId: current.attributeId, id: { not: id }, value: { equals: value, mode: "insensitive" } },
    select: { id: true },
  });
  if (clash) return { error: `"${value}" already exists` };
  await prisma.attributeValue.update({
    where: { id },
    data: { value, colorHex: current.attribute.name === "Color" && colorHex ? colorHex.toUpperCase() : null },
  });
  await logActivity(actor.id, "ATTRIBUTE_VALUE_UPDATED", "AttributeValue", id, { from: current.value, to: value });
  return { ok: true };
}

export async function deleteAttributeValue(actor, id) {
  const v = await prisma.attributeValue.findUnique({
    where: { id },
    include: { _count: { select: { sizeVariants: true, colorVariants: true } } },
  });
  if (!v) return { error: "Not found." };
  const used = v._count.sizeVariants + v._count.colorVariants;
  if (used > 0) return { error: `"${v.value}" is used by ${used} product variation(s) and cannot be deleted.` };
  await prisma.attributeValue.delete({ where: { id } });
  await logActivity(actor.id, "ATTRIBUTE_VALUE_DELETED", "AttributeValue", id, { value: v.value });
  return { ok: true };
}

// What the product form needs
export async function getCatalogOptions() {
  const [categories, brands, attrs] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    listAttributeValues(),
  ]);
  return {
    categories,
    brands,
    sizes: attrs.sizes.map(({ id, value }) => ({ id, value })),
    colors: attrs.colors.map(({ id, value, colorHex }) => ({ id, value, colorHex })),
  };
}
