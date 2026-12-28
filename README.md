# Strawberry by Feya 🍓

**A bilingual online catalogue for a chocolate-strawberry shop in Tashkent. The owner runs it entirely from a Telegram bot.**

[**Live site →**](https://strawberry-by-feya.vercel.app) &nbsp;·&nbsp; [Uzbek version](https://strawberry-by-feya.vercel.app/uz/)

![Strawberry by Feya on desktop and phone](docs/screenshots/cover.jpg)

## The problem

The shop sells chocolate-covered strawberry gift boxes through Instagram and Telegram. Customers
had to scroll through old posts to see what was available, and the owner has no time to learn an
admin panel. Her customers speak both Uzbek and Russian.

## The solution

- **A fast one-page catalogue** in Russian (`/`) and Uzbek (`/uz/`), with filters by box type, a
  product sheet for each box and one-tap ordering through Telegram with the message already filled in.
- **A Telegram bot as the admin panel.** The owner sends a photo, a name, a price and a short
  description, step by step in simple Uzbek. The box appears on the website straight away. From the
  same bot she can edit names, prices and photos, mark best-sellers, move a box to the top or delete it.
  The bot is protected by a PIN.
- **Automatic translation.** She writes each box once, in Uzbek. The bot saves a Russian copy
  through Google Translate, so the Russian page is never left in the wrong language. The alphabet
  decides the source language (Cyrillic means Russian, Latin means Uzbek), which turned out more
  reliable than auto-detection on short product names.
- **Light and dark mode.** The site follows the phone's own setting, with a sun/moon toggle that is
  remembered. The theme is applied before the first paint, so the page never flashes, and switching
  cross-fades smoothly.
- **SEO**: sitemap, `hreflang` / canonical links between the two languages, Open Graph images and
  schema.org `Store` data.

## Screenshots

| Light | Dark |
|---|---|
| ![Hero, light](docs/screenshots/desktop-light.jpg) | ![Hero, dark](docs/screenshots/desktop-dark.jpg) |
| ![Catalogue, light](docs/screenshots/catalog-light.jpg) | ![Catalogue, dark](docs/screenshots/catalog-dark.jpg) |

<p align="center">
  <img src="docs/screenshots/mobile-light.jpg" width="260" alt="Phone, light" />
  &nbsp;
  <img src="docs/screenshots/mobile-catalog.jpg" width="260" alt="Phone catalogue" />
  &nbsp;
  <img src="docs/screenshots/mobile-dark.jpg" width="260" alt="Phone, dark" />
</p>

## How it works

```
Owner ──► Telegram bot ──► /api/telegram (Vercel function)
                               │  translate name + description (RU ⇄ UZ)
                               ▼
                         Vercel Blob (products JSON + photos)
                               ▲
Visitor ──► static Astro page ─┴─ /api/products (live list)
```

- The page is static HTML built by Astro. It ships with a copy of the catalogue (`src/data/seed.json`)
  so it renders instantly, then swaps in the live list from `/api/products`.
- One card template (`src/lib/card.ts`) is used both at build time and in the browser, so the two
  always look the same.
- Vercel Blob caches files through a CDN. Instead of overwriting the products file, each save writes a
  new version and reads pick the newest one, so the owner's edits show up immediately
  (`api/_lib/store.js`).
- All colours are CSS custom properties. Light mode is one extra set of tokens under
  `[data-theme='light']`.

## Product discounts

In the admin bot, send `/start`, choose **📋 Mening qutilarim**, then **🏷 Chegirma qo'shish** under a product. Choose a percentage (or type 1–99), select **1 / 2 / 7 kun**, a custom 1–365 days, or **♾ O'zim olib tashlayman**, then confirm. A shortcut is also offered after creating a priced product.

Use **🏷 Chegirmalar** (or `/discounts`) to change or remove active offers. The regular price is preserved. Timed offers expire after the selected number of full 24-hour days from confirmation; the website restores the regular price automatically. Expiry dates display in Tashkent time. Products without a numeric price need a price before receiving a discount.

The RU/UZ catalogue and product sheet display the discount badge, sale price, crossed-out regular price and optional expiry. Open pages refresh offers every minute and on focus; timed offers expire locally at their deadline. Telegram order links use the current effective price.

Run `npm test`, `npm run check`, and `npm run build` before deployment. Bot tests use isolated in-memory products and mocked Telegram/storage calls; they never write production data. No additional environment variables, scheduled jobs or database migrations are needed.

## Tech

**Astro** · **TypeScript** · **Vercel** (hosting + serverless functions) · **Vercel Blob** ·
**Telegram Bot API** · **Google Translate** · plain CSS (no framework) · `sharp` for responsive AVIF/WebP images

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in your own values
npm run dev
```

Set the Telegram webhook to `https://<your-domain>/api/telegram`, with the secret token from `TELEGRAM_SECRET`.
`scripts/seed.mjs` loads demo boxes into an empty store, and `scripts/translate-existing.mjs` adds
the RU/UZ copies to boxes saved before translation existed.

## Credits

Built by [Abdurashid Fattokhov](https://afa06.github.io/My_Portfolio/).
The photos, name and brand belong to Strawberry by Feya.
They are not covered by any licence for reuse.
