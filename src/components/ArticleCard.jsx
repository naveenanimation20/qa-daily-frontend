import { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowBigUp, MessageSquare, Sparkles, Flame } from 'lucide-react';
import BookmarkButton from './BookmarkButton';
import ArticleModal from './ArticleModal';
import { getInitials, getArticleDate, getArticleUrl, getSourceName, timeAgo, compactNumber } from '../utils/format';
import { CATEGORIES } from '../utils/constants';
import { requireAuth } from '../utils/authPrompt';

const CATEGORY_NAMES = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));
const categoryLabel = (id) => (id ? CATEGORY_NAMES[id] || id.replace(/-/g, ' ') : null);

// Placeholder for articles without an image: the source's initials set large
// in the headline serif, like a section front without a photo.
function Placeholder({ source, large = false }) {
  return (
    <div className="h-full w-full bg-elevated flex items-center justify-center">
      <span className={`font-display font-semibold text-subtle/70 ${large ? 'text-7xl' : 'text-5xl'}`}>
        {getInitials(source)}
      </span>
    </div>
  );
}

function Byline({ source, sourceLogo, date, className = '' }) {
  return (
    <div className={`flex items-center gap-2 min-w-0 text-xs ${className}`}>
      {sourceLogo ? (
        <img
          src={sourceLogo}
          alt=""
          referrerPolicy="no-referrer"
          className="h-4 w-4 rounded-sm bg-white flex-shrink-0"
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
      ) : null}
      <span className="font-semibold text-fg/80 truncate">{source}</span>
      {date && (
        <>
          <span className="text-subtle">/</span>
          <span className="text-subtle whitespace-nowrap">{timeAgo(date)}</span>
        </>
      )}
    </div>
  );
}

// Why this story is here: "You follow X" in For You, "N reads today" in Trending.
function Signal({ article, className = '' }) {
  if (article.reason) {
    return (
      <p className={`flex items-center gap-1 text-xs font-medium text-brand-soft ${className}`}>
        <Sparkles size={12} aria-hidden="true" className="flex-shrink-0" />
        <span className="truncate">{article.reason}</span>
      </p>
    );
  }
  const reads = Number(article.reads_today) || 0;
  if (reads >= 3) {
    return (
      <p className={`flex items-center gap-1 text-xs font-medium text-brand-soft ${className}`}>
        <Flame size={12} aria-hidden="true" className="flex-shrink-0" />
        {compactNumber(reads)} reads today
      </p>
    );
  }
  return null;
}

function Stats({ article, net }) {
  return (
    <div className="flex items-center gap-3 text-xs text-subtle">
      <span
        className={`inline-flex items-center gap-1 ${net > 0 ? 'text-brand font-semibold' : ''}`}
        title={`${article.upvotes || 0} upvotes · ${article.downvotes || 0} downvotes`}
      >
        <ArrowBigUp size={15} />
        {compactNumber(net)}
      </span>
      <span className="inline-flex items-center gap-1" title="Comments">
        <MessageSquare size={13} />
        {compactNumber(article.comment_count)}
      </span>
    </div>
  );
}

/**
 * variant:
 *   card    – grid card (default)
 *   lead    – the day's top story, large image and headline
 *   compact – headline row with a small thumbnail, for the list beside the lead
 */
export default function ArticleCard({ article, currentUser, onArticleUpdate, onBookmarkChange, variant = 'card' }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localArticle, setLocalArticle] = useState(article);
  const [imgFailed, setImgFailed] = useState(false);

  // Keep in sync when the parent passes a refreshed article.
  useEffect(() => setLocalArticle(article), [article]);

  const imageUrl = !imgFailed && (localArticle.image || localArticle.image_url);
  const source = getSourceName(localArticle);
  const sourceLogo = localArticle.source_logo;
  const date = getArticleDate(localArticle);
  const net = (localArticle.upvotes || 0) - (localArticle.downvotes || 0);
  const kicker = categoryLabel(localArticle.category);
  const description = localArticle.description || localArticle.summary;

  const handleArticleUpdate = (updated) => {
    setLocalArticle((prev) => ({ ...prev, ...updated }));
    onArticleUpdate?.(updated);
  };

  // Guests see the feed; opening a story asks them to sign in first.
  const open = () => {
    if (requireAuth('read', () => setIsModalOpen(true))) setIsModalOpen(true);
  };
  const interactive = {
    role: 'button',
    tabIndex: 0,
    onClick: open,
    onKeyDown: (e) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    },
    'aria-label': localArticle.title,
  };

  const image = (large) =>
    imageUrl ? (
      <img
        src={imageUrl}
        alt=""
        loading={variant === 'lead' ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
    ) : (
      <Placeholder source={source} large={large} />
    );

  let body;
  if (variant === 'lead') {
    body = (
      <article {...interactive} className="group cursor-pointer focus-visible:ring-2 focus-visible:ring-brand/70 rounded-xl">
        <div className="relative aspect-[16/9] lg:aspect-[2/1] overflow-hidden rounded-xl bg-elevated">
          {image(true)}
          <span className="absolute left-4 top-4 rounded-md bg-fg px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-canvas">
            Top story
          </span>
        </div>
        <div className="pt-5">
          <Signal article={localArticle} className="mb-2" />
          {kicker && <p className="kicker mb-2">{kicker}</p>}
          <h2 className="headline text-[28px] sm:text-[34px] leading-[1.12] font-semibold decoration-brand/40 decoration-2 underline-offset-4 group-hover:underline">
            {localArticle.title}
          </h2>
          {description && <p className="mt-3 text-[15px] leading-relaxed text-muted line-clamp-3 max-w-2xl">{description}</p>}
          <div className="mt-4 flex items-center justify-between gap-4">
            <Byline source={source} sourceLogo={sourceLogo} date={date} />
            <div className="flex items-center gap-3">
              <Stats article={localArticle} net={net} />
              <BookmarkButton articleId={localArticle.id} onBookmarkChange={onBookmarkChange} />
            </div>
          </div>
        </div>
      </article>
    );
  } else if (variant === 'compact') {
    body = (
      <article
        {...interactive}
        className="group flex gap-4 py-4 cursor-pointer focus-visible:ring-2 focus-visible:ring-brand/70 rounded-lg"
      >
        <div className="min-w-0 flex-1">
          <Signal article={localArticle} className="mb-1" />
          {kicker && <p className="kicker mb-1.5">{kicker}</p>}
          <h3 className="headline text-[17px] leading-snug font-semibold line-clamp-3 decoration-brand/40 underline-offset-4 group-hover:underline">
            {localArticle.title}
          </h3>
          <Byline source={source} sourceLogo={sourceLogo} date={date} className="mt-2" />
        </div>
        <div className="relative h-[76px] w-[104px] flex-shrink-0 overflow-hidden rounded-lg bg-elevated">{image(false)}</div>
      </article>
    );
  } else {
    body = (
      <article
        {...interactive}
        className="group card overflow-hidden flex flex-col h-full cursor-pointer transition-colors duration-200 hover:border-line-strong focus-visible:ring-2 focus-visible:ring-brand/70"
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-elevated border-b border-line">
          {image(false)}
          <a
            href={getArticleUrl(localArticle) || undefined}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              if (!requireAuth('read')) e.preventDefault();
            }}
            aria-label="Open original article in a new tab"
            className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-md bg-surface px-2 py-1 text-xs font-semibold text-fg shadow-sm transition-all hover:bg-brand hover:text-white sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
          >
            Read <ArrowUpRight size={13} />
          </a>
        </div>

        <div className="p-4 sm:p-5 flex flex-col flex-1">
          <Signal article={localArticle} className="mb-1.5" />
          {kicker && <p className="kicker mb-2">{kicker}</p>}
          <h3 className="headline text-[19px] leading-[1.25] font-semibold line-clamp-3 mb-2 decoration-brand/40 underline-offset-4 group-hover:underline">
            {localArticle.title}
          </h3>
          <p className="text-sm text-muted leading-relaxed line-clamp-2 flex-1">{description}</p>

          <Byline source={source} sourceLogo={sourceLogo} date={date} className="mt-4" />
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-line">
            <Stats article={localArticle} net={net} />
            <BookmarkButton articleId={localArticle.id} onBookmarkChange={onBookmarkChange} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <>
      {body}
      <ArticleModal
        article={localArticle}
        currentUser={currentUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onArticleUpdate={handleArticleUpdate}
      />
    </>
  );
}
