// One card template used twice: by Astro at build time (from seed.json) and by the browser
// when the live list arrives from /api/products. Keeping it in one place keeps both identical.

export interface LiveProduct {
  id: string;
  name: string;
  price: number | null;
  description: string;
  shape: 'heart' | 'letter' | 'box';
  image: string;
  badge: 'hit' | null;
  /** Translated copies made by the bot; older boxes may not have them. */
  ru?: { name: string; description: string };
  uz?: { name: string; description: string };
}

/** The box with its name and description in the page's language, falling back to the text the owner typed. */
export const localize = (p: LiveProduct, lang: 'ru' | 'uz'): LiveProduct => ({
  ...p,
  name: p[lang]?.name || p.name,
  description: p[lang]?.description || p.description,
});

export interface CardLabels {
  sum: string;
  noPrice: string;
  hit: string;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const amount = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export const priceText = (p: LiveProduct, l: CardLabels) => (p.price ? `${amount(p.price)} ${l.sum}` : l.noPrice);

export function cardHtml(p: LiveProduct, index: number, l: CardLabels): string {
  return `<li class="card" data-shape="${esc(p.shape)}">
  <button type="button" data-open="${esc(p.id)}" aria-haspopup="dialog">
    <span class="card-img"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" decoding="async" width="600" height="800" />${
      p.badge === 'hit' ? `<span class="card-badge">${esc(l.hit)}</span>` : ''
    }</span>
    <span class="card-meta">
      <span class="card-num">${String(index + 1).padStart(2, '0')}</span>
      <span class="card-name">${esc(p.name)}</span>
      <span class="card-price">${esc(priceText(p, l))}</span>
    </span>
  </button>
</li>`;
}
