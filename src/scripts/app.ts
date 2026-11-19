// Page behaviour: live products from the owner's Telegram bot, filters, the product sheet,
// the header that turns solid on scroll, the phone action bar and the scroll reveals.
import { cardHtml, localize, priceText, type CardLabels, type LiveProduct } from '../lib/card';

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

/* ---------- Live data ---------- */

function render() {
  if (grid) grid.innerHTML = products.map((p, i) => cardHtml(p, i, labels)).join('');
  if (picks) {
    const top = [...products].sort((a, b) => Number(b.badge === 'hit') - Number(a.badge === 'hit')).slice(0, 4);
    picks.innerHTML = top.map((p, i) => cardHtml(p, i, labels)).join('');
  }
  $$<HTMLElement>('[data-count]').forEach((el) => {
    const key = el.dataset.count;
    el.textContent = String(key === 'all' ? products.length : products.filter((p) => p.shape === key).length);
  });
  applyFilter();
}

async function loadLive() {
  try {
    const res = await fetch('/api/products', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.products)) {
      products = (data.products as LiveProduct[]).map((p) => localize(p, lang));
      render();
    }
  } catch {
    /* keep the copy that came with the page */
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

function orderMessage(p: LiveProduct) {
  const price = p.price ? priceText(p, labels) : '';
  return orderTemplate.replace('{name}', p.name).replace(' ({code})', price ? ` (${price})` : '');
}

function openSheet(id: string, trigger?: HTMLElement) {
  const p = products.find((x) => x.id === id);
  if (!sheet || !p || sheet.open) return;
  lastTrigger = trigger ?? null;
  $<HTMLImageElement>('[data-sheet-img]', sheet)!.src = p.image;
  $<HTMLImageElement>('[data-sheet-img]', sheet)!.alt = p.name;
  $('[data-sheet-name]', sheet)!.textContent = p.name;
  $('[data-sheet-price]', sheet)!.textContent = priceText(p, labels);
  $('[data-sheet-desc]', sheet)!.textContent = p.description ?? '';
  $<HTMLAnchorElement>('[data-sheet-order]', sheet)!.href = `https://t.me/${telegram}?text=${encodeURIComponent(orderMessage(p))}`;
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
    lastTrigger?.focus({ preventScroll: true });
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
loadLive();
