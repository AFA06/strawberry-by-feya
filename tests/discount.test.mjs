import test from 'node:test';
import assert from 'node:assert/strict';
import { getDiscount, parseDiscountPercent, parseDiscountDays } from '../lib/discount.js';
import { cardHtml, priceHtml, priceText, discountDeadline } from '../src/lib/card.ts';
const now = Date.parse('2026-12-28T10:00:00Z');
const labels = { sum: 'сум', noPrice: 'Цена по запросу', hit: 'Хит', sale: 'Скидка', originalPrice: 'Прежняя цена', discountedPrice: 'Цена со скидкой', discountUntil: 'До', lang: 'ru' };
const product = { id: 'test', name: 'Gift <box>', price: 450000, description: '', shape: 'box', image: 'https://example.invalid/photo.jpg', badge: 'hit' };

test('percentage preserves regular price and never compounds', () => {
  const p = { ...product, discount: { percent: 20, endsAt: null } };
  assert.deepEqual(getDiscount(p, now), { percent: 20, originalPrice: 450000, finalPrice: 360000, endsAt: null });
  assert.equal(p.price, 450000);
  assert.equal(getDiscount({ ...p, discount: { percent: 30 } }, now).finalPrice, 315000);
});
test('expires at the exact boundary without editing stored products', () => {
  const p = { ...product, discount: { percent: 20, endsAt: new Date(now + 172800000).toISOString() } };
  const before = JSON.stringify(p);
  assert.ok(getDiscount(p, now + 172799999));
  assert.equal(getDiscount(p, now + 172800000), null);
  assert.equal(getDiscount(p, now + 172800001), null);
  assert.equal(JSON.stringify(p), before);
});
test('invalid offers and unpriced products never receive misleading discounts', () => {
  for (const percent of [0, 100, -10, 10.5, NaN, Infinity, '20']) assert.equal(getDiscount({ ...product, discount: { percent } }, now), null);
  for (const price of [null, undefined, 0, -1, NaN, Infinity, '450000']) assert.equal(getDiscount({ ...product, price, discount: { percent: 20 } }, now), null);
  assert.equal(getDiscount({ ...product, discount: { percent: 20, endsAt: 'invalid' } }, now), null);
  assert.equal(getDiscount({ ...product, price: 1, discount: { percent: 1 } }, now), null);
  assert.equal(getDiscount(product, now), null);
});
test('input parsers reject negatives, decimals, overflow and accidental price shorthand', () => {
  for (const [input, expected] of [['20',20],[' 20% ',20],['99',99],['0',null],['100',null],['-20',null],['20.5',null],['20k',null],['abc',null]]) assert.equal(parseDiscountPercent(input), expected);
  for (const [input, expected] of [['2',2],['2 kun',2],['365',365],['0',null],['366',null],['-2',null],['2.5',null],['abc',null]]) assert.equal(parseDiscountDays(input), expected);
});
test('cards and product sheet display original/current prices and Tashkent expiry', () => {
  const p = { ...product, discount: { percent: 20, endsAt: '2026-12-30T10:00:00Z' } };
  const html = cardHtml(p, 0, labels, now);
  assert.match(html, /−20%/); assert.match(html, /360 000 сум/); assert.match(html, /<del[^>]+>450 000 сум<\/del>/);
  assert.match(html, /Gift &lt;box&gt;/); assert.match(html, /card-badge-sale/); assert.match(html, /Хит/);
  assert.match(priceHtml(p, labels, now), /price-original/);
  assert.match(discountDeadline(p, labels, now), /15:00/);
  assert.equal(priceText(p, labels, now), '360 000 сум');
  const expired = cardHtml(p, 0, labels, Date.parse(p.discount.endsAt));
  assert.doesNotMatch(expired, /card-badge-sale|<del|360 000/); assert.match(expired, /450 000 сум/);
});
test('permanent and Uzbek offers render without invented countdowns', () => {
  const p = { ...product, discount: { percent: 25, endsAt: null } };
  const uz = { ...labels, sum: 'soʻm', lang: 'uz', discountUntil: 'Tugaydi:' };
  assert.equal(discountDeadline(p, uz, now), '');
  assert.match(priceHtml(p, uz, now), /337 500 soʻm/);
  assert.doesNotMatch(priceHtml(p, uz, now), /discount-term/);
});
