// Serves /article/<id>-<slug> (see the rewrite in vercel.json).
//
// The app is a client-rendered SPA, so link previews (WhatsApp, LinkedIn,
// Slack, X) and search engines would otherwise only see the generic shell.
// This function fetches the story, writes its title, description, image and
// structured data into the HTML shell, renders a plain-HTML version of the
// story into #root (React replaces it on load) and hands the story to the
// app so the page shows without a second request.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { SITE_URL, articlePath, parseArticleId } from '../src/utils/articlePath.js';
import { CATEGORIES } from '../src/utils/constants.js';

const API = (process.env.VITE_API_URL || 'https://qa-daily-backend-production-95b9.up.railway.app').replace(/\/+$/, '');
const DEFAULT_IMAGE = `${SITE_URL}/brand/og-default.png`;
const CATEGORY_NAMES = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));

const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Titles are plain text; descriptions are often HTML.
const decode = (s) =>
  String(s || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
const plain = (s) => decode(String(s || '').replace(/<[^>]*>/g, ' '));

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : s);
const httpsUrl = (u) => (/^https:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : null);
const httpUrl = (u) => (/^https?:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : null);
const isoDate = (d) => {
  const t = d ? new Date(d) : null;
  return t && !Number.isNaN(t.getTime()) ? t.toISOString() : null;
};
// JSON inside <script> must not be able to close the tag.
const scriptJson = (v) =>
  JSON.stringify(v)
    .replace(/</g, '\\u003c')
    .replace(/[\u2028]/g, '\\u2028')
    .replace(/[\u2029]/g, '\\u2029');

let shellCache = null;
async function loadShell(origin) {
  if (shellCache) return shellCache;
  let html = null;
  for (const file of [path.join(process.cwd(), 'dist', 'index.html'), path.join(process.cwd(), 'index.html')]) {
    try {
      const text = await readFile(file, 'utf8');
      // Only a built shell has the hashed bundle; the source index.html does not.
      if (text.includes('/assets/')) {
        html = text;
        break;
      }
    } catch {
      /* try the next option */
    }
  }
  if (!html) {
    const res = await fetch(`${origin}/index.html`);
    if (!res.ok) throw new Error(`shell ${res.status}`);
    html = await res.text();
  }
  shellCache = html;
  return html;
}

async function fetchArticle(id) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${API}/api/articles/${id}`, {
      signal: controller.signal,
      headers: { accept: 'application/json' },
    });
    if (res.status === 404) return { notFound: true };
    if (!res.ok) return { error: true };
    return { article: await res.json() };
  } catch {
    return { error: true };
  } finally {
    clearTimeout(timer);
  }
}

// Swap the generic SEO block (between the seo:start / seo:end markers) for this page's.
function withHead(shell, head) {
  const marked = /<!--\s*seo:start\s*-->[\s\S]*?<!--\s*seo:end\s*-->/;
  if (marked.test(shell)) return shell.replace(marked, head);
  return shell
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[^>]*>/i, '')
    .replace('</head>', `${head}\n</head>`);
}

function withRoot(shell, inner) {
  return shell.replace(/<div id="root">\s*<\/div>/, `<div id="root">${inner}</div>`);
}

export function renderArticlePage(shell, article) {
  const title = decode(article.title) || 'Story';
  const source = plain(article.source_name || article.sourceName) || 'the web';
  const category = CATEGORY_NAMES[article.category] || null;
  const description =
    clip(article.tldr || plain(article.description || article.summary), 200) ||
    `${title}, from ${source}. Read it on QA Daily.`;
  const canonical = `${SITE_URL}${articlePath(article)}`;
  const image = httpsUrl(article.image) || DEFAULT_IMAGE;
  const published = isoDate(article.publishedDate || article.createdAt);
  const original = httpUrl(article.link);
  const author = plain(article.author) || null;

  const structured = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: clip(title, 110),
    description,
    image: [image],
    ...(published ? { datePublished: published } : {}),
    author: author ? { '@type': 'Person', name: author } : { '@type': 'Organization', name: source },
    publisher: { '@type': 'Organization', name: source },
    mainEntityOfPage: canonical,
    ...(original ? { isBasedOn: original } : {}),
    ...(category ? { articleSection: category } : {}),
  };

  const head = [
    `<title>${esc(clip(title, 70))} · QA Daily</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${esc(canonical)}" />`,
    `<meta property="og:site_name" content="QA Daily" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(canonical)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:alt" content="${esc(title)}" />`,
    published ? `<meta property="article:published_time" content="${published}" />` : '',
    category ? `<meta property="article:section" content="${esc(category)}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    `<script type="application/ld+json">${scriptJson(structured)}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');

  // A readable, crawlable version of the page. React replaces it on load.
  const body = `
    <main style="max-width:720px;margin:0 auto;padding:48px 20px;font-family:Georgia,serif;">
      <p><a href="/">QA Daily</a>${category ? ` · ${esc(category)}` : ''}</p>
      <h1>${esc(title)}</h1>
      <p>${esc(source)}${author ? ` · ${esc(author)}` : ''}</p>
      ${description ? `<p>${esc(article.tldr || plain(article.description || ''))}</p>` : ''}
      ${original ? `<p><a href="${esc(original)}" rel="noopener">Read the full story on ${esc(source)}</a></p>` : ''}
    </main>`;

  const seed = {
    id: article.id,
    title: article.title,
    link: article.link,
    description: article.description,
    image: article.image,
    author: article.author,
    sourceName: article.sourceName,
    source_name: article.source_name,
    source_logo: article.source_logo,
    sourceId: article.sourceId,
    category: article.category,
    contentType: article.contentType,
    readingTime: article.readingTime,
    publishedDate: article.publishedDate,
    createdAt: article.createdAt,
    upvotes: article.upvotes,
    downvotes: article.downvotes,
    comment_count: article.comment_count ?? article.commentCount,
    submitter_name: article.submitter_name,
    submitter_profile_image: article.submitter_profile_image,
  };

  return withRoot(
    withHead(shell, head),
    `${body}<script>window.__QA_ARTICLE__=${scriptJson(seed)};</script>`
  );
}

export function renderNotFound(shell) {
  return withHead(
    shell,
    ['<title>Story not found · QA Daily</title>', '<meta name="robots" content="noindex" />'].join('\n    ')
  );
}

export default async function handler(req, res) {
  const raw = String((req.query && (req.query.slug || req.query.path)) || '');
  const id = parseArticleId(`/article/${raw}`);
  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host || 'www.qadaily.dev'}`;

  let shell;
  try {
    shell = await loadShell(origin);
  } catch {
    res.setHeader('Location', '/');
    return res.status(302).end();
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (!id) {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    return res.status(404).send(renderNotFound(shell));
  }

  const result = await fetchArticle(id);
  if (result.notFound) {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    return res.status(404).send(renderNotFound(shell));
  }
  if (result.error || !result.article || !result.article.id) {
    // Backend trouble: serve the plain app, which fetches the story itself.
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(shell);
  }

  const canonicalPath = articlePath(result.article);
  if (`/article/${raw}`.replace(/\/+$/, '') !== canonicalPath) {
    res.setHeader('Cache-Control', 'public, s-maxage=3600');
    res.setHeader('Location', canonicalPath);
    return res.status(301).end();
  }

  res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
  return res.status(200).send(renderArticlePage(shell, result.article));
}
