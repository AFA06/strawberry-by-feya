import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { getSearchUrls } from '../lib/search';

export const GET: APIRoute = ({ site: origin, url }) => {
  const pages = Object.values(getSearchUrls(origin ?? url));
  const entries = site.isDemo ? '' : pages.map((page) => `  <url><loc>${page}</loc></url>`).join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
