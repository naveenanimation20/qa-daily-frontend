import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, MessageSquare } from 'lucide-react';
import api from '../services/api';
import useArticleActions from '../hooks/useArticleActions';
import { VoteButton, ShareRow } from './ArticleModal';
import BookmarkButton from './BookmarkButton';
import CommentSection from './CommentSection';
import EmptyState from './ui/EmptyState';
import Loading from './Loading';
import { requireAuth } from '../utils/authPrompt';
import { articlePath, articleUrl } from '../utils/articlePath';
import { CATEGORIES } from '../utils/constants';
import { formatDate, getArticleDate, getArticleUrl, getSourceName, timeAgo } from '../utils/format';
import { toolName, LEVEL_NAMES } from '../utils/tools';
import { PromoPanel } from './Promo';
import { noteStoryRead } from '../config/promo';

const CATEGORY_NAMES = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));
const DEFAULT_TITLE = 'QA Daily · The daily paper for testers';

// Titles are plain text (keep "<div>" in "Testing <div> soup"); descriptions are often HTML.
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

// The story's title, description and canonical URL in <head>, for in-app
// navigation (the server writes them for first loads).
function useDocumentMeta(article) {
  useEffect(() => {
    if (!article?.id) return undefined;
    const description = (article.tldr || plain(article.description)).slice(0, 200);
    document.title = `${decode(article.title)} · QA Daily`;
    const desc = document.querySelector('meta[name="description"]');
    const canonical = document.querySelector('link[rel="canonical"]');
    const prev = { desc: desc?.getAttribute('content'), canonical: canonical?.getAttribute('href') };
    if (desc && description) desc.setAttribute('content', description);
    if (canonical) canonical.setAttribute('href', articleUrl(article));
    return () => {
      document.title = DEFAULT_TITLE;
      if (desc && prev.desc) desc.setAttribute('content', prev.desc);
      if (canonical && prev.canonical) canonical.setAttribute('href', prev.canonical);
    };
  }, [article?.id, article?.title, article?.description, article?.tldr]);
}

function RelatedStory({ article, onOpen }) {
  const [imgFailed, setImgFailed] = useState(false);
  const image = !imgFailed && article.image;
  const kicker = CATEGORY_NAMES[article.category];
  return (
    <a
      href={articlePath(article)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onOpen(article);
      }}
      className="group flex gap-4 py-4"
    >
      <div className="min-w-0 flex-1">
        {kicker && <p className="kicker mb-1">{kicker}</p>}
        <p className="headline text-[17px] leading-snug font-semibold group-hover:text-brand-soft transition-colors line-clamp-3">
          {decode(article.title)}
        </p>
        <p className="text-xs text-muted mt-1.5">
          {getSourceName(article)}
          {getArticleDate(article) ? ` · ${timeAgo(getArticleDate(article))}` : ''}
        </p>
      </div>
      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-[68px] w-[96px] flex-shrink-0 rounded-md object-cover bg-elevated"
        />
      )}
    </a>
  );
}

export default function ArticlePage({ articleId, initialArticle, currentUser, header, onBack, onOpenArticle, onArticleUpdate, onJoin }) {
  const seeded = initialArticle && String(initialArticle.id) === String(articleId) ? initialArticle : null;
  const [article, setArticle] = useState(seeded);
  const [status, setStatus] = useState(seeded ? 'ready' : 'loading'); // loading | ready | missing | error
  const [related, setRelated] = useState([]);
  const [imgFailed, setImgFailed] = useState(false);
  const actions = useArticleActions(article, { currentUser, onArticleUpdate });
  useDocumentMeta(article);

  // Load (or refresh, for the reader's own vote) the story.
  useEffect(() => {
    let cancelled = false;
    setImgFailed(false);
    if (!seeded) {
      setArticle(null);
      setStatus('loading');
    }
    api
      .getArticleById(articleId)
      .then((data) => {
        if (cancelled || !data?.id) return;
        setArticle((prev) => ({ ...(prev || {}), ...data }));
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled || seeded) return;
        setStatus(/404/.test(err.message) ? 'missing' : 'error');
      });
    api.trackArticleView(articleId, document.referrer || null);
    noteStoryRead();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  useEffect(() => {
    let cancelled = false;
    setRelated([]);
    api
      .getRelatedArticles(articleId)
      .then((list) => !cancelled && setRelated(list))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [articleId]);

  const backLink = (
    <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-fg transition-colors">
      <ArrowLeft size={16} /> Today’s front page
    </button>
  );

  let body;
  if (status === 'loading') {
    body = <Loading label="Loading the story…" />;
  } else if (status === 'missing' || status === 'error' || !article) {
    body = (
      <EmptyState
        icon={status === 'missing' ? 'missing' : 'alert'}
        title={status === 'missing' ? 'This story isn’t here anymore' : 'We couldn’t load this story'}
        description={
          status === 'missing'
            ? 'It may have been removed, or the link is mistyped. Today’s front page has plenty more.'
            : 'Check your connection and try again.'
        }
        action={
          <button onClick={onBack} className="btn-primary">
            Go to today’s front page
          </button>
        }
      />
    );
  } else {
    const source = getSourceName(article);
    const kicker = CATEGORY_NAMES[article.category];
    const date = getArticleDate(article);
    const original = getArticleUrl(article);
    const image = !imgFailed && article.image;
    const description = plain(article.description || article.summary);
    const readOriginal = () => {
      const open = () => {
        const win = window.open(original, '_blank', 'noopener,noreferrer');
        if (!win) window.location.assign(original);
      };
      if (requireAuth('read', open)) open();
    };

    body = (
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
        <article className="lg:col-span-8 min-w-0">
          <div className="mb-6">{backLink}</div>
          {(kicker || article.level) && (
            <p className="kicker mb-3">
              {kicker}
              {kicker && article.level && <span className="text-subtle"> · </span>}
              {article.level && <span className="text-subtle">{LEVEL_NAMES[article.level] || article.level}</span>}
            </p>
          )}
          <h1 className="headline text-[32px] sm:text-[44px] font-semibold leading-[1.08]">{decode(article.title)}</h1>
          <p className="dateline mt-4">
            {source}
            {article.author && article.author !== source ? ` · ${article.author}` : ''}
            {date ? ` · ${formatDate(date)}` : ''}
            {Number(article.readingTime) > 1 ? ` · ${article.readingTime} min read` : ''}
          </p>

          {image && (
            <div className="mt-7 aspect-[2/1] overflow-hidden rounded-xl bg-elevated">
              <img
                src={image}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          {article.tldr && (
            <div className="mt-7 rounded-xl border border-line bg-elevated/60 px-5 py-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-soft mb-2">TL;DR</p>
              <p className="font-display text-lg sm:text-xl leading-relaxed text-fg/90">{article.tldr}</p>
            </div>
          )}
          {description && !article.tldr && (
            <p className="mt-7 font-display text-xl sm:text-[22px] leading-relaxed text-fg/90">{description}</p>
          )}
          {Array.isArray(article.tools) && article.tools.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5" aria-label="Tools">
              {article.tools.map((slug) => (
                <span key={slug} className="rounded-full bg-elevated px-2.5 py-1 text-xs font-medium text-muted">
                  {toolName(slug)}
                </span>
              ))}
            </div>
          )}

          {original && (
            <button onClick={readOriginal} className="btn-primary mt-7 px-5">
              Read the full story on {source} <ArrowUpRight size={16} />
            </button>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-2 border-y border-line py-4">
            <VoteButton
              type="up"
              active={actions.userVote === 'up'}
              count={actions.upvotes}
              disabled={actions.isVoting}
              onClick={() => actions.vote('up')}
            />
            <VoteButton
              type="down"
              active={actions.userVote === 'down'}
              count={actions.downvotes}
              disabled={actions.isVoting}
              onClick={() => actions.vote('down')}
            />
            <span className="btn bg-elevated border border-line text-muted pointer-events-none px-3.5">
              <MessageSquare size={16} />
              <span className="tabular-nums">{actions.commentCount}</span>
            </span>
            <div className="sm:ml-auto">
              <BookmarkButton articleId={article.id} variant="full" />
            </div>
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle mb-3">Share this story</p>
            <ShareRow onShare={actions.share} onCopy={actions.copyLink} copied={actions.copied} />
          </div>

          <div className="mt-8">
            <CommentSection
              articleId={article.id}
              currentUser={currentUser}
              commentCount={actions.commentCount}
              onCommentCountChange={actions.changeCommentCount}
            />
          </div>
        </article>

        <aside className="lg:col-span-4 lg:border-l lg:border-line lg:pl-10 min-w-0">
          <div className="lg:sticky lg:top-24">
            {related.length > 0 && (
              <section aria-label="More stories">
                <p className="dateline pb-1 border-b border-fg/80 text-fg">
                  {kicker ? `More on ${kicker}` : 'More stories'}
                </p>
                <div className="divide-y divide-line">
                  {related.map((a) => (
                    <RelatedStory key={a.id} article={a} onOpen={onOpenArticle} />
                  ))}
                </div>
              </section>
            )}
            <PromoPanel tools={article.tools} placement="article" className={related.length > 0 ? 'mt-8' : ''} />
            {!currentUser && (
              <section className="mt-8 rounded-xl border border-line bg-surface p-6">
                <p className="kicker mb-2">Free for testers</p>
                <p className="headline text-xl font-semibold leading-snug">
                  The best QA writing from 30+ blogs, every morning.
                </p>
                <p className="mt-2 text-sm text-muted">
                  Read stories, keep a reading list and get the Morning Brief email.
                </p>
                <button onClick={onJoin} className="btn-primary mt-4 w-full">
                  Create free account
                </button>
              </section>
            )}
          </div>
        </aside>
      </div>
    );
  }

  return (
    <>
      {header}
      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-10 pb-16">{body}</main>
    </>
  );
}
