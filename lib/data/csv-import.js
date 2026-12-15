import "server-only";
import Papa from "papaparse";
import { prisma } from "../prisma.js";
import { createProductTx } from "./products.js";

export const CSV_MAX_BYTES = 1024 * 1024; // 1 MB
export const CSV_MAX_ROWS = 1000;

export const CSV_COLUMNS = [
  "product_code",
  "name",
  "description",
  "category",
  "brand",
  "unit",
  "price",
  "discount_type",
  "discount_value",
  "discount_start",
  "discount_end",
  "size",
  "color",
  "stock",
  "image_url",
];

// The blank file vendors download. One row = one size/colour of a product.
export function csvTemplate() {
  const rows = [
    CSV_COLUMNS,
    ["TSHIRT-1", "Cotton T-Shirt", "Soft cotton t-shirt, 180 gsm", "Men's Fashion", "", "PCS", "450", "PERCENT", "10", "2026-12-20", "2027-01-05", "M", "Red", "25", "https://example.com/tshirt-front.jpg|https://example.com/tshirt-back.jpg"],
    ["TSHIRT-1", "", "", "", "", "", "", "", "", "", "", "L", "Red", "15", ""],
    ["RICE-1", "Miniket Rice", "Fresh miniket rice, sold by weight", "Grocery", "", "KG", "78.50", "", "", "", "", "", "", "120.5", "https://example.com/rice.jpg"],
  ];
  return Papa.unparse(rows, { newline: "\r\n" });
}

const clean = (v) => String(v ?? "").trim();
const ci = (v) => clean(v).toLowerCase();

// Reads the CSV and checks EVERY row. Returns { errors: [{ row, message }] } or { products }.
export async function parseProductsCsv(text) {
  if (text.length > CSV_MAX_BYTES) return { errors: [{ row: 0, message: "The file is bigger than 1 MB." }] };

  const parsed = Papa.parse(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => ci(h),
  });
  const missing = CSV_COLUMNS.filter((c) => !parsed.meta.fields?.includes(c));
  if (missing.length) {
    return { errors: [{ row: 0, message: `Missing column(s): ${missing.join(", ")}. Download the template and use its first row.` }] };
  }
  const rows = parsed.data;
  if (rows.length === 0) return { errors: [{ row: 0, message: "The file has no products." }] };
  if (rows.length > CSV_MAX_ROWS) return { errors: [{ row: 0, message: `At most ${CSV_MAX_ROWS} rows at a time.` }] };

  const [categories, brands, attrs] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
    prisma.brand.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
    prisma.attribute.findMany({ include: { values: { select: { id: true, value: true } } } }),
  ]);
  const catBy = new Map(categories.map((c) => [ci(c.name), c.id]));
  const brandBy = new Map(brands.map((b) => [ci(b.name), b.id]));
  const sizeBy = new Map((attrs.find((a) => a.name === "Size")?.values ?? []).map((v) => [ci(v.value), v.id]));
  const colorBy = new Map((attrs.find((a) => a.name === "Color")?.values ?? []).map((v) => [ci(v.value), v.id]));

  const errors = [];
  const err = (row, message) => errors.push({ row, message });
  const groups = new Map(); // product_code -> { first row number, data, rows }

  rows.forEach((r, index) => {
    const rowNo = index + 2; // row 1 is the header
    const code = clean(r.product_code);
    if (!code) return err(rowNo, "product_code is empty.");

    let group = groups.get(code);
    const isFirst = !group;
    if (isFirst) {
      group = { rowNo, code, product: {}, variants: [], images: [], keys: new Set() };
      groups.set(code, group);
    }

    // product-level columns: required on the first row of a product, must match (or be empty) after that
    const productCols = ["name", "description", "category", "brand", "unit", "price", "discount_type", "discount_value", "discount_start", "discount_end"];
    for (const col of productCols) {
      const value = clean(r[col]);
      if (isFirst) group.product[col] = value;
      else if (value && value !== group.product[col]) err(rowNo, `"${col}" differs from the first row of ${code}. Leave it empty on the next rows.`);
    }

    // variation
    const sizeName = clean(r.size);
    const colorName = clean(r.color);
    const sizeValueId = sizeName ? sizeBy.get(ci(sizeName)) ?? null : null;
    const colorValueId = colorName ? colorBy.get(ci(colorName)) ?? null : null;
    if (sizeName && !sizeValueId) err(rowNo, `Size "${sizeName}" does not exist. Ask the admin to add it.`);
    if (colorName && !colorValueId) err(rowNo, `Colour "${colorName}" does not exist. Ask the admin to add it.`);
    const key = `${sizeValueId ?? ""}|${colorValueId ?? ""}`;
    if (group.keys.has(key)) err(rowNo, `${code} lists the same size/colour twice.`);
    group.keys.add(key);
    group.variants.push({ rowNo, sizeValueId, colorValueId, stock: clean(r.stock) });

    for (const url of clean(r.image_url).split("|").map(clean).filter(Boolean)) {
      if (!/^https:\/\/[^\s]+$/.test(url) || url.length > 500) err(rowNo, `Picture link "${url.slice(0, 40)}" must start with https://`);
      else if (!group.images.includes(url)) group.images.push(url);
    }
  });

  const products = [];
  for (const group of groups.values()) {
    const p = group.product;
    const at = group.rowNo;
    const categoryId = catBy.get(ci(p.category));
    if (!categoryId) err(at, `Category "${p.category}" does not exist.`);
    let brandId = null;
    if (p.brand) {
      brandId = brandBy.get(ci(p.brand)) ?? null;
      if (!brandId) err(at, `Brand "${p.brand}" does not exist.`);
    }
    products.push({
      rowNo: at,
      code: group.code,
      raw: {
        name: p.name,
        description: p.description,
        categoryId: categoryId ?? "__missing__", // already reported above, keep the schema quiet
        brandId: brandId ?? "",
        unit: ci(p.unit) === "kg" ? "KG" : ci(p.unit) === "pcs" ? "PCS" : p.unit,
        price: p.price,
        discountType: p.discount_type ? p.discount_type.toUpperCase() : "",
        discountValue: p.discount_value,
        discountStartsAt: p.discount_start,
        discountEndsAt: p.discount_end,
        images: group.images.map((url) => ({ url, publicId: null })),
        variants: group.variants.map((v) => ({ sizeValueId: v.sizeValueId, colorValueId: v.colorValueId, stock: v.stock })),
      },
      variantRows: group.variants.map((v) => v.rowNo),
    });
  }
  return { products, errors };
}

// Imports everything or nothing.
export async function importProductsCsv(vendorId, text, productSchema) {
  const parsed = await parseProductsCsv(text);
  if (parsed.errors?.length && !parsed.products) return { errors: parsed.errors };

  const errors = [...parsed.errors];
  const valid = [];
  for (const item of parsed.products) {
    if (item.raw.images.length === 0) {
      errors.push({ row: item.rowNo, message: `${item.code}: add at least one image_url (a link starting with https://).` });
      continue;
    }
    const result = productSchema.safeParse(item.raw);
    if (!result.success) {
      for (const issue of result.error.issues) {
        // "same size/colour twice" is already reported with the exact row
        if (issue.path.length === 1 && issue.path[0] === "variants" && /listed twice/.test(issue.message)) continue;
        const field = issue.path.join(".");
        const where = issue.path[0] === "variants" && typeof issue.path[1] === "number" ? item.variantRows[issue.path[1]] : item.rowNo;
        errors.push({ row: where, message: `${item.code}: ${field ? field + " - " : ""}${issue.message}` });
      }
    } else {
      valid.push(result.data);
    }
  }
  if (errors.length) return { errors: errors.sort((a, b) => a.row - b.row).slice(0, 100) };

  const vendor = await prisma.vendor.findUnique({ where: { id: vendorId }, select: { status: true } });
  if (vendor?.status !== "APPROVED") return { errors: [{ row: 0, message: "Your shop is not approved." }] };

  await prisma.$transaction(async (tx) => {
    for (const data of valid) await createProductTx(tx, vendorId, data);
  });
  return { ok: true, products: valid.length, variations: valid.reduce((n, p) => n + p.variants.length, 0) };
}
