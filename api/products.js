// Public, read-only list of boxes for the website. The bot writes it; the page reads it.
import { getProducts } from './_lib/store.js';

export default async function handler(req, res) {
  try {
    const products = await getProducts();
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ products, serverTime: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ products: [], error: 'unavailable' });
  }
}
