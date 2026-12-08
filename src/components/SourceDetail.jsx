import { useEffect, useMemo, useState } from 'react';
import { Check, UserPlus, Ban, Flame, Newspaper, ArrowBigUp, MessageSquare, ArrowUpRight, ExternalLink } from 'lucide-react';
import api from '../services/api';
import ArticleCard from './ArticleCard';
import ArticleCardSkeleton from './ArticleCardSkeleton';
import PageHeader from './ui/PageHeader';
import SourceLogo from './ui/SourceLogo';
import EmptyState from './ui/EmptyState';
import Spinner from './ui/Spinner';
import toast from '../utils/toast';
import { requireAuth } from '../utils/authPrompt';
import { compactNumber, formatDate, getArticleDate, getArticleUrl } from '../utils/format';

const score = (a) => (a.upvotes || 0) - (a.downvotes || 0);
const dateValue = (a) => new Date(getArticleDate(a) || 0).getTime() || 0;

export default function SourceDetail({ sourceName, onBack, currentUser, onArticleUpdate }) {
  const [source, setSource] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('recent');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [actionLoading, setActionLoading] = useState(null); // 'follow' | 'block' | null

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const sourcesData = await api.getSources();
        const list = sourcesData?.all || sourcesData?.sources || [];
        // A few publishers are listed twice; prefer the entry that has articles.
        const current = list
          .filter((s) => s.name === sourceName)
          .sort((a, b) => (b.article_count || 0) - (a.article_count || 0))[0];
        if (!current) throw new Error('Source not found');
        if (cancelled) return;
        setSource(current);

        const [status, articlesData] = await Promise.all([
          currentUser && current.id ? api.getSourceStatus(current.id).catch(() => null) : null,
          api.getLatestArticles({ source: sourceName, limit: 50 }),
        ]);
        if (cancelled) return;
        if (status) {
          setIsFollowing(!!status.isFollowing);
          setIsBlocked(!!status.isBlocked);
        }
        setArticles(articlesData.articles || []);
      } catch (err) {
        if (!cancelled) setError(err.message === 'Source not found' ? 'Source not found' : 'Failed to load source details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sourceName, currentUser]);

  const handleFollowToggle = async () => {
    if (!source?.id || actionLoading || !requireAuth('follow')) return;
    setActionLoading('follow');
    try {
      if (isFollowing) {
        await api.unfollowSource(source.id);
        setIsFollowing(false);
        toast.info(`Unfollowed ${source.name}`);
      } else {
        await api.followSource(source.id);
        setIsFollowing(true);
        if (isBlocked) {
          await api.unblockSource(source.id);
          setIsBlocked(false);
        }
        toast.success(`Following ${source.name}`);
      }
    } catch {
      toast.error('Failed to update. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleBlockToggle = async () => {
    if (!source?.id || actionLoading || !requireAuth('follow')) return;
    if (!isBlocked && !window.confirm(`Block ${source.name}? You won't see articles from this source.`)) return;
    setActionLoading('block');
    try {
      if (isBlocked) {
        await api.unblockSource(source.id);
        setIsBlocked(false);
        toast.info(`Unblocked ${source.name}`);
      } else {
        await api.blockSource(source.id);
        setIsBlocked(true);
        if (isFollowing) {
          await api.unfollowSource(source.id);
          setIsFollowing(false);
        }
        toast.info(`Blocked ${source.name}`);
      }
    } catch {
      toast.error('Failed to update. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const sortedArticles = useMemo(() => {
    const list = [...articles];
    if (activeTab === 'top') return list.sort((a, b) => score(b) - score(a));
    if (activeTab === 'discussed') return list.sort((a, b) => (b.comment_count || 0) - (a.comment_count || 0));
    return list.sort((a, b) => dateValue(b) - dateValue(a));
  }, [articles, activeTab]);

  const topArticles = useMemo(
    () => [...articles].filter((a) => score(a) > 0).sort((a, b) => score(b) - score(a)).slice(0, 5),
    [articles]
  );
  const discussedArticles = useMemo(
    () =>
      [...articles]
        .filter((a) => (a.comment_count || 0) > 0)
        .sort((a, b) => (b.comment_count || 0) - (a.comment_count || 0))
        .slice(0, 5),
    [articles]
  );

  if (!loading && (error || !source)) {
    return (
      <div className="min-h-screen bg-canvas">
        <PageHeader onBack={onBack} title={sourceName} />
        <EmptyState
          icon="missing"
          title={error || 'Source not found'}
          action={
            <button onClick={onBack} className="btn-primary">
              Back to sources
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <PageHeader
        onBack={onBack}
        title={source?.name || sourceName}
        subtitle={source?.description || 'Quality QA & testing content'}
        icon={<SourceLogo src={source?.logo} name={source?.name || sourceName} className="h-10 w-10 rounded-xl" />}
        actions={
          source && (
            <>
              <button
                onClick={handleFollowToggle}
                disabled={!!actionLoading}
                aria-pressed={isFollowing}
                className={`${isFollowing ? 'btn-primary' : 'btn-secondary'} px-3 py-2`}
                title={isFollowing ? 'Unfollow this source' : 'Follow this source'}
              >
                {actionLoading === 'follow' ? <Spinner size={14} /> : isFollowing ? <Check size={15} /> : <UserPlus size={15} />}
                <span className="hidden sm:inline">{isFollowing ? 'Following' : 'Follow'}</span>
              </button>
              <button
                onClick={handleBlockToggle}
                disabled={!!actionLoading}
                aria-pressed={isBlocked}
                className={`px-3 py-2 ${
                  isBlocked
                    ? 'btn border bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                    : 'btn-secondary hover:border-red-200 hover:text-red-600'
                }`}
                title={isBlocked ? 'Unblock this source' : 'Hide articles from this source'}
              >
                {actionLoading === 'block' ? <Spinner size={14} /> : <Ban size={15} />}
                <span className="hidden sm:inline">{isBlocked ? 'Blocked' : 'Block'}</span>
              </button>
            </>
          )
        }
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 sm:gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <ArticleCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <span className="badge bg-elevated text-fg border border-line normal-case tracking-normal text-xs py-1 px-2.5">
                <Newspaper size={13} className="text-muted" /> {compactNumber(source.article_count)} articles
              </span>
              {source.is_trending && (
                <span className="badge bg-amber-50 text-amber-600 border border-amber-200 normal-case tracking-normal text-xs py-1 px-2.5">
                  <Flame size={13} /> Trending
                </span>
              )}
              {source.category && (
                <span className="badge bg-brand-tint text-brand-soft border border-brand/30 normal-case tracking-normal text-xs py-1 px-2.5">
                  {source.category.replace(/-/g, ' ')}
                </span>
              )}
              {isBlocked && (
                <span className="badge bg-red-50 text-red-600 border border-red-200 normal-case tracking-normal text-xs py-1 px-2.5">
                  Hidden from your feed
                </span>
              )}
              {source.url && (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-brand-soft"
                >
                  Visit website <ExternalLink size={13} />
                </a>
              )}
            </div>

            {(topArticles.length > 0 || discussedArticles.length > 0) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">
                <HighlightList title="Most upvoted" icon={ArrowBigUp} items={topArticles} metric={(a) => score(a)} />
                <HighlightList
                  title="Most discussed"
                  icon={MessageSquare}
                  items={discussedArticles}
                  metric={(a) => a.comment_count || 0}
                />
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <h2 className="headline text-2xl font-semibold">All articles</h2>
              <div role="tablist" className="flex gap-1 p-1 rounded-xl bg-canvas border border-line self-start">
                {[
                  { id: 'recent', label: 'Recent' },
                  { id: 'top', label: 'Top' },
                  { id: 'discussed', label: 'Discussed' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {sortedArticles.length === 0 ? (
              <EmptyState icon="inbox" title="No articles yet" description="Check back later for new content from this source." />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 sm:gap-5">
                {sortedArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    currentUser={currentUser}
                    onArticleUpdate={(updated) => {
                      setArticles((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));
                      onArticleUpdate?.(updated);
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function HighlightList({ title, icon: Icon, items, metric }) {
  if (items.length === 0) return null;
  return (
    <section className="card p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-fg mb-3">
        <Icon size={16} className="text-brand-soft" /> {title}
      </h2>
      <ol className="space-y-1">
        {items.map((a, i) => (
          <li key={a.id}>
            <a
              href={getArticleUrl(a) || undefined}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => !requireAuth('read') && e.preventDefault()}
              className="group flex items-start gap-3 rounded-lg p-2 -mx-2 hover:bg-raised transition-colors"
            >
              <span className="text-xs font-bold text-subtle w-4 pt-0.5 tabular-nums">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-fg line-clamp-1 group-hover:text-brand-soft">{a.title}</p>
                <p className="text-xs text-muted mt-0.5">
                  {formatDate(getArticleDate(a))} · <Icon size={11} className="inline -mt-0.5" /> {metric(a)}
                </p>
              </div>
              <ArrowUpRight size={14} className="text-subtle opacity-0 group-hover:opacity-100 mt-0.5" />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
