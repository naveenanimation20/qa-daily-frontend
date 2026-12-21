// Serves /sitemap.xml (see vercel.json): the front page plus recent stories.
import { SITE_URL, articlePath } from '../src/utils/articlePath.js';

const API = (process.env.VITE_API_URL || 'https://qa-daily-backend-production-95b9.up.railway.app').replace(/\/+$/, '');

const isoDate = (d) => {
  const t = d ? new Date(d) : null;
  return t && !Number.isNaN(t.getTime()) ? t.toISOString() : null;
};
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function renderSitemap(entries) {
  const urls = [
    `  <url><loc>${SITE_URL}/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>`,
    `  <url><loc>${SITE_URL}/books</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
    `  <url><loc>${SITE_URL}/publishers</loc><changefreq>yearly</changefreq><priority>0.3</priority></url>`,
    `  <url><loc>${SITE_URL}/privacy</loc><changefreq>yearly</changefreq><priority>0.2</priority></url>`,
    `  <url><loc>${SITE_URL}/terms</loc><changefreq>yearly</changefreq><priority>0.2</priority></url>`,
    ...entries
      .filter((e) => e && /^\d+$/.test(String(e.id)))
      .map((e) => {
        const lastmod = isoDate(e.updatedAt || e.publishedDate);
        return `  <url><loc>${xmlEsc(SITE_URL + articlePath(e))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
      }),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export default async function handler(req, res) {
  let entries = [];
  let ok = false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const r = await fetch(`${API}/api/articles/sitemap-entries?limit=5000`, { signal: controller.signal });
    clearTimeout(timer);
    if (r.ok) {
      entries = (await r.json()).entries || [];
      ok = true;
    }
  } catch {
    /* fall back to the front page only */
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', ok ? 'public, s-maxage=3600, stale-while-revalidate=86400' : 'public, s-maxage=120');
  res.status(200).send(renderSitemap(entries));
}
