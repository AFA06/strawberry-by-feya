#!/usr/bin/env node
/**
 * One-time: gives every box already in the store its RU and UZ copies (new boxes get them from the bot).
 * The first ten demo boxes use the hand-written translations from src/data/products.ts; the rest are
 * machine-translated. Boxes that already have both copies are left alone. Also refreshes src/data/seed.json.
 *
 *   node --env-file=.env.local scripts/translate-existing.mjs
 */
import { writeFileSync } from 'node:fs';
import { getProducts, saveProducts } from '../api/_lib/store.js';
import { bothLanguages } from '../api/_lib/translate.js';

const handMade = {
  fy952: ['Qizil yurak', 'Ingichka chiziqli sut shokoladidagi qulupnay, qizil yurak qutida.'],
  fy956: ['LOVE', 'Shokoladli qulupnay, malina va golubikadan LOVE soʻzi — qizil yurak qutida.'],
  fy947: ['Ikki qavatli sovgʻa', 'Tepada — rezavor va shirinlikli yurak, pastda — shokoladli qulupnayli tortma quti.'],
  fy951: ['Bantli oq yurak', 'Malina va golubika bilan sut shokoladidagi qulupnay, qizil lentali oq yurakda.'],
  fy950: ['Harflar va yurak', 'Shaffof qopqoqli qizil sumka-qutida shokoladli qulupnaydan harflar va yurak.'],
  fy955: ['Pushti yurak', 'Yaltiroqli sut va pushti shokoladdagi qulupnay, oq shokolad yurakchalar va rezavorlar.'],
  fy946: ['Lentali kub', 'Qizil lentali shaffof kub: ichida shokoladli qulupnayli yurak.'],
  fy954: ['Nutellali yurak', 'Shokoladli qulupnay, ananas, golubika va bir banka Nutella — baxmal yurakda.'],
  fy944: ['Oltin quti', 'Qora va oq shokoladdagi qulupnay, maymunjon va malina — gologrammali qutida.'],
  fy945: ['Assorti yurak', 'Qora va oq shokoladdagi qulupnay, maymunjon, golubika va shokolad medalonlar.'],
};

const products = await getProducts();
let changed = 0;
for (const p of products) {
  if (p.ru?.name && p.uz?.name) continue;
  const hand = handMade[p.id];
  // Demo boxes were stored in Russian, so their stored text is the RU copy.
  Object.assign(
    p,
    hand ? { ru: { name: p.name, description: p.description }, uz: { name: hand[0], description: hand[1] } } : await bothLanguages(p.name, p.description),
  );
  changed++;
  console.log(`${p.id}: RU «${p.ru.name}» / UZ «${p.uz.name}»`);
}

if (changed) {
  // Re-read just before saving so a box added from the bot meanwhile isn't lost.
  const latest = await getProducts();
  const done = new Map(products.map((p) => [p.id, p]));
  await saveProducts(latest.map((p) => (p.ru?.name && p.uz?.name ? p : { ...p, ru: done.get(p.id)?.ru, uz: done.get(p.id)?.uz })));
}
writeFileSync('src/data/seed.json', JSON.stringify(await getProducts(), null, 2));
console.log(changed ? `Translated ${changed} boxes.` : 'All boxes already have both languages.');
