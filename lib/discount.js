/**
 * A discount never changes a product's regular price. The same rules run in the
 * bot, API consumers and browser, so expired/invalid offers always fall back.
 * @typedef {{ percent: number, endsAt?: string | null }} Discount
 * @param {{price?: number | null, discount?: Discount | null}} product
 * @param {number} [now]
 */
export function getDiscount(product, now = Date.now()) {
  const { price, discount } = product;
  if (typeof price !== 'number' || !Number.isSafeInteger(price) || price <= 0 || !discount) return null;
  if (!Number.isInteger(discount.percent) || discount.percent < 1 || discount.percent > 99) return null;
  const endsAt = discount.endsAt ?? null;
  if (endsAt !== null && (typeof endsAt !== 'string' || !Number.isFinite(Date.parse(endsAt)) || Date.parse(endsAt) <= now)) return null;
  const finalPrice = Math.max(1, Math.round(price * (100 - discount.percent) / 100));
  if (finalPrice >= price) return null;
  return { percent: discount.percent, originalPrice: price, finalPrice, endsAt };
}

/** Strict bot input: a whole percent, optionally followed by %. */
export function parseDiscountPercent(text) {
  const input = String(text).trim();
  if (!/^\d{1,2}\s*%?$/.test(input)) return null;
  const value = Number(input.replace(/\s*%$/, ''));
  return value >= 1 && value <= 99 ? value : null;
}

/** A day is a full 24 hours from confirmation; zero is reserved for no expiry. */
export function parseDiscountDays(text) {
  const match = String(text).trim().match(/^(\d{1,3})(?:\s*(?:kun|days?))?$/i);
  if (!match) return null;
  const days = Number(match[1]);
  return days >= 1 && days <= 365 ? days : null;
}
