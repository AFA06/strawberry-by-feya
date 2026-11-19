/**
 * Public business details for Strawberry by Feya. Pickup address updated by the owner.
 * Anything not published there is left out on purpose — confirm with the owner before adding it.
 */
export const site = {
  name: 'Strawberry by Feya',
  isDemo: false,
  phones: [{ display: '+998 93 878 56 78', href: 'tel:+998938785678' }],
  /** Public Telegram account that takes orders (“Murojaat uchun” in the channel bio). */
  orderTelegram: 'strawberry_by_feyaa',
  address: { ru: 'Яккасарайский район, Башлык, 19', uz: 'Yakkasaroy tumani, Boshliq, 19' },
  channels: {
    telegram: 'https://t.me/strawberry_by_feya',
    instagram: 'https://www.instagram.com/strawberry_by_feya/',
    instagramDirect: 'https://ig.me/m/strawberry_by_feya',
  },
  map: 'https://yandex.uz/maps/?text=%D0%A2%D0%B0%D1%88%D0%BA%D0%B5%D0%BD%D1%82%2C%20%D0%AF%D0%BA%D0%BA%D0%B0%D1%81%D0%B0%D1%80%D0%B0%D0%B9%2C%20%D0%91%D0%B0%D1%88%D0%BB%D1%8B%D0%BA%2019',
} as const;
