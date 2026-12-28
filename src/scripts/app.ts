// Page behaviour: live products from the owner's Telegram bot, filters, the product sheet,
// the header that turns solid on scroll, the phone action bar and the scroll reveals.
import { cardHtml, localize, priceText, priceHtml, type CardLabels, type LiveProduct } from '../lib/card';
import { getDiscount } from '../../lib/discount.js';

const $ = <T extends Element>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

const catalog = $<HTMLElement>('#collection');
const grid = $<HTMLUListElement>('[data-grid]');
const picks = $<HTMLUListElement>('[data-picks]');
const labels: CardLabels = JSON.parse(catalog?.dataset.labels ?? '{}');
const orderTemplate = catalog?.dataset.orderTemplate ?? '';
const telegram = catalog?.dataset.telegram ?? '';
const lang = catalog?.dataset.lang === 'uz' ? 'uz' : 'ru';

let products: LiveProduct[] = [];
let shape = 'all';
let serverReference: number | null = null;
let monotonicReference = 0;
let loadingLive = false;
let expiryTimer: ReturnType<typeof setTimeout> | undefined;
const now = () => serverReference === null ? Date.now() : serverReference + performance.now() - monotonicReference;

function scheduleExpiry() {
  clearTimeout(expiryTimer);
  const currentTime = now();
  const ends = products.map((p) => getDiscount(p, currentTime)?.endsAt).filter((end): end is string => !!end).map(Date.parse);
  if (ends.length) expiryTimer = setTimeout(render, Math.min(2147483647, Math.max(10, Math.min(...ends) - currentTime + 20)));
}

/* ---------- Live data ---------- */

function render() {
  const currentTime = now();
  const focusedId = (document.activeElement as HTMLElement)?.closest<HTMLElement>('[data-open]')?.dataset.open;
  if (grid) grid.innerHTML = products.map((p, i) => cardHtml(p, i, labels, currentTime)).join('');
  if (picks) {
    const top = [...products].sort((a, b) => Number(b.badge === 'hit') - Number(a.badge === 'hit')).slice(0, 4);
    picks.innerHTML = top.map((p, i) => cardHtml(p, i, labels, currentTime)).join('');
  }
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const key = el.dataset.count;
    el.textContent = String(key === 'all' ? products.length : products.filter((p) => p.shape === key).length);
  });
  applyFilter();
  if (sheet?.open && sheetProductId) {
    const current = products.find((p) => p.id === sheetProductId);
    if (current) updateSheet(current);
    else sheet.close();
  } else if (focusedId) {
    $$<HTMLButtonElement>('[data-open]').find((button) => button.dataset.open === focusedId && !button.closest('[hidden]'))?.focus({ preventScroll: true });
  }
  scheduleExpiry();
}

async function loadLive() {
  if (loadingLive) return;
  loadingLive = true;
  try {
    const res = await fetch('/api/products', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.products)) {
      const timestamp = typeof data.serverTime === 'string' ? Date.parse(data.serverTime) : NaN;
      if (Number.isFinite(timestamp)) {
        serverReference = timestamp;
        monotonicReference = performance.now();
      }
      products = (data.products as LiveProduct[]).map((p) => localize(p, lang));
      render();
    }
  } catch {
    /* keep the copy that came with the page */
  } finally {
    loadingLive = false;
  }
}

/* ---------- Filters ---------- */

const chips = $$<HTMLButtonElement>('[data-filter]');

function applyFilter() {
  $$<HTMLLIElement>('[data-grid] .card').forEach((card) => {
    card.hidden = shape !== 'all' && card.dataset.shape !== shape;
  });
}

chips.forEach((chip) =>
  chip.addEventListener('click', () => {
    shape = chip.dataset.filter ?? 'all';
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    applyFilter();
  }),
);

/* ---------- Product sheet (one dialog, filled per box) ---------- */

const sheet = $<HTMLDialogElement>('#sheet');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let lastTrigger: HTMLElement | null = null;
let sheetProductId: string | null = null;

function orderMessage(p: LiveProduct) {
  const price = p.price ? priceText(p, labels, now()) : '';
  const offer = getDiscount(p, now());
  return orderTemplate.replace('{name}', p.name).replace(' ({code})', price ? ` (${price}${offer ? `, −${offer.percent}%` : ''})` : '');
}

function updateSheet(p: LiveProduct) {
  if (!sheet) return;
  $<HTMLImageElement>('[data-sheet-img]', sheet)!.src = p.image;
  $<HTMLImageElement>('[data-sheet-img]', sheet)!.alt = p.name;
  $('[data-sheet-name]', sheet)!.textContent = p.name;
  $('[data-sheet-price]', sheet)!.innerHTML = priceHtml(p, labels, now());
  $('[data-sheet-desc]', sheet)!.textContent = p.description ?? '';
  $('[data-sheet-explain]', sheet)!.textContent = (getDiscount(p, now()) ? catalog?.dataset.saleExplain : catalog?.dataset.priceExplain) ?? '';
  $<HTMLAnchorElement>('[data-sheet-order]', sheet)!.href = `https://t.me/${telegram}?text=${encodeURIComponent(orderMessage(p))}`;
}

function openSheet(id: string, trigger?: HTMLElement) {
  const p = products.find((x) => x.id === id);
  if (!sheet || !p || sheet.open) return;
  lastTrigger = trigger ?? null;
  sheetProductId = id;
  updateSheet(p);
  document.documentElement.classList.add('is-locked');
  sheet.style.transform = '';
  sheet.showModal();
  sheet.scrollTop = 0;
}

function closeSheet() {
  if (!sheet?.open || sheet.classList.contains('is-closing')) return;
  if (reduceMotion.matches) return sheet.close();
  sheet.classList.add('is-closing');
  sheet.addEventListener(
    'animationend',
    () => {
      sheet.classList.remove('is-closing');
      sheet.close();
    },
    { once: true },
  );
}

document.addEventListener('click', (e) => {
  const opener = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
  if (opener) openSheet(opener.dataset.open!, opener);
});

if (sheet) {
  $('[data-sheet-order]', sheet)?.addEventListener('click', () => {
    const current = products.find((p) => p.id === sheetProductId);
    if (current) updateSheet(current);
  });
  sheet.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target === sheet || target.closest('[data-close]')) closeSheet();
  });
  sheet.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeSheet();
  });
  sheet.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    sheet.style.transform = '';
    const trigger = lastTrigger?.isConnected ? lastTrigger : $$<HTMLElement>('[data-open]').find((button) => button.dataset.open === sheetProductId);
    trigger?.focus({ preventScroll: true });
    sheetProductId = null;
  });

  // Phones: pull the sheet down to close it.
  let startY = 0;
  let dy = 0;
  let dragging = false;
  sheet.addEventListener(
    'touchstart',
    (e) => {
      if (sheet.scrollTop > 0 || innerWidth >= 896) return;
      startY = e.touches[0].clientY;
      dy = 0;
      dragging = true;
    },
    { passive: true },
  );
  sheet.addEventListener(
    'touchmove',
    (e) => {
      if (!dragging) return;
      dy = Math.max(0, e.touches[0].clientY - startY);
      if (dy > 0) sheet.style.transform = `translateY(${dy}px)`;
    },
    { passive: true },
  );
  sheet.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    if (dy > 110) closeSheet();
    else {
      sheet.style.transition = 'transform 220ms ease';
      sheet.style.transform = '';
      setTimeout(() => (sheet.style.transition = ''), 240);
    }
  });
}

/* ---------- Light / dark theme (the head script already applied the starting one) ---------- */

const themeToggle = $<HTMLButtonElement>('[data-theme-toggle]');
const themeColor = $<HTMLMetaElement>('[data-theme-color]');
const systemLight = matchMedia('(prefers-color-scheme: light)');

function savedTheme() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

function setTheme(theme: 'light' | 'dark', animate: boolean) {
  const apply = () => {
    document.documentElement.dataset.theme = theme;
    themeToggle?.setAttribute('aria-pressed', String(theme === 'light'));
    if (themeColor) themeColor.content = theme === 'light' ? '#fbf6ef' : '#0c0806';
  };
  if (animate && document.startViewTransition && !reduceMotion.matches) document.startViewTransition(apply);
  else apply();
}

setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark', false);

themeToggle?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  setTheme(next, true);
});

// Follow the phone's own light/dark switch until the visitor picks one here.
systemLight.addEventListener('change', (e) => {
  if (!savedTheme()) setTheme(e.matches ? 'light' : 'dark', true);
});

/* ---------- Header and phone action bar ---------- */

const header = $<HTMLElement>('[data-site-header]');
const bar = $<HTMLElement>('[data-action-bar]');
const hero = document.getElementById('top');

const onScroll = () => header?.classList.toggle('is-solid', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (hero && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => bar?.classList.toggle('is-visible', !entry.isIntersecting), {
    rootMargin: '0px 0px -30% 0px',
  }).observe(hero);
}

/* ---------- Reveal on scroll ---------- */

const revealables = $$<HTMLElement>('[data-reveal]');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add('is-in'));
}

/* ---------- Start: show the copy that came with the page, then swap in live data ---------- */

products = (JSON.parse($('#seed-data')?.textContent ?? '[]') as LiveProduct[]).map((p) => localize(p, lang));
render();
loadLive();
setInterval(() => { if (!document.hidden) loadLive(); }, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { render(); loadLive(); }
});
addEventListener('focus', () => { render(); loadLive(); });
