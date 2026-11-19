// Storage for the product list, the bot's admins and each admin's half-finished step.
// Everything lives in Vercel Blob (public store "feya-products").
//
// Blob URLs are served through a CDN that caches them, so overwriting one file and reading it back
// can return the old copy. Instead every save writes a NEW file (random suffix) into a folder, reads
// pick the newest file through the list API (never cached), and older versions are then removed.
import { del, list, put } from '@vercel/blob';

async function newest(folder) {
  const { blobs } = await list({ prefix: `${folder}/` });
  return blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

async function readJson(folder, fallback) {
  try {
    const [latest] = await newest(folder);
    if (!latest) return fallback;
    const res = await fetch(latest.url, { cache: 'no-store' });
    return res.ok ? await res.json() : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(folder, data) {
  const saved = await put(`${folder}/v.json`, JSON.stringify(data), {
    access: 'public',
    addRandomSuffix: true,
    contentType: 'application/json',
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  const old = (await newest(folder)).filter((b) => b.url !== saved.url && new Date(b.uploadedAt) <= new Date(saved.uploadedAt ?? Date.now()));
  if (old.length) await del(old.map((b) => b.url)).catch(() => {});
}

/* ---------- Products ---------- */

export async function getProducts() {
  const data = await readJson('data/products', { products: [] });
  return data.products ?? [];
}

export const saveProducts = (products) => writeJson('data/products', { updatedAt: new Date().toISOString(), products });

export async function uploadImage(id, bytes, contentType = 'image/jpeg') {
  const blob = await put(`img/${id}-${Date.now()}.jpg`, bytes, {
    access: 'public',
    addRandomSuffix: false,
    contentType,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });
  return blob.url;
}

export async function deleteImage(url) {
  if (url && url.includes('.blob.vercel-storage.com/')) await del(url).catch(() => {});
}

/* ---------- Admins (chat ids that entered the PIN) ---------- */

export const getAdmins = () => readJson('data/admins', []);
export const saveAdmins = (ids) => writeJson('data/admins', ids);

/* ---------- Conversation state per chat ---------- */

export const getState = (chatId) => readJson(`data/state/${chatId}`, null);
export const setState = (chatId, state) => writeJson(`data/state/${chatId}`, state ?? {});
