import type { Lang, Product } from '../data/products';
import { site } from '../config/site';
import { t } from '../i18n/ui';

const NARROW_NBSP = ' ';

/** 13000 → "13 000" with narrow no-break spaces, the way prices are written in Uzbekistan. */
export function formatAmount(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, NARROW_NBSP);
}

/** "2026-10-20" → "20 окт." / "20 okt." */
export function formatDate(iso: string, lang: Lang): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${t(lang).months[m - 1]}`;
}

export function orderText(product: Product, lang: Lang): string {
  return t(lang).orderMessage(product.code, product.name[lang]);
}

/** Chat with the order account, message typed in (Telegram supports ?text= for public usernames). */
export function telegramLink(message: string): string {
  return `https://t.me/${site.orderTelegram}?text=${encodeURIComponent(message)}`;
}

export const telegramChat = `https://t.me/${site.orderTelegram}`;
export const instagramChat = site.channels.instagramDirect;
