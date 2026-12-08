import { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowBigUp, MessageSquare, Clock } from 'lucide-react';
import BookmarkButton from './BookmarkButton';
import ArticleModal from './ArticleModal';
import { getInitials, getArticleDate, getArticleUrl, getSourceName, timeAgo, compactNumber } from '../utils/format';

// Deterministic soft tint per source so placeholders vary but stay calm.
const TINTS = [
  'bg-blue-50 dark:bg-blue-500/10',
  'bg-sky-50 dark:bg-sky-500/10',
  'bg-slate-100 dark:bg-slate-400/10',
  'bg-indigo-50 dark:bg-indigo-500/10',
  'bg-cyan-50 dark:bg-cyan-500/10',
  'bg-gray-100 dark:bg-gray-400/10',
];

const hash = (s = '') => [...s].reduce((acc, c) => (c.charCodeAt(0) + ((acc << 5) - acc)) | 0, 0);
const tintFor = (text) => TINTS[Math.abs(hash(text || 'qa')) % TINTS.length];


export default function ArticleCard({ article, currentUser, onArticleUpdate, onBookmarkChange }) {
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

  const handleArticleUpdate = (updated) => {
    setLocalArticle((prev) => ({ ...prev, ...updated }));
    onArticleUpdate?.(updated);
  };

  const open = () => setIsModalOpen(true);

  return (
    <>
      <article
        role="button"
        tabIndex={0}
        onClick={open}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            open();
          }
        }}
        aria-label={localArticle.title}
        className="group card overflow-hidden flex flex-col h-full cursor-pointer transition-all duration-200 hover:shadow-lift hover:border-line-strong focus-visible:ring-2 focus-visible:ring-brand/70"
      >
        {/* Media */}
        <div className="relative h-44 overflow-hidden bg-elevated">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className={`h-full w-full ${tintFor(source)} flex items-center justify-center`}>
              <span className="h-14 w-14 rounded-2xl bg-surface border border-line shadow-sm flex items-center justify-center text-lg font-bold text-brand">
                {getInitials(source)}
              </span>
            </div>
          )}

          <a
            href={getArticleUrl(localArticle) || undefined}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Open original article in a new tab"
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-surface/95 px-2.5 py-1.5 text-xs font-semibold text-fg border border-line shadow-sm transition-all hover:bg-brand hover:border-brand hover:text-white sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-focus-within:opacity-100 sm:group-focus-within:translate-y-0"
          >
            Read <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-2.5 min-w-0">
            {sourceLogo ? (
              <img
                src={sourceLogo}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4 rounded-sm bg-white flex-shrink-0"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
            ) : null}
            <span className="text-xs font-semibold text-muted truncate">{source}</span>
            {date && (
              <>
                <span className="text-subtle">·</span>
                <span className="text-xs text-subtle whitespace-nowrap">{timeAgo(date)}</span>
              </>
            )}
          </div>

          <h3 className="text-[15px] font-semibold leading-snug text-fg line-clamp-2 mb-2 group-hover:text-brand transition-colors">
            {localArticle.title}
          </h3>

          <p className="text-sm text-muted leading-relaxed line-clamp-2 flex-1">
            {localArticle.description || localArticle.summary}
          </p>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-line/70">
            <div className="flex items-center gap-1 text-xs text-muted">
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                  net > 0 ? 'text-brand bg-brand-tint' : 'bg-elevated'
                }`}
                title={`${localArticle.upvotes || 0} upvotes · ${localArticle.downvotes || 0} downvotes`}
              >
                <ArrowBigUp size={14} />
                {compactNumber(net)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md px-2 py-1 bg-elevated" title="Comments">
                <MessageSquare size={13} />
                {compactNumber(localArticle.comment_count)}
              </span>
              {localArticle.readingTime > 1 && (
                <span className="hidden xl:inline-flex items-center gap-1 px-1.5 py-1" title="Reading time">
                  <Clock size={12} />
                  {localArticle.readingTime}m
                </span>
              )}
            </div>
            <BookmarkButton articleId={localArticle.id} onBookmarkChange={onBookmarkChange} />
          </div>
        </div>
      </article>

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
