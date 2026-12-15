import { z } from "zod";
import {
  money,
  optionalDate,
  optionalPercent,
  text,
  wholeNumber,
} from "./common.js";

const idOrNull = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : null));

const maybeUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => (v ? v : null));

export const categorySchema = z.object({
  id: idOrNull,
  name: text("Name", 2, 60),
  imageUrl: maybeUrl,
  imagePublicId: maybeUrl,
  commissionRate: optionalPercent("Commission"),
  sortOrder: wholeNumber("Order", 0, 9999),
});

export const brandSchema = z.object({
  id: idOrNull,
  name: text("Name", 2, 60),
  logoUrl: maybeUrl,
  logoPublicId: maybeUrl,
});

export const attributeValueSchema = z.object({
  attribute: z.enum(["Size", "Color"], { message: "Invalid attribute" }),
  value: text("Value", 1, 30),
  colorHex: z
    .string()
    .trim()
    .refine((v) => v === "" || /^#[0-9a-fA-F]{6}$/.test(v), "Use a colour like #FF5500")
    .transform((v) => (v === "" ? null : v.toUpperCase())),
});

export const bannerSchema = z.object({
  id: idOrNull,
  title: z
    .string()
    .trim()
    .max(80, "Title must be at most 80 characters")
    .transform((v) => (v === "" ? null : v)),
  imageUrl: z.string().trim().min(1, "Upload a banner picture"),
  imagePublicId: z.string().trim().min(1, "Upload a banner picture"),
  linkUrl: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === "" || /^(\/[^\s/][^\s]*|\/|https:\/\/[^\s]+)$/.test(v), "Use a page like /category or a link starting with https://")
    .transform((v) => (v === "" ? null : v)),
  sortOrder: wholeNumber("Order", 0, 9999),
});

export const offerSchema = z
  .object({
    id: idOrNull,
    title: text("Offer name", 2, 80),
    imageUrl: maybeUrl,
    imagePublicId: maybeUrl,
    discountType: z.enum(["PERCENT", "FIXED"], { message: "Select the discount type" }),
    discountValue: money("Discount", { positive: true }),
    startsAt: optionalDate("Start date"),
    endsAt: optionalDate("End date", { end: true }),
    productIds: z.array(z.string().min(1)).min(1, "Select at least one product").max(300, "At most 300 products"),
  })
  .superRefine((v, ctx) => {
    if (v.discountType === "PERCENT" && (v.discountValue <= 0 || v.discountValue > 90)) {
      ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Percentage must be between 1 and 90" });
    }
    if (v.startsAt && v.endsAt && v.endsAt <= v.startsAt) {
      ctx.addIssue({ code: "custom", path: ["endsAt"], message: "End date must be after the start date" });
    }
  });

// ---------------- Product ----------------
const imageItem = z.object({
  url: z.string().trim().max(500).regex(/^https:\/\/[^\s]+$/, "Pictures must be https links"),
  publicId: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((v) => (v ? v : null)),
});

const variantItem = z.object({
  sizeValueId: z.string().nullable().optional().transform((v) => (v ? v : null)),
  colorValueId: z.string().nullable().optional().transform((v) => (v ? v : null)),
  stock: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
});

export const productSchema = z
  .object({
    name: text("Product name", 3, 120),
    description: text("Description", 10, 5000),
    categoryId: z.string().trim().min(1, "Select a category"),
    brandId: z.string().trim().transform((v) => (v ? v : null)),
    unit: z.enum(["PCS", "KG"], { message: "Select kg or pcs" }),
    price: money("Price", { positive: true }),
    discountType: z.enum(["", "PERCENT", "FIXED"]).transform((v) => (v === "" ? null : v)),
    discountValue: z.string().trim(),
    discountStartsAt: optionalDate("Start date"),
    discountEndsAt: optionalDate("End date", { end: true }),
    images: z.array(imageItem).min(1, "Add at least one picture").max(6, "At most 6 pictures"),
    variants: z.array(variantItem).min(1, "Add the stock").max(100, "At most 100 size/colour combinations"),
  })
  .superRefine((v, ctx) => {
    // discount
    if (v.discountType) {
      if (!/^\d+(\.\d{1,2})?$/.test(v.discountValue)) {
        ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Enter the discount like 10 or 50.50" });
      } else {
        const d = Number(v.discountValue);
        if (v.discountType === "PERCENT" && !(d >= 1 && d <= 90)) {
          ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Percentage must be between 1 and 90" });
        }
        if (v.discountType === "FIXED" && !(d > 0 && d < v.price)) {
          ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Discount must be more than 0 and less than the price" });
        }
      }
      if (v.discountStartsAt && v.discountEndsAt && v.discountEndsAt <= v.discountStartsAt) {
        ctx.addIssue({ code: "custom", path: ["discountEndsAt"], message: "End date must be after the start date" });
      }
    }
    // stock: pcs = whole number, kg = up to 3 decimals
    const stockOk = v.unit === "KG" ? /^\d+(\.\d{1,3})?$/ : /^\d+$/;
    v.variants.forEach((variant, i) => {
      if (!stockOk.test(variant.stock) || Number(variant.stock) > 1_000_000) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i, "stock"],
          message: v.unit === "KG" ? "Stock must be a number like 12 or 12.5" : "Stock must be a whole number",
        });
      }
    });
    // every row must have the same shape (all with size, or none; all with colour, or none)
    const withSize = v.variants.filter((x) => x.sizeValueId).length;
    const withColor = v.variants.filter((x) => x.colorValueId).length;
    if ((withSize !== 0 && withSize !== v.variants.length) || (withColor !== 0 && withColor !== v.variants.length)) {
      ctx.addIssue({ code: "custom", path: ["variants"], message: "Every row needs the same size/colour choices" });
    }
    const keys = v.variants.map((x) => `${x.sizeValueId ?? ""}|${x.colorValueId ?? ""}`);
    if (new Set(keys).size !== keys.length) {
      ctx.addIssue({ code: "custom", path: ["variants"], message: "The same size/colour is listed twice" });
    }
  })
  .transform((v) => ({
    ...v,
    discount: v.discountType ? { type: v.discountType, value: Number(v.discountValue) } : null,
    variants: v.variants.map((x) => ({ ...x, stock: Number(x.stock) })),
  }));
