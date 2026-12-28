import type { Lang, Shape } from '../data/products';

export const ui = {
  ru: {
    htmlLang: 'ru',
    title: 'Клубника в шоколаде в Ташкенте | Strawberry by Feya',
    description:
      'Закажите клубнику в бельгийском шоколаде Belcolade в Ташкенте. Подарочные коробки, сердца и буквы. Доставка по городу, самовывоз: Яккасарай, Башлык, 19.',
    langSwitch: 'UZ',
    langSwitchLabel: 'Saytni oʻzbek tilida ochish',
    navLabel: 'Разделы сайта',
    themeLabel: 'Светлая или тёмная тема',
    nav: { collection: 'Коробки', prices: 'Цены', names: 'Буквы', about: 'Шоколад', contacts: 'Контакты' },
    order: 'Заказать',
    call: 'Позвонить',

    heroKicker: 'С 2022 года · Ташкент',
    heroTitle: ['Клубника', 'в шоколаде'],
    heroAccent: 'от Феи',
    heroText: 'Свежая клубника в бельгийском шоколаде Belcolade с доставкой по Ташкенту. На заказ собираем подарочные коробки, сердца и буквы из ягод.',
    heroCta: 'Выбрать коробку',
    heroNote: 'Цена считается по ягодам — от 10 000 сум',
    seal: 'STRAWBERRY · BY · FEYA · TOSHKENT · ',
    heroCaption: 'Клубника в шоколаде и свежие ягоды',

    facts: [
      { big: '33K', small: 'подписчиков в Instagram' },
      { big: '2022', small: 'работаем с этого года' },
      { big: 'Belcolade', small: 'бельгийский шоколад премиум-класса' },
      { big: 'Яккасарай', small: 'Башлык, 19 · доставка по Ташкенту' },
    ],
    marquee: ['Всегда свежие', 'Шоколад Belcolade', 'Красные сердца', 'LOVE из клубники', 'С 2022 года', 'Доставка по Ташкенту'],

    redKicker: '01 — Красная коллекция',
    redTitle: 'Красный — наш цвет',
    redText: 'Красные сердца, кубы с лентой и коробки-сумки. Клубника в молочном шоколаде с тонкими полосками — на каждой ягоде.',

    collectionKicker: '02 — Все коробки',
    collectionTitle: 'Выберите коробку',
    collectionNote: 'Фото — из нашего Telegram-канала. Размер и количество ягод подбираем под ваш бюджет.',
    filters: { all: 'Все', heart: 'Сердца', letter: 'Буквы', box: 'Коробки' } as Record<'all' | Shape, string>,
    badge: { hit: 'Хит', new: 'Новое' },
    sum: 'сум',
    discount: { sale: 'Скидка', originalPrice: 'Прежняя цена', discountedPrice: 'Цена со скидкой', discountUntil: 'До' },
    saleExplain: 'Скидка действует на указанную цену коробки. Время окончания — по Ташкенту.',
    perBerry: 'за ягоду',
    cardPrice: 'от 10 000 сум за ягоду',
    open: 'Подробнее',
    orderTelegram: 'Заказать в Telegram',
    close: 'Закрыть',
    priceExplain: 'Цена зависит от количества и размера ягод: крупная — 13 000 сум, средняя — 10 000 сум за ягоду. Напишите бюджет — соберём коробку под него.',
    orderMessage: (code: string, name: string) => `Здравствуйте! Хочу заказать «${name}» (${code}). Бюджет: `,
    orderHint: 'Сообщение с названием коробки откроется в Telegram — допишите бюджет и время.',

    pricesKicker: '03 — Цена за ягоду',
    pricesTitle: 'Честная цена — по ягодам',
    pricesText: 'Мы не придумываем цену коробки: вы платите за ягоды. Выберите размер ягод и бюджет — соберём коробку под него.',
    pricesNote: 'Цены из постов в канале, рядом дата. Точную цену на сегодня подтвердим в Telegram.',
    pricesCta: 'Узнать цену на сегодня',
    pricesMessage: 'Здравствуйте! Какая цена за ягоду сегодня?',
    from: 'от',

    namesKicker: '04 — Слова из клубники',
    namesTitle: 'Скажите LOVE',
    namesText: 'Буквы, сердца и целые слова, выложенные клубникой в шоколаде, малиной и голубикой. Напишите, какое слово нужно — соберём.',
    namesPoints: ['LOVE и любые буквы', 'Коробки-сумки с прозрачной крышкой', 'Красная лента — в каждом заказе'],
    namesCta: 'Обсудить надпись',
    namesMessage: 'Здравствуйте! Хочу коробку с буквами/словом. Слово: ',

    aboutKicker: '05 — Шоколад',
    aboutTitle: 'Belcolade и свежая клубника',
    aboutText: 'Окунаем ягоды в бельгийский шоколад премиум-класса Belcolade и расписываем полосками вручную. Клубнику берём свежую — когда приходит новая поставка, пишем об этом в канале.',
    aboutQuote: 'Клубникаларимиза свежый келди',
    aboutQuoteBy: 'из нашего канала',

    galleryKicker: '06 — Из канала',
    galleryTitle: 'Настоящие заказы',
    galleryText: 'Все фото — наши коробки из Telegram-канала.',
    galleryCta: 'Больше в Instagram',

    howTitle: 'Как заказать',
    how: [
      { title: 'Выберите коробку', text: 'Или просто напишите повод и бюджет.' },
      { title: 'Напишите в Telegram', text: 'Кнопка откроет чат @strawberry_by_feyaa с готовым сообщением. Или позвоните.' },
      { title: 'Заберите или получите', text: 'Самовывоз — Яккасарайский район, Башлык, 19. Или доставка по Ташкенту.' },
    ],

    faqTitle: 'Вопросы',
    faq: [
      { q: 'Сколько стоит коробка?', a: 'Цена считается по ягодам: крупная — 13 000 сум, средняя — 10 000 сум за ягоду (цены из канала, могут меняться). Назовите бюджет — соберём коробку под него.' },
      { q: 'Какой шоколад?', a: 'Бельгийский шоколад премиум-класса Belcolade — молочный, тёмный и белый.' },
      { q: 'Как оплатить?', a: 'Наличными или через Click.' },
      { q: 'Где забрать?', a: 'Яккасарайский район, Башлык, 19. Также доставляем по Ташкенту.' },
      { q: 'Можно выложить слово или букву?', a: 'Да — LOVE, имя, буквы. Напишите слово, и мы скажем, сколько ягод понадобится.' },
    ],

    contactsKicker: 'Контакты',
    contactsTitle: 'Закажите подарок',
    contactsText: 'Подскажем коробку под повод и бюджет, договоримся о самовывозе или доставке.',
    contactsPhones: 'Телефон',
    contactsWrite: 'Написать',
    contactsChannel: 'Telegram-канал со свежими коробками',
    contactsAddress: 'Адрес',
    contactsMap: 'Открыть на карте',
    contactsPay: 'Оплата: наличные или Click · доставка по Ташкенту',

    footerNote: 'Strawberry by Feya · клубника в шоколаде · Ташкент',
    demoNote: 'Демо-версия сайта. Фото и цены — из открытого Telegram-канала.',
    months: ['янв.', 'февр.', 'марта', 'апр.', 'мая', 'июня', 'июля', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'],
  },
  uz: {
    htmlLang: 'uz',
    title: 'Toshkentda shokoladli qulupnay | Strawberry by Feya',
    description:
      'Toshkentda Belcolade Belgiya shokoladidagi qulupnayga buyurtma bering. Sovgʻa qutilari, yurak va harflar. Shahar boʻylab yetkazish. Olib ketish: Yakkasaroy, Boshliq, 19.',
    langSwitch: 'RU',
    langSwitchLabel: 'Открыть сайт на русском',
    navLabel: 'Sayt boʻlimlari',
    themeLabel: 'Yorugʻ yoki qorongʻi rejim',
    nav: { collection: 'Qutilar', prices: 'Narxlar', names: 'Harflar', about: 'Shokolad', contacts: 'Aloqa' },
    order: 'Buyurtma',
    call: 'Qoʻngʻiroq',

    heroKicker: '2022 yildan · Toshkent',
    heroTitle: ['Feyadan', 'shokoladli'],
    heroAccent: 'qulupnay',
    heroText: 'Belcolade Belgiya shokoladidagi yangi qulupnayni Toshkent boʻylab yetkazamiz. Buyurtmaga sovgʻa qutilari, yuraklar va qulupnaydan harflar tayyorlaymiz.',
    heroCta: 'Quti tanlash',
    heroNote: 'Narx qulupnay soniga qarab — 10 000 soʻmdan',
    seal: 'STRAWBERRY · BY · FEYA · TOSHKENT · ',
    heroCaption: 'Shokoladli qulupnay va yangi rezavorlar',

    facts: [
      { big: '33K', small: 'Instagram obunachilari' },
      { big: '2022', small: 'yildan beri ishlaymiz' },
      { big: 'Belcolade', small: 'premium Belgiya shokoladi' },
      { big: 'Yakkasaroy', small: 'Boshliq, 19 · Toshkent boʻylab yetkazish' },
    ],
    marquee: ['Doim yangi', 'Belcolade shokoladi', 'Qizil yuraklar', 'Qulupnaydan LOVE', '2022 yildan', 'Toshkent boʻylab'],

    redKicker: '01 — Qizil kolleksiya',
    redTitle: 'Qizil — bizning rangimiz',
    redText: 'Qizil yuraklar, lentali kublar va sumka-qutilar. Ingichka chiziqli sut shokoladidagi qulupnay — har bir rezavorda.',

    collectionKicker: '02 — Barcha qutilar',
    collectionTitle: 'Qutini tanlang',
    collectionNote: 'Rasmlar Telegram kanalimizdan. Oʻlcham va qulupnay sonini byudjetingizga moslaymiz.',
    filters: { all: 'Barchasi', heart: 'Yuraklar', letter: 'Harflar', box: 'Qutilar' } as Record<'all' | Shape, string>,
    badge: { hit: 'Xit', new: 'Yangi' },
    sum: 'soʻm',
    discount: { sale: 'Chegirma', originalPrice: 'Avvalgi narx', discountedPrice: 'Chegirmali narx', discountUntil: 'Tugaydi:' },
    saleExplain: 'Chegirma qutining ko‘rsatilgan narxiga amal qiladi. Tugash vaqti — Toshkent vaqti.',
    perBerry: 'bittasi',
    cardPrice: 'bittasi 10 000 soʻmdan',
    open: 'Batafsil',
    orderTelegram: 'Telegramda buyurtma',
    close: 'Yopish',
    priceExplain: 'Narx qulupnay soni va oʻlchamiga bogʻliq: kattasi — 13 000 soʻm, oʻrtachasi — 10 000 soʻm. Byudjetingizni yozing — shunga mos yigʻamiz.',
    orderMessage: (code: string, name: string) => `Assalomu alaykum! «${name}» (${code}) buyurtma qilmoqchiman. Byudjet: `,
    orderHint: 'Quti nomi yozilgan xabar Telegramda ochiladi — byudjet va vaqtni qoʻshing.',

    pricesKicker: '03 — Bitta qulupnay narxi',
    pricesTitle: 'Halol narx — qulupnay soniga qarab',
    pricesText: 'Quti narxini oʻylab topmaymiz: siz qulupnay uchun toʻlaysiz. Oʻlcham va byudjetni tanlang — shunga mos quti yigʻamiz.',
    pricesNote: 'Narxlar kanaldagi postlardan, yonida sana. Bugungi aniq narxni Telegramda aytamiz.',
    pricesCta: 'Bugungi narxni bilish',
    pricesMessage: 'Assalomu alaykum! Bugun bitta qulupnay necha pul?',
    from: '',

    namesKicker: '04 — Qulupnaydan soʻzlar',
    namesTitle: 'LOVE deb ayting',
    namesText: 'Shokoladli qulupnay, malina va golubikadan terilgan harflar, yuraklar va butun soʻzlar. Qaysi soʻz kerakligini yozing — yigʻib beramiz.',
    namesPoints: ['LOVE va istalgan harflar', 'Shaffof qopqoqli sumka-qutilar', 'Har bir buyurtmada qizil lenta'],
    namesCta: 'Yozuvni kelishish',
    namesMessage: 'Assalomu alaykum! Harfli/soʻzli quti kerak. Soʻz: ',

    aboutKicker: '05 — Shokolad',
    aboutTitle: 'Belcolade va yangi qulupnay',
    aboutText: 'Rezavorlarni premium Belgiya shokoladi Belcoladega botiramiz va qoʻlda chiziqlar bilan bezaymiz. Qulupnayni yangisini olamiz — yangi partiya kelganda kanalda yozamiz.',
    aboutQuote: 'Klubnikalarimizga svejiy keldi',
    aboutQuoteBy: 'kanalimizdan',

    galleryKicker: '06 — Kanaldan',
    galleryTitle: 'Haqiqiy buyurtmalar',
    galleryText: 'Barcha rasmlar — Telegram kanalimizdagi qutilarimiz.',
    galleryCta: 'Instagramda koʻproq',

    howTitle: 'Qanday buyurtma qilinadi',
    how: [
      { title: 'Qutini tanlang', text: 'Yoki shunchaki sabab va byudjetni yozing.' },
      { title: 'Telegramda yozing', text: 'Tugma @strawberry_by_feyaa chatini tayyor xabar bilan ochadi. Yoki qoʻngʻiroq qiling.' },
      { title: 'Olib keting yoki qabul qiling', text: 'Olib ketish — Yakkasaroy tumani, Boshliq, 19. Yoki Toshkent boʻylab yetkazish.' },
    ],

    faqTitle: 'Savollar',
    faq: [
      { q: 'Quti necha pul?', a: 'Narx qulupnay soniga qarab: kattasi — 13 000 soʻm, oʻrtachasi — 10 000 soʻm (kanaldagi narxlar, oʻzgarishi mumkin). Byudjetni ayting — shunga mos yigʻamiz.' },
      { q: 'Qanday shokolad?', a: 'Premium Belgiya shokoladi Belcolade — sut, qora va oq.' },
      { q: 'Qanday toʻlanadi?', a: 'Naqd yoki Click orqali.' },
      { q: 'Qayerdan olib ketsa boʻladi?', a: 'Yakkasaroy tumani, Boshliq, 19. Toshkent boʻylab yetkazib ham beramiz.' },
      { q: 'Soʻz yoki harf terib berasizmi?', a: 'Ha — LOVE, ism, harflar. Soʻzni yozing, qancha qulupnay kerakligini aytamiz.' },
    ],

    contactsKicker: 'Aloqa',
    contactsTitle: 'Sovgʻa buyurtma qiling',
    contactsText: 'Sabab va byudjetga mos quti tanlaymiz, olib ketish yoki yetkazishni kelishamiz.',
    contactsPhones: 'Telefon',
    contactsWrite: 'Yozish',
    contactsChannel: 'Yangi qutilar bilan Telegram kanal',
    contactsAddress: 'Manzil',
    contactsMap: 'Xaritada ochish',
    contactsPay: 'Toʻlov: naqd yoki Click · Toshkent boʻylab yetkazish',

    footerNote: 'Strawberry by Feya · shokoladli qulupnay · Toshkent',
    demoNote: 'Saytning demo-versiyasi. Rasm va narxlar ochiq Telegram kanaldan.',
    months: ['yan.', 'fev.', 'mart', 'apr.', 'may', 'iyun', 'iyul', 'avg.', 'sen.', 'okt.', 'noy.', 'dek.'],
  },
} as const;

export type UI = (typeof ui)[Lang];

export function t(lang: Lang) {
  return ui[lang];
}
