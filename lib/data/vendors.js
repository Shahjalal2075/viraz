import "server-only";
import { prisma } from "../prisma.js";
import { ADMIN_ROLES, ROLES } from "../auth/constants.js";
import { hashPassword } from "../auth/password.js";
import { findTakenFields } from "../auth/service.js";
import { destroyImage, validateUploadedImage } from "../cloudinary.js";
import { randomSuffix, slugify } from "../slug.js";
import { logActivity } from "./activity.js";
import { createNotifications } from "./notifications.js";

// ---------------------------------------------------------------------
// Step 1: a vendor opens an account (same login rules as everybody)
// ---------------------------------------------------------------------
export async function registerVendorAccount(data) {
  const errors = await findTakenFields(data);
  if (Object.keys(errors).length) return { fieldErrors: errors };
  try {
    const user = await prisma.user.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email,
        username: data.username,
        passwordHash: await hashPassword(data.password),
        role: ROLES.VENDOR,
      },
      select: { id: true, role: true, name: true },
    });
    return { user };
  } catch (e) {
    if (e?.code === "P2002") return { error: "This number, email or username is already registered." };
    throw e;
  }
}

export function getVendorByUserId(userId) {
  return prisma.vendor.findUnique({ where: { userId } });
}

// ---------------------------------------------------------------------
// Step 2: the shop application (and re-sending it after a rejection)
// ---------------------------------------------------------------------
async function uniqueSlug(shopName) {
  const base = slugify(shopName) || "shop";
  for (let i = 0; i < 20; i++) {
    const slug = i === 0 ? base : `${base}-${i + 1}`;
    if (!(await prisma.vendor.findUnique({ where: { slug }, select: { id: true } }))) return slug;
  }
  return `${base}-${randomSuffix()}`;
}

function imageErrors(data, { checkBanner = true } = {}) {
  const errors = {};
  if (!validateUploadedImage("vendor-logo", { url: data.logoUrl, publicId: data.logoPublicId })) {
    errors.logoUrl = "The logo upload could not be verified. Please upload it again.";
  }
  if (checkBanner && data.bannerUrl && !validateUploadedImage("vendor-banner", { url: data.bannerUrl, publicId: data.bannerPublicId })) {
    errors.bannerUrl = "The banner upload could not be verified. Please upload it again.";
  }
  return errors;
}

export async function submitVendorApplication(user, data) {
  if (user.role !== ROLES.VENDOR) return { error: "Only vendor accounts can apply." };

  const existing = await prisma.vendor.findUnique({ where: { userId: user.id } });
  if (existing && existing.status !== "REJECTED") {
    return { error: "Your application has already been sent." };
  }

  const errors = imageErrors(data);
  if (!validateUploadedImage("vendor-document", { url: data.documentUrl, publicId: data.documentPublicId })) {
    errors.documentUrl = "The document upload could not be verified. Please upload it again.";
  }
  const area = await prisma.area.findFirst({
    where: {
      id: data.areaId,
      isActive: true,
      thana: { isActive: true, district: { isActive: true, division: { isActive: true } } },
    },
    select: { id: true, thana: { select: { districtId: true } } },
  });
  if (!area) errors.areaId = "Select a valid division, district, thana and area";
  if (Object.keys(errors).length) return { fieldErrors: errors };

  const fields = {
    shopName: data.shopName,
    shopPhone: data.shopPhone,
    description: data.description,
    areaId: area.id,
    districtId: area.thana.districtId,
    addressLine: data.addressLine,
    logoUrl: data.logoUrl,
    logoPublicId: data.logoPublicId,
    bannerUrl: data.bannerUrl,
    bannerPublicId: data.bannerUrl ? data.bannerPublicId : null,
    bankName: data.bankName,
    bankAccountName: data.bankAccountName,
    bankAccountNumber: data.bankAccountNumber,
    mobileBankingType: data.mobileBankingType,
    mobileBankingNumber: data.mobileBankingNumber,
    documentType: data.documentType,
    documentNumber: data.documentNumber,
    documentUrl: data.documentUrl,
    documentPublicId: data.documentPublicId,
  };

  let vendor;
  if (existing) {
    vendor = await prisma.vendor.update({
      where: { id: existing.id },
      data: { ...fields, status: "PENDING", rejectReason: null },
      select: { id: true },
    });
    // pictures that were replaced
    for (const [oldId, newId, type] of [
      [existing.logoPublicId, fields.logoPublicId, "upload"],
      [existing.bannerPublicId, fields.bannerPublicId, "upload"],
      [existing.documentPublicId, fields.documentPublicId, "authenticated"],
    ]) {
      if (oldId && oldId !== newId) await destroyImage(oldId, type);
    }
  } else {
    vendor = await prisma.vendor.create({
      data: { ...fields, userId: user.id, slug: await uniqueSlug(data.shopName) },
      select: { id: true },
    });
  }

  const admins = await prisma.user.findMany({
    where: { role: { in: ADMIN_ROLES }, status: "ACTIVE" },
    select: { id: true },
  });
  await createNotifications(
    admins.map((a) => a.id),
    {
      type: "VENDOR_APPLICATION",
      title: existing ? "Vendor application sent again" : "New vendor application",
      message: `${data.shopName} wants to sell on Viraz.`,
      link: `/admin/vendors/${vendor.id}`,
    },
  );
  return { ok: true, vendorId: vendor.id };
}

// ---------------------------------------------------------------------
// Approved vendor edits the shop page / payout info
// ---------------------------------------------------------------------
export async function updateShopSettings(vendorId, data) {
  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) return { error: "Shop not found." };

  const errors = {};
  if (data.logoUrl !== vendor.logoUrl && !validateUploadedImage("vendor-logo", { url: data.logoUrl, publicId: data.logoPublicId })) {
    errors.logoUrl = "The logo upload could not be verified. Please upload it again.";
  }
  if (data.bannerUrl && data.bannerUrl !== vendor.bannerUrl && !validateUploadedImage("vendor-banner", { url: data.bannerUrl, publicId: data.bannerPublicId })) {
    errors.bannerUrl = "The banner upload could not be verified. Please upload it again.";
  }
  if (Object.keys(errors).length) return { fieldErrors: errors };

  const bannerPublicId = data.bannerUrl ? (data.bannerUrl === vendor.bannerUrl ? vendor.bannerPublicId : data.bannerPublicId) : null;
  const logoPublicId = data.logoUrl === vendor.logoUrl ? vendor.logoPublicId : data.logoPublicId;

  await prisma.vendor.update({
    where: { id: vendorId },
    data: {
      shopPhone: data.shopPhone,
      description: data.description,
      policy: data.policy,
      logoUrl: data.logoUrl,
      logoPublicId,
      bannerUrl: data.bannerUrl,
      bannerPublicId,
      bankName: data.bankName,
      bankAccountName: data.bankAccountName,
      bankAccountNumber: data.bankAccountNumber,
      mobileBankingType: data.mobileBankingType,
      mobileBankingNumber: data.mobileBankingNumber,
    },
  });
  if (vendor.logoPublicId && vendor.logoPublicId !== logoPublicId) await destroyImage(vendor.logoPublicId);
  if (vendor.bannerPublicId && vendor.bannerPublicId !== bannerPublicId) await destroyImage(vendor.bannerPublicId);
  return { ok: true };
}

// ---------------------------------------------------------------------
// Admin: list, open, approve / reject / suspend, commission
// ---------------------------------------------------------------------
export const VENDOR_PAGE_SIZE = 20;

export async function listVendors({ status, q, page = 1 } = {}) {
  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { shopName: { contains: q, mode: "insensitive" } },
            { user: { name: { contains: q, mode: "insensitive" } } },
            { user: { phone: { contains: q } } },
          ],
        }
      : {}),
  };
  const [rows, total, counts] = await Promise.all([
    prisma.vendor.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (Math.max(1, page) - 1) * VENDOR_PAGE_SIZE,
      take: VENDOR_PAGE_SIZE,
      select: {
        id: true,
        shopName: true,
        status: true,
        createdAt: true,
        commissionRate: true,
        user: { select: { name: true, phone: true } },
        area: { select: { thana: { select: { district: { select: { name: true } } } } } },
        _count: { select: { products: { where: { deletedAt: null } } } },
      },
    }),
    prisma.vendor.count({ where }),
    prisma.vendor.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  return {
    total,
    pages: Math.max(1, Math.ceil(total / VENDOR_PAGE_SIZE)),
    counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
    rows: rows.map((r) => ({
      id: r.id,
      shopName: r.shopName,
      status: r.status,
      createdAt: r.createdAt,
      commissionRate: r.commissionRate === null ? null : Number(r.commissionRate),
      ownerName: r.user.name,
      ownerPhone: r.user.phone,
      district: r.area.thana.district.name,
      productCount: r._count.products,
    })),
  };
}

export async function getVendorDetail(id) {
  const v = await prisma.vendor.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, phone: true, email: true, username: true } },
      area: { select: { name: true, thana: { select: { name: true, district: { select: { name: true, division: { select: { name: true } } } } } } } },
      _count: { select: { products: { where: { deletedAt: null } } } },
    },
  });
  if (!v) return null;
  return {
    ...v,
    commissionRate: v.commissionRate === null ? null : Number(v.commissionRate),
    location: [v.area.thana.district.division.name, v.area.thana.district.name, v.area.thana.name, v.area.name].join(" › "),
    productCount: v._count.products,
  };
}

const TRANSITIONS = {
  approve: { from: ["PENDING", "REJECTED", "SUSPENDED"], to: "APPROVED" },
  reject: { from: ["PENDING"], to: "REJECTED", needsReason: true },
  suspend: { from: ["APPROVED"], to: "SUSPENDED", needsReason: true },
};

export async function reviewVendor(actor, vendorId, action, reason) {
  if (!ADMIN_ROLES.includes(actor.role)) return { error: "Not allowed." };
  const rule = TRANSITIONS[action];
  if (!rule) return { error: "Invalid action." };

  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    select: { id: true, status: true, userId: true, shopName: true },
  });
  if (!vendor) return { error: "Vendor not found." };
  if (!rule.from.includes(vendor.status)) {
    return { error: `A ${vendor.status.toLowerCase()} shop cannot be ${action === "approve" ? "approved" : action === "reject" ? "rejected" : "suspended"}.` };
  }
  const cleanReason = String(reason ?? "").trim();
  if (rule.needsReason && (cleanReason.length < 3 || cleanReason.length > 300)) {
    return { error: "Write the reason (3-300 characters)." };
  }

  await prisma.vendor.update({
    where: { id: vendorId },
    data:
      action === "approve"
        ? { status: "APPROVED", rejectReason: null, suspendReason: null, approvedAt: new Date() }
        : action === "reject"
          ? { status: "REJECTED", rejectReason: cleanReason }
          : { status: "SUSPENDED", suspendReason: cleanReason },
  });

  const messages = {
    approve: ["Your shop is approved", "Your shop is now live. You can add products."],
    reject: ["Your application was rejected", `Reason: ${cleanReason}. You can fix it and send it again.`],
    suspend: ["Your shop is suspended", `Reason: ${cleanReason}`],
  };
  await createNotifications([vendor.userId], {
    type: "VENDOR_STATUS",
    title: messages[action][0],
    message: messages[action][1],
    link: "/vendor",
  });
  await logActivity(actor.id, `VENDOR_${action.toUpperCase()}`, "Vendor", vendorId, { shop: vendor.shopName, reason: cleanReason || undefined });
  return { ok: true };
}

export async function setVendorCommission(actor, vendorId, rate) {
  if (!ADMIN_ROLES.includes(actor.role)) return { error: "Not allowed." };
  const before = await prisma.vendor.findUnique({ where: { id: vendorId }, select: { commissionRate: true } });
  if (!before) return { error: "Vendor not found." };
  await prisma.vendor.update({ where: { id: vendorId }, data: { commissionRate: rate } });
  await logActivity(actor.id, "VENDOR_COMMISSION_SET", "Vendor", vendorId, {
    from: before.commissionRate === null ? null : Number(before.commissionRate),
    to: rate,
  });
  return { ok: true };
}
