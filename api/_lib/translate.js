// Automatic RU / UZ copies of a box's name and description, so the owner types each box only once.
// Uses Google Translate's free web endpoint (no key needed). If it fails, the original text is kept,
// so a translation problem never stops a box from being saved.
//
// Language is decided by the alphabet, which is reliable here (auto-detect is not, on short words):
// Cyrillic = Russian, Latin = Uzbek. The owner's own text is always kept exactly as she typed it.

const ENDPOINT = 'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t';

const isCyrillic = (text) => /[а-яё]/i.test(text);
// "LOVE", "XO": all-caps words in a name are a design choice, not something to translate.
const keepAsIs = (text) => !/[a-zа-яё]/.test(text);

async function requestOnce(text, from, to) {
  try {
    const res = await fetch(`${ENDPOINT}&sl=${from}&tl=${to}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({ q: text }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data?.[0] ?? []).map((part) => part?.[0] ?? '').join('').trim() || null;
  } catch {
    return null;
  }
}

/** Translates text into `to` ('ru' | 'uz'); tries twice, since the free service sometimes throttles. */
export async function translate(text, to) {
  if (!text?.trim() || keepAsIs(text)) return text ?? '';
  const from = isCyrillic(text) ? 'ru' : 'uz';
  if (from === to) return text;
  const first = await requestOnce(text, from, to);
  if (first) return first;
  await new Promise((r) => setTimeout(r, 600));
  return (await requestOnce(text, from, to)) ?? text;
}

/** Both language versions of a name and description: { ru: { name, description }, uz: { name, description } }. */
export async function bothLanguages(name, description = '') {
  const [ruName, ruDesc, uzName, uzDesc] = await Promise.all([
    translate(name, 'ru'),
    translate(description, 'ru'),
    translate(name, 'uz'),
    translate(description, 'uz'),
  ]);
  return {
    ru: { name: ruName.slice(0, 80), description: ruDesc.slice(0, 300) },
    uz: { name: uzName.slice(0, 80), description: uzDesc.slice(0, 300) },
  };
}
