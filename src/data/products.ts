import type { ImageMetadata } from 'astro';

export type Lang = 'ru' | 'uz';
export type Shape = 'heart' | 'letter' | 'box';
type Text = Record<Lang, string>;

/** Box prices aren't published: the shop prices by the berry, so cards show the per-berry rate instead. */
export interface Product {
  code: string;
  slug: string;
  shape: Shape;
  name: Text;
  description: Text;
  photos: string[];
  badge?: 'hit' | 'new';
}

const images = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.jpg', { eager: true });

export function photo(file: string): ImageMetadata {
  const hit = images[`../assets/photos/${file}.jpg`];
  if (!hit) throw new Error(`Missing photo: ${file}.jpg`);
  return hit.default;
}

const tx = (ru: string, uz: string): Text => ({ ru, uz });

const p = (n: number, shape: Shape, name: Text, description: Text, extra: { also?: number[]; badge?: 'hit' | 'new' } = {}): Product => ({
  code: `FY-${n}`,
  slug: `box-${n}`,
  shape,
  name,
  description,
  photos: [`fy-${n}`, ...(extra.also ?? []).map((x) => `fy-${x}`)],
  badge: extra.badge,
});

export const products: Product[] = [
  p(952, 'heart', tx('Красное сердце', 'Qizil yurak'), tx(
    'Клубника в молочном шоколаде с тонкими полосками, в красном сердце.',
    'Ingichka chiziqli sut shokoladidagi qulupnay, qizil yurak qutida.',
  ), { badge: 'hit' }),
  p(956, 'letter', tx('LOVE', 'LOVE'), tx(
    'Слово LOVE из клубники в шоколаде, малины и голубики в красной коробке-сердце.',
    'Shokoladli qulupnay, malina va golubikadan LOVE soʻzi — qizil yurak qutida.',
  ), { badge: 'hit' }),
  p(947, 'box', tx('Двухэтажный подарок', 'Ikki qavatli sovgʻa'), tx(
    'Сверху — сердце с ягодами и сладостями, внизу — выдвижной ящик с клубникой в шоколаде.',
    'Tepada — rezavor va shirinlikli yurak, pastda — shokoladli qulupnayli tortma quti.',
  ), { badge: 'new' }),
  p(951, 'heart', tx('Белое сердце с бантом', 'Bantli oq yurak'), tx(
    'Клубника в молочном шоколаде с малиной и голубикой в белом сердце с красной лентой.',
    'Malina va golubika bilan sut shokoladidagi qulupnay, qizil lentali oq yurakda.',
  )),
  p(950, 'letter', tx('Буквы и сердце', 'Harflar va yurak'), tx(
    'Буквы и сердце из клубники в шоколаде в красной коробке-сумке с прозрачной крышкой.',
    'Shaffof qopqoqli qizil sumka-qutida shokoladli qulupnaydan harflar va yurak.',
  ), { also: [948, 949] }),
  p(955, 'heart', tx('Розовое сердце', 'Pushti yurak'), tx(
    'Клубника в молочном и розовом шоколаде с блёстками, белые шоколадные сердечки и ягоды.',
    'Yaltiroqli sut va pushti shokoladdagi qulupnay, oq shokolad yurakchalar va rezavorlar.',
  )),
  p(946, 'box', tx('Куб с лентой', 'Lentali kub'), tx(
    'Прозрачный куб с красной лентой: внутри сердце с клубникой в шоколаде.',
    'Qizil lentali shaffof kub: ichida shokoladli qulupnayli yurak.',
  )),
  p(954, 'heart', tx('Сердце с Nutella', 'Nutellali yurak'), tx(
    'Клубника в шоколаде, ананас, голубика и баночка Nutella в бархатном сердце.',
    'Shokoladli qulupnay, ananas, golubika va bir banka Nutella — baxmal yurakda.',
  )),
  p(944, 'box', tx('Золотая коробка', 'Oltin quti'), tx(
    'Клубника в тёмном и белом шоколаде, ежевика и малина в коробке с голографической крышкой.',
    'Qora va oq shokoladdagi qulupnay, maymunjon va malina — gologrammali qutida.',
  )),
  p(945, 'heart', tx('Сердце-ассорти', 'Assorti yurak'), tx(
    'Клубника в тёмном и белом шоколаде, ежевика, голубика и шоколадные медальоны.',
    'Qora va oq shokoladdagi qulupnay, maymunjon, golubika va shokolad medalonlar.',
  )),
];

export const bySlug = (slug: string) => {
  const product = products.find((item) => item.slug === slug);
  if (!product) throw new Error(`Unknown product: ${slug}`);
  return product;
};

/* ---------- Price per berry, as posted in the channel ---------- */

export const berryPrices = [
  { label: tx('Крупная клубника', 'Katta qulupnay'), price: 13000, date: '2026-09-03' },
  { label: tx('Свежая поставка', 'Yangi kelgan'), price: 11000, date: '2026-09-30' },
  { label: tx('Средняя', 'Oʻrtacha'), price: 10000, date: '2026-09-03' },
  { label: tx('Мелкая, на сегодня', 'Mayda, bugun uchun'), price: 5000, date: '2026-10-01' },
];
