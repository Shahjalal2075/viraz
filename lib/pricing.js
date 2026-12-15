// Price after discount. Pure functions (no database), used by every page that shows a price.
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export function discountAmount(price, type, value) {
  const p = Number(price);
  const v = Number(value);
  if (!type || !(v > 0) || !(p > 0)) return 0;
  const raw = type === "PERCENT" ? (p * Math.min(v, 100)) / 100 : v;
  return round2(Math.min(raw, p));
}

export function isWithinWindow(startsAt, endsAt, now = new Date()) {
  const t = now.getTime();
  if (startsAt && new Date(startsAt).getTime() > t) return false;
  if (endsAt && new Date(endsAt).getTime() < t) return false;
  return true;
}

// product = { price, discountType, discountValue, discountStartsAt, discountEndsAt }
// offers  = offers that include this product: { id, discountType, discountValue, startsAt, endsAt, isActive }
// Rule: the BIGGER discount wins (discounts are not added together).
export function computePrice(product, offers = [], now = new Date()) {
  const original = round2(Number(product.price));
  let best = { amount: 0, source: null, offerId: null };

  if (isWithinWindow(product.discountStartsAt, product.discountEndsAt, now)) {
    const amount = discountAmount(original, product.discountType, product.discountValue);
    if (amount > best.amount) best = { amount, source: "product", offerId: null };
  }
  for (const offer of offers) {
    if (!offer.isActive || !isWithinWindow(offer.startsAt, offer.endsAt, now)) continue;
    const amount = discountAmount(original, offer.discountType, offer.discountValue);
    if (amount > best.amount) best = { amount, source: "offer", offerId: offer.id };
  }

  const final = round2(original - best.amount);
  return {
    original,
    final,
    discountAmount: best.amount,
    discountPercent: original > 0 ? Math.round((best.amount / original) * 100) : 0,
    source: best.source,
    offerId: best.offerId,
  };
}
