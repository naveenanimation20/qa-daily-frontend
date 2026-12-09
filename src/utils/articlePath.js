// Public URLs for single stories: /article/<id>-<title-slug>.
// The id does the lookup; the slug is for people and search engines, so an
// old or edited slug still resolves (the server redirects to the current one).
// Shared by the app and the Vercel functions in /api, so no imports here.

export const SITE_URL = 'https://www.qadaily.dev';

export function slugify(title, max = 70) {
  const slug = String(title || '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (slug.length <= max) return slug;
  const cut = slug.slice(0, max);
  const lastDash = cut.lastIndexOf('-');
  return (lastDash > max / 2 ? cut.slice(0, lastDash) : cut).replace(/-+$/, '');
}

export function articlePath(article) {
  const slug = slugify(article?.title);
  return `/article/${article?.id}${slug ? `-${slug}` : ''}`;
}

export function articleUrl(article) {
  return `${SITE_URL}${articlePath(article)}`;
}

// "/article/123-some-title" → "123"; anything else → null.
export function parseArticleId(pathname) {
  const match = /^\/article\/(\d{1,10})(?:-[^/]*)?\/?$/.exec(String(pathname || ''));
  return match ? match[1] : null;
}
