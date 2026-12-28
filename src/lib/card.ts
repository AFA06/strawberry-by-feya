// The same card and discount rendering is used for static and live catalogues.
import { getDiscount } from '../../lib/discount.js';

export interface LiveProduct {
  id: string;
  name: string;
  price: number | null;
  description: string;
  shape: 'heart' | 'letter' | 'box';
  image: string;
  badge: 'hit' | null;
  discount?: { percent: number; endsAt?: string | null } | null;
  ru?: { name: string; description: string };
  uz?: { name: string; description: string };
}

export const localize = (p: LiveProduct, lang: 'ru' | 'uz'): LiveProduct => ({
  ...p,
  name: p[lang]?.name || p.name,
  description: p[lang]?.description || p.description,
});

export interface CardLabels {
  sum: string;
  noPrice: string;
  hit: string;
  sale: string;
  originalPrice: string;
  discountedPrice: string;
  discountUntil: string;
  lang: 'ru' | 'uz';
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const amount = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const priceText = (p: LiveProduct, l: CardLabels, now = Date.now()) => {
  const discount = getDiscount(p, now);
  const price = discount?.finalPrice ?? p.price;
  return price ? `${amount(price)} ${l.sum}` : l.noPrice;
};

export function discountDeadline(p: LiveProduct, l: CardLabels, now = Date.now()): string {
  const discount = getDiscount(p, now);
  if (!discount?.endsAt) return '';
  const date = new Intl.DateTimeFormat(l.lang === 'uz' ? 'uz-UZ' : 'ru-RU', {
    timeZone: 'Asia/Tashkent', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(discount.endsAt));
  return `${l.discountUntil} ${date} (Toshkent)`;
}

export function priceHtml(p: LiveProduct, l: CardLabels, now = Date.now()): string {
  const discount = getDiscount(p, now);
  if (!discount) return esc(priceText(p, l, now));
  const deadline = discountDeadline(p, l, now);
  return `<span class="sale-price"><strong class="price-current" aria-label="${esc(l.discountedPrice)}">${esc(priceText(p, l, now))}</strong><del class="price-original" aria-label="${esc(l.originalPrice)}">${amount(discount.originalPrice)} ${esc(l.sum)}</del>${deadline ? `<span class="discount-term">${esc(deadline)}</span>` : ''}</span>`;
}

export function cardHtml(p: LiveProduct, index: number, l: CardLabels, now = Date.now()): string {
  const discount = getDiscount(p, now);
  return `<li class="card" data-shape="${esc(p.shape)}">
  <button type="button" data-open="${esc(p.id)}" aria-haspopup="dialog">
    <span class="card-img"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async" width="600" height="800" />${
      p.badge === 'hit' ? `<span class="card-badge">${esc(l.hit)}</span>` : ''
    }${discount ? `<span class="card-badge card-badge-sale" aria-label="${esc(l.sale)} ${discount.percent}%">−${discount.percent}%</span>` : ''}</span>
    <span class="card-meta">
      <span class="card-num">${String(index + 1).padStart(2, '0')}</span>
      <span class="card-name">${esc(p.name)}</span>
      <span class="card-price">${priceHtml(p, l, now)}</span>
    </span>
  </button>
</li>`;
}
