// Telegram bot for the shop owner: add, edit and delete boxes on the website from Telegram.
// Webhook endpoint. Env: TELEGRAM_BOT_TOKEN, TELEGRAM_SECRET, BOT_PIN, SITE_URL, BLOB_READ_WRITE_TOKEN.
import { deleteImage, getAdmins, getProducts, getState, saveAdmins, saveProducts, setState, uploadImage } from './_lib/store.js';
import { bothLanguages } from './_lib/translate.js';
import { getDiscount, parseDiscountPercent, parseDiscountDays } from '../lib/discount.js';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SITE = process.env.SITE_URL || 'https://strawberry-by-feya.vercel.app';
const API = `https://api.telegram.org/bot${TOKEN}`;

/* ---------- Texts (simple Uzbek, one action per message) ---------- */

const B = {
  add: "➕ Yangi quti qo'shish",
  list: '📋 Mening qutilarim',
  discounts: '🏷 Chegirmalar',
  site: "🌐 Saytni ko'rish",
  cancel: '❌ Bekor qilish',
};

const SHAPES = { heart: '❤️ Yurak', letter: "🔤 Harf / so'z", box: '🎁 Quti' };

const menuKeyboard = { keyboard: [[{ text: B.add }], [{ text: B.list }], [{ text: B.discounts }], [{ text: B.site }]], resize_keyboard: true, is_persistent: true };
const cancelKeyboard = { keyboard: [[{ text: B.cancel }]], resize_keyboard: true };

const money = (p) => (p ? `${String(p).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm` : 'Narx kelishiladi');

/** "450 000", "450.000", "450k", "450" → 450000. Returns NaN when there are no digits. */
function parsePrice(text) {
  const n = Number(String(text).replace(/[^\d]/g, ''));
  if (!n) return NaN;
  return n < 10000 ? n * 1000 : n;
}

/* ---------- Telegram API ---------- */

async function tg(method, body) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}

const say = (chat_id, text, reply_markup = menuKeyboard) => tg('sendMessage', { chat_id, text, reply_markup });
const inline = (rows) => ({ inline_keyboard: rows });

async function downloadPhoto(fileId) {
  const info = await tg('getFile', { file_id: fileId });
  const res = await fetch(`https://api.telegram.org/file/bot${TOKEN}/${info.result.file_path}`);
  return Buffer.from(await res.arrayBuffer());
}

function largestPhoto(message) {
  if (message.photo?.length) return message.photo[message.photo.length - 1].file_id;
  if (message.document?.mime_type?.startsWith('image/')) return message.document.file_id;
  return null;
}

/* ---------- Screens ---------- */

const showMenu = (chat) =>
  say(
    chat,
    "Pastdagi tugmalardan birini bosing 👇\n\n➕ — saytga yangi quti qo'shish\n📋 — qutilarni ko'rish, narxini o'zgartirish yoki o'chirish\n🏷 — chegirmalarni ko'rish va olib tashlash",
  );

function productCaption(p, i) {
  const lines = [`№${i + 1}  ${p.name}`, `💰 ${money(p.price)}`];
  const discount = getDiscount(p);
  if (discount) lines.push(`🏷 −${discount.percent}%: ${money(discount.finalPrice)}\n${discount.endsAt ? `⏰ ${discountDate(discount.endsAt)} gacha (Toshkent)` : "♾ O'zingiz olib tashlaguncha"}`);
  if (p.badge === 'hit') lines.push('⭐ Xit');
  if (p.description) lines.push(`📝 ${p.description}`);
  return lines.join('\n');
}

function productButtons(p) {
  return inline([
    [{ text: "💰 Narxni o'zgartirish", callback_data: `price:${p.id}` }],
    [{ text: getDiscount(p) ? `🏷 Chegirma: −${getDiscount(p).percent}%` : "🏷 Chegirma qo'shish", callback_data: `discount:${p.id}` }],
    [
      { text: '✏️ Nomini', callback_data: `name:${p.id}` },
      { text: '🖼 Rasmini', callback_data: `img:${p.id}` },
    ],
    [
      { text: p.badge === 'hit' ? '☆ Xitdan olish' : '⭐ Xit qilish', callback_data: `hit:${p.id}` },
      { text: '⬆️ Birinchiga', callback_data: `top:${p.id}` },
    ],
    [{ text: "🗑 O'chirish", callback_data: `del:${p.id}` }],
  ]);
}

async function showList(chat) {
  const products = await getProducts();
  if (!products.length) return say(chat, "Hozircha qutilar yo'q.\n➕ tugmasini bosib birinchi qutini qo'shing.");
  await say(chat, `Saytda ${products.length} ta quti bor.\nHar birining tagida tugmalar bor 👇`);
  for (const [i, p] of products.entries()) {
    await tg('sendPhoto', { chat_id: chat, photo: p.image, caption: productCaption(p, i), reply_markup: productButtons(p) });
  }
}

const done = (chat, text = "✅ Saqlandi! Saytda yangilandi.") =>
  tg('sendMessage', {
    chat_id: chat,
    text,
    reply_markup: inline([[{ text: "🌐 Saytda ko'rish", url: `${SITE}/#collection` }]]),
  }).then(() => showMenu(chat));

/* ---------- Discounts: percent → duration → confirm (regular price is preserved) ---------- */

function discountDate(iso) {
  return new Intl.DateTimeFormat('uz-UZ', { timeZone: 'Asia/Tashkent', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}

async function showDiscounts(chat) {
  const active = (await getProducts()).filter((p) => getDiscount(p));
  if (!active.length) return say(chat, "Hozir faol chegirma yo'q.\n📋 Mening qutilarim → kerakli quti → 🏷 Chegirma qo'shish.\nYangi quti yaratilgandan keyin ham shu tugma chiqadi.");
  await say(chat, `🏷 ${active.length} ta faol chegirma. Olib tashlash uchun quti ostidagi tugmani bosing.`);
  for (const [i, p] of active.entries()) {
    await say(chat, productCaption(p, i), inline([
      [{ text: "✏️ Chegirmani o'zgartirish", callback_data: `discount:${p.id}` }],
      [{ text: '❌ Chegirmani olib tashlash', callback_data: `discountremove:${p.id}` }],
    ]));
  }
}

async function startDiscount(chat, p) {
  if (!Number.isSafeInteger(p.price) || p.price <= 0) return say(chat, "Avval qutiga 💰 raqamli narx qo'ying, keyin chegirma qo'shing.");
  await setState(chat, { step: 'discount_percent', id: p.id });
  const current = getDiscount(p);
  return say(chat, `🏷 «${p.name}»\nOddiy narx: ${money(p.price)}${current ? `\nHozirgi chegirma: −${current.percent}% → ${money(current.finalPrice)}` : ''}\n\nNecha foiz chegirma? Tugmani bosing yoki 1–99 orasida son yozing (masalan: 20).`, inline([
    [10, 15, 20, 25, 30].map((percent) => ({ text: `${percent}%`, callback_data: `dp${percent}:${p.id}` })),
    ...(p.discount ? [[{ text: '❌ Chegirmani olib tashlash', callback_data: `discountremove:${p.id}` }]] : []),
    [{ text: 'Bekor qilish', callback_data: `dcancel:${p.id}` }],
  ]));
}

async function askDiscountDuration(chat, id, percent) {
  const p = (await getProducts()).find((p) => p.id === id);
  const offer = p && getDiscount({ price: p.price, discount: { percent } });
  if (!offer) return say(chat, "Quti topilmadi yoki raqamli narxi yo'q. Qaytadan tanlang.");
  await setState(chat, { step: 'discount_duration', id, percent });
  return say(chat, `−${percent}%: ${money(p.price)} → ${money(offer.finalPrice)}\n\nQancha vaqt? Kunlar saqlagan paytdan boshlab hisoblanadi.`, inline([
    [1, 2, 7].map((days) => ({ text: `${days} kun`, callback_data: `dd${days}:${id}` })),
    [{ text: '✍️ Boshqa kun soni', callback_data: `ddcustom:${id}` }],
    [{ text: "♾ O'zim olib tashlayman", callback_data: `dd0:${id}` }],
    [{ text: 'Bekor qilish', callback_data: `dcancel:${id}` }],
  ]));
}

async function confirmDiscount(chat, id, percent, days) {
  const p = (await getProducts()).find((p) => p.id === id);
  const offer = p && getDiscount({ price: p.price, discount: { percent } });
  if (!offer || !Number.isInteger(days) || days < 0 || days > 365) return say(chat, "Quti yoki chegirma noto'g'ri. Qaytadan tanlang.");
  await setState(chat, { step: 'discount_confirm', id, percent, days, basePrice: p.price });
  return say(chat, `Tekshiring 👇\n\n🍓 ${p.name}\n🏷 −${percent}%\n${money(p.price)} → ${money(offer.finalPrice)}\n${days ? `⏰ ${days} kun (har kuni 24 soat), keyin o'zi tugaydi.` : "♾ O'zingiz olib tashlaguncha amal qiladi."}\n\nIstalgan payt 🏷 Chegirmalar bo'limidan olib tashlaysiz.`, inline([
    [{ text: '✅ Chegirmani saqlash', callback_data: `discountsave:${id}` }],
    [{ text: 'Bekor qilish', callback_data: `dcancel:${id}` }],
  ]));
}

/* ---------- Add a box: photo → name → price → description → type → confirm ---------- */

async function startAdd(chat) {
  await setState(chat, { step: 'add_photo', draft: {} });
  return say(chat, '1/5  📷 Qutining rasmini yuboring.', cancelKeyboard);
}

async function askPrice(chat, state) {
  await setState(chat, { ...state, step: 'add_price' });
  return tg('sendMessage', {
    chat_id: chat,
    text: "3/5  💰 Narxini yozing.\nMasalan: 450000\n\nNarxni saytda ko'rsatmaslik uchun pastdagi tugmani bosing.",
    reply_markup: inline([[{ text: 'Narxsiz (kelishiladi)', callback_data: 'add:noprice' }]]),
  });
}

async function askDescription(chat, state) {
  await setState(chat, { ...state, step: 'add_desc' });
  return tg('sendMessage', {
    chat_id: chat,
    text: "4/5  📝 Qutida nima bor? Qisqa yozing.\nMasalan: Qulupnay, malina, oq shokolad\n\nYozmasangiz — tugmani bosing.",
    reply_markup: inline([[{ text: "O'tkazib yuborish ➡️", callback_data: 'add:nodesc' }]]),
  });
}

async function askShape(chat, state) {
  await setState(chat, { ...state, step: 'add_shape' });
  return tg('sendMessage', {
    chat_id: chat,
    text: '5/5  Qaysi turga kiradi?',
    reply_markup: inline([Object.entries(SHAPES).map(([key, label]) => ({ text: label, callback_data: `shape:${key}` }))]),
  });
}

async function showPreview(chat, state) {
  const d = state.draft;
  await setState(chat, { ...state, step: 'add_confirm' });
  return tg('sendPhoto', {
    chat_id: chat,
    photo: d.photo,
    caption: `Tekshiring 👇\n\n🍓 ${d.name}\n💰 ${money(d.price)}${d.description ? `\n📝 ${d.description}` : ''}\n${SHAPES[d.shape]}`,
    reply_markup: inline([
      [{ text: "✅ Saytga qo'yish", callback_data: 'add:save' }],
      [{ text: '❌ Bekor qilish', callback_data: 'add:cancel' }],
    ]),
  });
}

async function saveDraft(chat, state) {
  const d = state.draft;
  await tg('sendMessage', { chat_id: chat, text: '⏳ Saqlanmoqda…' });
  const id = Date.now().toString(36);
  const [image, langs] = await Promise.all([uploadImage(id, await downloadPhoto(d.photo)), bothLanguages(d.name, d.description ?? '')]);
  const products = await getProducts();
  products.unshift({
    id,
    name: d.name,
    price: d.price ?? null,
    description: d.description ?? '',
    shape: d.shape ?? 'heart',
    image,
    ...langs,
    badge: null,
    createdAt: new Date().toISOString(),
  });
  await saveProducts(products);
  await setState(chat, null);
  await done(chat, `✅ Tayyor! «${d.name}» saytda paydo bo'ldi.`);
  if (d.price) return say(chat, "Shu yangi qutiga chegirma qo'shasizmi?", inline([[{ text: "🏷 Chegirma qo'shish", callback_data: `discount:${id}` }]]));
}

/* ---------- Message and button handlers ---------- */

async function onMessage(msg) {
  const chat = msg.chat.id;
  const text = (msg.text ?? '').trim();
  const admins = await getAdmins();
  const isAdmin = admins.includes(chat);
  const state = await getState(chat);

  // Not an admin yet: ask for the PIN once.
  if (!isAdmin) {
    if (state?.step === 'pin' && text) {
      if (text === String(process.env.BOT_PIN)) {
        await saveAdmins([...admins, chat]);
        await setState(chat, null);
        await say(chat, "Xush kelibsiz! 🍓\nEndi saytdagi qutilarni shu yerdan boshqarasiz.");
        return showMenu(chat);
      }
      return say(chat, "PIN-kod noto'g'ri. Qaytadan yozing:", { remove_keyboard: true });
    }
    await setState(chat, { step: 'pin' });
    return say(chat, 'Assalomu alaykum! 🌸\nBu «Strawberry by Feya» saytini boshqarish boti.\n\nKirish uchun PIN-kodni yozing:', { remove_keyboard: true });
  }

  if (text === B.cancel || text === '/cancel') {
    await setState(chat, null);
    await say(chat, 'Bekor qilindi.');
    return showMenu(chat);
  }
  if (text === B.add) return startAdd(chat);
  if (text === B.list) {
    await setState(chat, null);
    return showList(chat);
  }
  if (text === B.discounts || text === '/discounts') {
    await setState(chat, null);
    return showDiscounts(chat);
  }
  if (text === '/start' || text === '/menu') return showMenu(chat);
  if (text === B.site) {
    return tg('sendMessage', { chat_id: chat, text: 'Sizning saytingiz 👇', reply_markup: inline([[{ text: '🌐 Saytni ochish', url: SITE }]]) });
  }

  const step = state?.step;

  // A photo sent outside any step starts a new box straight away.
  if (!step && largestPhoto(msg)) {
    await setState(chat, { step: 'add_name', draft: { photo: largestPhoto(msg) } });
    return say(chat, "2/5  ✏️ Qutining nomini yozing.\nMasalan: Qizil yurak", cancelKeyboard);
  }

  switch (step) {
    case 'discount_percent': {
      const percent = parseDiscountPercent(text);
      if (percent === null) return say(chat, '1 dan 99 gacha butun foiz yozing. Masalan: 20 yoki 20%.', cancelKeyboard);
      return askDiscountDuration(chat, state.id, percent);
    }
    case 'discount_days': {
      const days = parseDiscountDays(text);
      if (days === null) return say(chat, '1 dan 365 gacha kun sonini yozing. Masalan: 2', cancelKeyboard);
      return confirmDiscount(chat, state.id, state.percent, days);
    }
    case 'add_photo': {
      const photo = largestPhoto(msg);
      if (!photo) return say(chat, 'Iltimos, rasm yuboring 📷', cancelKeyboard);
      await setState(chat, { step: 'add_name', draft: { photo } });
      return say(chat, "2/5  ✏️ Qutining nomini yozing.\nMasalan: Qizil yurak", cancelKeyboard);
    }
    case 'add_name':
      if (!text) return say(chat, 'Nomini yozing ✏️', cancelKeyboard);
      return askPrice(chat, { ...state, draft: { ...state.draft, name: text.slice(0, 60) } });
    case 'add_price': {
      const price = parsePrice(text);
      if (!price) return say(chat, 'Narxni raqam bilan yozing. Masalan: 450000', cancelKeyboard);
      return askDescription(chat, { ...state, draft: { ...state.draft, price } });
    }
    case 'add_desc':
      return askShape(chat, { ...state, draft: { ...state.draft, description: text.slice(0, 200) } });

    case 'edit_price': {
      const price = parsePrice(text);
      if (!price) return say(chat, 'Narxni raqam bilan yozing. Masalan: 450000', cancelKeyboard);
      return updateProduct(chat, state.id, { price });
    }
    case 'edit_name': {
      if (!text) return say(chat, 'Yangi nomini yozing ✏️', cancelKeyboard);
      const name = text.slice(0, 60);
      const current = (await getProducts()).find((x) => x.id === state.id);
      return updateProduct(chat, state.id, { name, ...(await bothLanguages(name, current?.description ?? '')) });
    }
    case 'edit_img': {
      const photo = largestPhoto(msg);
      if (!photo) return say(chat, 'Iltimos, yangi rasm yuboring 📷', cancelKeyboard);
      await tg('sendMessage', { chat_id: chat, text: '⏳ Saqlanmoqda…' });
      const products = await getProducts();
      const p = products.find((x) => x.id === state.id);
      if (!p) return say(chat, "Bu quti topilmadi (o'chirilgan bo'lishi mumkin).");
      const old = p.image;
      p.image = await uploadImage(p.id, await downloadPhoto(photo));
      await saveProducts(products);
      await deleteImage(old);
      await setState(chat, null);
      return done(chat);
    }
    default:
      return showMenu(chat);
  }
}

async function updateProduct(chat, id, patch) {
  const products = await getProducts();
  const p = products.find((x) => x.id === id);
  if (!p) return say(chat, "Bu quti topilmadi (o'chirilgan bo'lishi mumkin).");
  Object.assign(p, patch);
  if (Object.hasOwn(patch, 'price') && !p.price) p.discount = null;
  await saveProducts(products);
  await setState(chat, null);
  return done(chat);
}

async function onButton(q) {
  const chat = q.message.chat.id;
  const admins = await getAdmins();
  await tg('answerCallbackQuery', { callback_query_id: q.id });
  if (!admins.includes(chat)) return;

  const [action, id] = q.data.split(':');
  const state = await getState(chat);

  // Steps of "add a box"
  if (action === 'add') {
    if (!state?.draft) return showMenu(chat);
    if (id === 'noprice') return askDescription(chat, { ...state, draft: { ...state.draft, price: null } });
    if (id === 'nodesc') return askShape(chat, { ...state, draft: { ...state.draft, description: '' } });
    if (id === 'save') return saveDraft(chat, state);
    if (id === 'cancel') {
      await setState(chat, null);
      await say(chat, 'Bekor qilindi.');
      return showMenu(chat);
    }
  }
  if (action === 'shape') {
    if (!state?.draft) return showMenu(chat);
    return showPreview(chat, { ...state, draft: { ...state.draft, shape: id } });
  }

  // Buttons under a box in "My boxes"
  const products = await getProducts();
  const index = products.findIndex((x) => x.id === id);
  const p = products[index];
  if (!p) return say(chat, "Bu quti topilmadi (o'chirilgan bo'lishi mumkin).");

  if (action === 'discount') return startDiscount(chat, p);
  if (action === 'discountremove') {
    p.discount = null;
    await saveProducts(products);
    if (state?.id === id && state.step?.startsWith('discount_')) await setState(chat, null);
    return done(chat, `✅ «${p.name}» chegirmasi olib tashlandi. Oddiy narx: ${money(p.price)}.`);
  }
  if (action === 'dcancel') {
    if (state?.id === id && state.step?.startsWith('discount_')) await setState(chat, null);
    return showMenu(chat);
  }
  if (/^dp\d+$/.test(action)) {
    if (state?.step !== 'discount_percent' || state.id !== id) return say(chat, "Bu tugma eskirgan. Quti ostidagi 🏷 Chegirma tugmasini qayta bosing.");
    const percent = parseDiscountPercent(action.slice(2));
    if (percent === null) return;
    return askDiscountDuration(chat, id, percent);
  }
  if (/^dd(?:custom|0|1|2|7)$/.test(action)) {
    if (state?.step !== 'discount_duration' || state.id !== id) return say(chat, "Bu tugma eskirgan. 🏷 Chegirma tugmasidan qayta boshlang.");
    if (action === 'ddcustom') {
      await setState(chat, { ...state, step: 'discount_days' });
      return say(chat, 'Necha kun? 1 dan 365 gacha son yozing. Masalan: 2', cancelKeyboard);
    }
    return confirmDiscount(chat, id, state.percent, Number(action.slice(2)));
  }
  if (action === 'discountsave') {
    if (state?.step !== 'discount_confirm' || state.id !== id) return say(chat, "Bu chegirma allaqachon saqlangan yoki bekor qilingan. 🏷 Chegirmalar bo'limidan tekshiring.");
    if (p.price !== state.basePrice) {
      await setState(chat, null);
      return say(chat, "Quti narxi o'zgargan. 🏷 Chegirma tugmasini qayta bosib yangi narxni tekshiring.");
    }
    const percent = parseDiscountPercent(String(state.percent));
    const days = state.days;
    if (percent === null || !Number.isInteger(days) || days < 0 || days > 365) return;
    const discount = { percent, endsAt: days ? new Date(Date.now() + days * 86400000).toISOString() : null };
    if (!getDiscount({ price: p.price, discount })) return say(chat, "Avval qutiga raqamli narx qo'ying.");
    p.discount = discount;
    await saveProducts(products);
    await setState(chat, null);
    const offer = getDiscount(p);
    return done(chat, `✅ «${p.name}» uchun −${percent}% saqlandi!\n${money(p.price)} → ${money(offer.finalPrice)}\n${discount.endsAt ? `⏰ ${discountDate(discount.endsAt)} gacha (Toshkent). O'zi tugaydi.` : "♾ Muddat yo'q. 🏷 Chegirmalar bo'limidan istalgan payt olib tashlang."}`);
  }

  switch (action) {
    case 'price':
      await setState(chat, { step: 'edit_price', id });
      return tg('sendMessage', {
        chat_id: chat,
        text: `💰 «${p.name}» uchun yangi narxni yozing.\nHozirgi narx: ${money(p.price)}`,
        reply_markup: inline([[{ text: 'Narxsiz (kelishiladi)', callback_data: `noprice:${id}` }]]),
      });
    case 'noprice':
      return updateProduct(chat, id, { price: null });
    case 'name':
      await setState(chat, { step: 'edit_name', id });
      return say(chat, `✏️ Yangi nomini yozing.\nHozirgi nomi: ${p.name}`, cancelKeyboard);
    case 'img':
      await setState(chat, { step: 'edit_img', id });
      return say(chat, `🖼 «${p.name}» uchun yangi rasm yuboring.`, cancelKeyboard);
    case 'hit':
      p.badge = p.badge === 'hit' ? null : 'hit';
      await saveProducts(products);
      await tg('editMessageCaption', {
        chat_id: chat,
        message_id: q.message.message_id,
        caption: productCaption(p, index),
        reply_markup: productButtons(p),
      });
      return say(chat, p.badge === 'hit' ? '⭐ Xit qilindi — saytda belgisi bor.' : 'Xit belgisi olib tashlandi.');
    case 'top':
      products.splice(index, 1);
      products.unshift(p);
      await saveProducts(products);
      return say(chat, `⬆️ «${p.name}» endi saytda birinchi turadi.`);
    case 'del':
      return tg('sendMessage', {
        chat_id: chat,
        text: `🗑 «${p.name}» ni saytdan o'chirasizmi?`,
        reply_markup: inline([
          [{ text: "Ha, o'chirish", callback_data: `delyes:${id}` }],
          [{ text: "Yo'q, qoldirish", callback_data: `delno:${id}` }],
        ]),
      });
    case 'delyes':
      products.splice(index, 1);
      await saveProducts(products);
      await deleteImage(p.image);
      await tg('deleteMessage', { chat_id: chat, message_id: q.message.message_id }).catch(() => {});
      return done(chat, `🗑 «${p.name}» saytdan o'chirildi.`);
    case 'delno':
      await tg('deleteMessage', { chat_id: chat, message_id: q.message.message_id }).catch(() => {});
      return say(chat, "Yaxshi, o'chirilmadi.");
    default:
      return showMenu(chat);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('ok');
  if (req.headers['x-telegram-bot-api-secret-token'] !== process.env.TELEGRAM_SECRET) return res.status(401).end();
  try {
    const update = req.body ?? {};
    if (update.message) await onMessage(update.message);
    else if (update.callback_query) await onButton(update.callback_query);
  } catch (error) {
    console.error('bot error', error);
    const chat = req.body?.message?.chat?.id ?? req.body?.callback_query?.message?.chat?.id;
    if (chat) await say(chat, "Xatolik bo'ldi 😔 Iltimos, qaytadan urinib ko'ring.").catch(() => {});
  }
  return res.status(200).end();
}
