#!/usr/bin/env node
/**
 * One-time: copies the boxes that were on the demo site into the Blob store, so the owner starts
 * with them in her bot. Also writes src/data/seed.json, which the page shows before live data loads.
 *
 *   node --env-file=.env.local scripts/seed.mjs
 *
 * Refuses to run if the store already has products, so it can never overwrite her edits.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { put } from '@vercel/blob';
import { getProducts, saveProducts } from '../api/_lib/store.js';

const boxes = [
  [952, 'heart', 'Красное сердце', 'Клубника в молочном шоколаде с тонкими полосками, в красном сердце.', 'hit'],
  [956, 'letter', 'LOVE', 'Слово LOVE из клубники в шоколаде, малины и голубики в красной коробке-сердце.', 'hit'],
  [947, 'box', 'Двухэтажный подарок', 'Сверху — сердце с ягодами и сладостями, внизу — ящик с клубникой в шоколаде.', null],
  [951, 'heart', 'Белое сердце с бантом', 'Клубника в молочном шоколаде с малиной и голубикой, красная лента.', null],
  [950, 'letter', 'Буквы и сердце', 'Буквы и сердце из клубники в шоколаде в красной коробке-сумке.', null],
  [955, 'heart', 'Розовое сердце', 'Клубника в молочном и розовом шоколаде, белые шоколадные сердечки и ягоды.', null],
  [946, 'box', 'Куб с лентой', 'Прозрачный куб с красной лентой: внутри сердце с клубникой в шоколаде.', null],
  [954, 'heart', 'Сердце с Nutella', 'Клубника в шоколаде, ананас, голубика и баночка Nutella.', null],
  [944, 'box', 'Золотая коробка', 'Клубника в тёмном и белом шоколаде, ежевика и малина.', null],
  [945, 'heart', 'Сердце-ассорти', 'Клубника в тёмном и белом шоколаде, ежевика, голубика и шоколадные медальоны.', null],
];

const existing = await getProducts();
if (existing.length) {
  console.log(`Store already has ${existing.length} products — not seeding.`);
  writeFileSync('src/data/seed.json', JSON.stringify(existing, null, 2));
  process.exit(0);
}

const tmp = mkdtempSync(join(tmpdir(), 'seed-'));
const products = [];
for (const [n, shape, name, description, badge] of boxes) {
  const resized = join(tmp, `${n}.jpg`);
  execFileSync('sips', ['-Z', '1400', `src/assets/photos/fy-${n}.jpg`, '--out', resized], { stdio: 'ignore' });
  const id = `fy${n}`;
  const blob = await put(`img/${id}.jpg`, readFileSync(resized), {
    access: 'public',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'image/jpeg',
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  products.push({ id, name, price: null, description, shape, image: blob.url, badge, createdAt: new Date().toISOString() });
  console.log('uploaded', name);
}

await saveProducts(products);
writeFileSync('src/data/seed.json', JSON.stringify(products, null, 2));
console.log(`Seeded ${products.length} products.`);
