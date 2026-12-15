const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const has = (v) => v !== null && v !== undefined && v !== "";

// Which commission % applies: vendor's own rate, else the category's rate, else the default.
export function resolveCommissionRate({ vendorRate, categoryRate, defaultRate }) {
  if (has(vendorRate)) return { rate: Number(vendorRate), source: "vendor" };
  if (has(categoryRate)) return { rate: Number(categoryRate), source: "category" };
  return { rate: Number(defaultRate ?? 0), source: "default" };
}

// Commission is taken from the product price the customer paid (after discount). Never from delivery charge.
export function commissionAmount(lineTotal, rate) {
  return round2((Number(lineTotal) * Number(rate)) / 100);
}
