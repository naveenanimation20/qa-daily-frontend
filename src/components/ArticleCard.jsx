import { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowBigUp, MessageSquare, Clock } from 'lucide-react';
import BookmarkButton from './BookmarkButton';
import ArticleModal from './ArticleModal';
import { getArticleDate, getArticleUrl, getSourceName, timeAgo, compactNumber } from '../utils/format';

// Deterministic gradient per source so placeholders are varied but stable.
const GRADIENTS = [
  'from-indigo-500/40 via-violet-500/25 to-fuchsia-500/20',
  'from-sky-500/40 via-cyan-500/25 to-teal-500/20',
  'from-emerald-500/40 via-teal-500/25 to-cyan-500/20',
  'from-amber-500/40 via-orange-500/25 to-rose-500/20',
  'from-rose-500/40 via-pink-500/25 to-violet-500/20',
  'from-violet-500/40 via-purple-500/25 to-indigo-500/20',
];

const hash = (s = '') => [...s].reduce((acc, c) => (c.charCodeAt(0) + ((acc << 5) - acc)) | 0, 0);
const gradientFor = (text) => GRADIENTS[Math.abs(hash(text || 'qa')) % GRADIENTS.length];

const ICONS = {
  selenium: '🧪', cypress: '🌲', playwright: '🎭', automation: '🤖', testing: '🔬', postman: '🔌',
  api: '🔌', performance: '⚡', security: '🔒', lambdatest: '🧪', browserstack: '🌐', applitools: '👁️',
  katalon: '🔧', 'dev.to': '💻', reddit: '🗨️', medium: '✍️', google: '🔍', netflix: '🎬',
  spotify: '🎵', uber: '🚗', linkedin: '💼', github: '🐙', qa: '✅',
};
const iconFor = (source = '') => {
  const s = source.toLowerCase();
  for (const [k, v] of Object.entries(ICONS)) if (s.includes(k)) return v;
  return '📰';
};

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
        className="group card overflow-hidden flex flex-col h-full cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift hover:border-brand/40 focus-visible:ring-2 focus-visible:ring-brand/70"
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
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className={`h-full w-full bg-gradient-to-br ${gradientFor(source)} flex items-center justify-center`}>
              <span className="text-5xl drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
                {iconFor(source)}
              </span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface/90 to-transparent pointer-events-none" />

          <a
            href={getArticleUrl(localArticle) || undefined}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Open original article in a new tab"
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-canvas/80 backdrop-blur px-2.5 py-1.5 text-xs font-semibold text-fg border border-white/10 transition-all hover:bg-brand hover:border-brand sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-focus-within:opacity-100 sm:group-focus-within:translate-y-0"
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

          <h3 className="text-[15px] font-semibold leading-snug text-fg line-clamp-2 mb-2 group-hover:text-brand-soft transition-colors">
            {localArticle.title}
          </h3>

          <p className="text-sm text-muted leading-relaxed line-clamp-2 flex-1">
            {localArticle.description || localArticle.summary}
          </p>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-line/70">
            <div className="flex items-center gap-1 text-xs text-muted">
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 ${
                  net > 0 ? 'text-emerald-400 bg-emerald-500/10' : 'bg-elevated'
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
