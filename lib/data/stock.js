import "server-only";
import { prisma } from "../prisma.js";
import { getSetting } from "./settings.js";

// Variations whose stock is at or below the alert level (0 = out of stock).
// vendorId = only that shop. No vendorId = whole platform (admin).
export async function getLowStock({ vendorId, limit = 10 } = {}) {
  const threshold = Number(await getSetting("lowStockThreshold"));
  const where = {
    stock: { lte: threshold },
    product: { deletedAt: null, ...(vendorId ? { vendorId } : {}), vendor: { status: "APPROVED" } },
  };
  const [rows, total] = await Promise.all([
    prisma.productVariant.findMany({
      where,
      orderBy: [{ stock: "asc" }, { product: { name: "asc" } }],
      take: limit,
      select: {
        id: true,
        stock: true,
        sizeValue: { select: { value: true } },
        colorValue: { select: { value: true } },
        product: { select: { id: true, name: true, unit: true, vendor: { select: { shopName: true } } } },
      },
    }),
    prisma.productVariant.count({ where }),
  ]);
  return {
    threshold,
    total,
    items: rows.map((r) => ({
      id: r.id,
      productId: r.product.id,
      productName: r.product.name,
      shopName: r.product.vendor.shopName,
      unit: r.product.unit,
      stock: Number(r.stock),
      label: [r.sizeValue?.value, r.colorValue?.value].filter(Boolean).join(" / ") || null,
    })),
  };
}
