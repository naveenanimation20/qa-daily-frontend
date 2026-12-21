import { Fragment, useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw } from 'lucide-react';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import ToolBar from './components/ToolBar';
import { PromoCard, PromoSlideIn } from './components/Promo';
import { PROMO } from './config/promo';
import { toolName } from './utils/tools';
import FeedTabs from './components/FeedTabs';
import ArticleCard from './components/ArticleCard';
import ArticleCardSkeleton from './components/ArticleCardSkeleton';
import Loading from './components/Loading';
import SubmitArticle from './components/SubmitArticle';
import Profile from './components/Profile';
import Bookmarks from './components/Bookmarks';
import Sources from './components/Sources';
import Books, { BookshelfCard } from './components/Books';
import AdminStats from './components/AdminStats';
import SourceDetail from './components/SourceDetail';
import VerifyEmail from './components/VerifyEmail';
import SourcePanel, { GuestPanel } from './components/SourcePanel';
import Terms from './components/Terms';
import Privacy from './components/Privacy';
import Publishers from './components/Publishers';
import LegalLinks from './components/LegalLinks';
import { NAVIGATE_EVENT } from './config/legal';
import ResetPassword from './components/ResetPassword';
import Toaster from './components/ui/Toaster';
import EmptyState from './components/ui/EmptyState';
import Spinner from './components/ui/Spinner';
import api, { AUTH_EXPIRED_EVENT } from './services/api';
import { deduplicateArticles } from './utils/deduplicationUtils';
import bookmarkStore from './utils/bookmarkStore';
import toast from './utils/toast';
import { CATEGORIES } from './utils/constants';
import AuthDialog from './components/AuthDialog';
import Unsubscribe from './components/Unsubscribe';
import { MorningBriefPromo } from './components/MorningBrief';
import ArticlePage from './components/ArticlePage';
import { articlePath, parseArticleId } from './utils/articlePath';
import { AUTH_REQUIRED_EVENT, requireAuth, runPendingAction, clearPendingAction } from './utils/authPrompt';

const PAGE_SIZE = 30;
const FEED_MODE_KEY = 'qa-feed-mode';
const FEED_TITLES = { latest: 'Today in QA', foryou: 'For you', trending: 'Trending now' };

function initialFeedMode() {
  try {
    const saved = localStorage.getItem(FEED_MODE_KEY);
    if (saved === 'trending') return saved;
    if (saved === 'foryou' && localStorage.getItem('token')) return saved;
  } catch {
    /* storage unavailable */
  }
  return 'latest';
}
const DEDUPE = { byUrl: true, byNormalizedUrl: true, byTitle: false };

const GRID = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5 sm:gap-6';

const todayLabel = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

// The top of the feed reads like a front page: one lead story with a picture,
// four headlines beside it, then the rest as a grid.
function buildFrontPage(articles) {
  if (articles.length < 8) return null;
  const pool = articles.slice(0, 8);
  const lead = pool.find((a) => a.image || a.image_url) || pool[0];
  const side = pool.filter((a) => a !== lead).slice(0, 4);
  const used = new Set([lead, ...side]);
  return { lead, side, rest: articles.filter((a) => !used.has(a)) };
}

const isDesktop = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

function readStoredUser() {
  try {
    const token = localStorage.getItem('token');
    const saved = localStorage.getItem('user');
    return token && saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function takeSeededArticle() {
  const seeded = typeof window !== 'undefined' ? window.__QA_ARTICLE__ : null;
  if (seeded) delete window.__QA_ARTICLE__;
  return seeded || null;
}

function getInitialRoute() {
  const path = window.location.pathname;
  if (path.includes('verify-email')) return 'verify-email';
  if (path.includes('reset-password')) return 'reset-password';
  if (path.startsWith('/unsubscribe')) return 'unsubscribe';
  return null;
}

// Views with their own address; every other view lives at "/".
const VIEW_PATHS = { books: '/books', admin: '/admin', privacy: '/privacy', terms: '/terms', publishers: '/publishers' };
const LEGAL_VIEWS = new Set(['privacy', 'terms', 'publishers']);
function pathView(pathname) {
  const path = String(pathname || '').replace(/\/+$/, '');
  return Object.keys(VIEW_PATHS).find((v) => VIEW_PATHS[v] === path) || null;
}
function initialView(pathname) {
  if (parseArticleId(pathname)) return 'article';
  return pathView(pathname) || 'feed';
}
const BOOKSHELF_SLOT = 14;

function App() {
  const [route, setRoute] = useState(getInitialRoute);
  const [user, setUser] = useState(() =>
    ['verify-email', 'reset-password'].includes(getInitialRoute()) ? null : readStoredUser()
  );

  // Which screen is showing once logged in
  const [view, setView] = useState(() => initialView(window.location.pathname)); // feed | article | books | bookmarks | sources | sourceDetail | profile
  const [articleId, setArticleId] = useState(() => parseArticleId(window.location.pathname));
  const [pageArticle, setPageArticle] = useState(takeSeededArticle);
  const viewRef = useRef(view);
  viewRef.current = view;
  const [profileTab, setProfileTab] = useState('profile');
  const [detailSource, setDetailSource] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Feed state
  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTool, setSelectedTool] = useState(null);
  const [feedMode, setFeedMode] = useState(initialFeedMode); // latest | foryou | trending
  const [personalized, setPersonalized] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSourceIds, setSelectedSourceIds] = useState([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [total, setTotal] = useState(null);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [authDialog, setAuthDialog] = useState(null); // { reason, signup } while open
  const [showSourcePanel, setShowSourcePanel] = useState(isDesktop);

  // Each filter change bumps the generation so late responses from older
  // requests are ignored instead of overwriting newer results.
  const generationRef = useRef(0);
  const abortRef = useRef(null);
  const sentinelRef = useRef(null);
  const feedScrollRef = useRef(0);

  // ---------- Auth ----------
  const handleLogout = useCallback(() => {
    setFeedMode((mode) => (mode === 'foryou' ? 'latest' : mode));
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    abortRef.current?.abort();
    generationRef.current += 1;
    bookmarkStore.reset();
    setUser(null);
    setArticles([]);
    setView('feed');
    setDetailSource(null);
    setShowSubmitModal(false);
    setPreferencesLoaded(false);
    setSelectedSourceIds([]);
    setSearchQuery('');
    setSelectedCategory('all');
    setPage(1);
    setHasMore(true);
    setError(null);
  }, []);

  const handleLogin = useCallback((userData) => {
    setUser(userData);
    setRoute(null);
    setPreferencesLoaded(false);
    setAuthDialog(null);
    runPendingAction();
    const onOwnPath = pathView(window.location.pathname) && !window.location.search;
    if (!onOwnPath && (window.location.pathname !== '/' || window.location.search)) {
      window.history.replaceState({}, document.title, '/');
    }
  }, []);

  // Admins see an Admin stats link in the account menu. The server decides.
  useEffect(() => {
    if (!user?.id) {
      setIsAdmin(false);
      return undefined;
    }
    let live = true;
    api.getAdminMe().then((r) => live && setIsAdmin(r?.admin === true));
    return () => {
      live = false;
    };
  }, [user?.id]);

  useEffect(() => {
    const onExpired = () => {
      if (!localStorage.getItem('token')) return;
      handleLogout();
      toast.info('Your session has expired. Please log in again.');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [handleLogout]);

  // Guests browse freely; actions that need an account open the sign-in dialog.
  useEffect(() => {
    const onRequired = (e) => {
      const reason = e.detail?.reason || 'default';
      // People arriving from their own email already have an account.
      setAuthDialog({ reason, signup: reason !== 'brief' });
    };
    window.addEventListener(AUTH_REQUIRED_EVENT, onRequired);
    return () => window.removeEventListener(AUTH_REQUIRED_EVENT, onRequired);
  }, []);
  const openAuth = (signup) => {
    clearPendingAction();
    setAuthDialog({ reason: 'default', signup });
  };
  const closeAuth = () => {
    clearPendingAction();
    setAuthDialog(null);
  };

  // ---------- Preferences ----------
  useEffect(() => {
    if (preferencesLoaded) return undefined;
    if (!user) {
      // Guests see every source.
      setSelectedSourceIds([]);
      setPreferencesLoaded(true);
      return undefined;
    }
    let cancelled = false;
    api
      .getUserPreferences()
      .then((prefs) => {
        if (cancelled) return;
        const ids = prefs?.preferences?.selectedSources;
        setSelectedSourceIds(Array.isArray(ids) ? ids.map(String) : []);
      })
      .catch(() => !cancelled && setSelectedSourceIds([]))
      .finally(() => !cancelled && setPreferencesLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [user, preferencesLoaded]);

  // ---------- Fetching ----------
  const fetchPage = useCallback(
    async (pageNum, generation) => {
      const isFirst = pageNum === 1;
      if (isFirst) {
        abortRef.current?.abort();
        abortRef.current = new AbortController();
      }
      isFirst ? setLoading(true) : setLoadingMore(true);
      try {
        // Search always looks through everything, newest first.
        const mode = searchQuery ? 'latest' : feedMode;
        const signal = isFirst ? abortRef.current.signal : undefined;
        const response =
          mode === 'latest'
            ? await api.getLatestArticles({
                page: pageNum,
                limit: PAGE_SIZE,
                search: searchQuery,
                category: selectedCategory,
                tool: selectedTool,
                sourceIds: selectedSourceIds.length > 0 ? selectedSourceIds : undefined,
                signal,
              })
            : await api.getRankedFeed(mode, {
                page: pageNum,
                limit: PAGE_SIZE,
                category: selectedCategory,
                tool: selectedTool,
                signal,
              });
        if (generation !== generationRef.current) return;
        if (isFirst) setPersonalized(mode !== 'foryou' || response.personalized !== false);

        const incoming = deduplicateArticles(response.articles || [], DEDUPE);
        setArticles((prev) => (isFirst ? incoming : deduplicateArticles([...prev, ...incoming], DEDUPE)));
        setHasMore(Boolean(response.pagination?.hasMore) && incoming.length > 0);
        setTotal(response.pagination?.total ?? null);
        setPage(pageNum);
        setError(null);
      } catch (err) {
        if (err.name === 'AbortError' || generation !== generationRef.current) return;
        setError(isFirst ? 'We couldn’t load articles. Check your connection and try again.' : 'Couldn’t load more articles.');
        if (!isFirst) setHasMore(false);
      } finally {
        if (generation === generationRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [searchQuery, selectedCategory, selectedTool, selectedSourceIds, feedMode]
  );

  // Reset + fetch page 1 whenever filters change
  useEffect(() => {
    if (!preferencesLoaded) return;
    const generation = ++generationRef.current;
    setHasMore(true);
    setPage(1);
    if (window.scrollY > 200) window.scrollTo({ top: 0 });
    fetchPage(1, generation);
  }, [user, preferencesLoaded, fetchPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore || error) return;
    fetchPage(page + 1, generationRef.current);
  }, [loading, loadingMore, hasMore, error, page, fetchPage]);

  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;

  // Infinite scroll via a sentinel. Re-created as the list grows so a page
  // that doesn't fill the viewport still triggers the next load.
  useEffect(() => {
    if (view !== 'feed' || !sentinelRef.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMoreRef.current();
      },
      { rootMargin: '800px 0px' }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [view, articles.length, hasMore, loading]);

  const retry = () => {
    setError(null);
    if (articles.length === 0) {
      const generation = ++generationRef.current;
      fetchPage(1, generation);
    } else {
      setHasMore(true);
      fetchPage(page + 1, generationRef.current);
    }
  };

  // ---------- Handlers ----------
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    if (query && viewRef.current === 'article') {
      window.history.pushState(null, '', '/');
      setView('feed');
    }
  }, []);
  const handleCategoryChange = useCallback((category) => setSelectedCategory(category), []);
  const handleToolChange = useCallback((tool) => setSelectedTool(tool), []);
  const handleFeedModeChange = useCallback((mode) => {
    const apply = () => {
      setFeedMode(mode);
      try {
        localStorage.setItem(FEED_MODE_KEY, mode);
      } catch {
        /* storage unavailable */
      }
    };
    // For You needs an account; it opens once the reader signs in.
    if (mode === 'foryou' && !requireAuth('foryou', apply)) return;
    apply();
  }, []);
  const handleSourcesChange = useCallback((ids) => setSelectedSourceIds(ids.map(String)), []);
  const handleSourcePanelToggle = useCallback(() => setShowSourcePanel((v) => !v), []);

  // Story pages live at /article/<id>-<slug>, and the views in VIEW_PATHS
  // at their own paths; every other view is at "/".
  const leaveArticleUrl = () => {
    const path = window.location.pathname;
    if (parseArticleId(path) || pathView(path)) window.history.pushState(null, '', '/');
  };
  const navigate = (next) => {
    if (view === 'feed') feedScrollRef.current = window.scrollY;
    if (VIEW_PATHS[next]) {
      if (window.location.pathname !== VIEW_PATHS[next]) window.history.pushState({ qaView: next }, '', VIEW_PATHS[next]);
    } else {
      leaveArticleUrl();
    }
    setView(next);
    if (!isDesktop()) setShowSourcePanel(false);
    window.scrollTo({ top: 0 });
  };
  // Footer links (Privacy, Terms, For publishers) open their pages in place.
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  useEffect(() => {
    const onNavigate = (e) => { if (VIEW_PATHS[e.detail]) navigateRef.current(e.detail); };
    window.addEventListener(NAVIGATE_EVENT, onNavigate);
    return () => window.removeEventListener(NAVIGATE_EVENT, onNavigate);
  }, []);
  const backToFeed = () => {
    leaveArticleUrl();
    setView('feed');
    setDetailSource(null);
    requestAnimationFrame(() => window.scrollTo({ top: feedScrollRef.current }));
  };
  const openArticlePage = useCallback((article) => {
    if (viewRef.current === 'feed') feedScrollRef.current = window.scrollY;
    window.history.pushState({ qaPage: article.id }, '', articlePath(article));
    setPageArticle(article);
    setArticleId(String(article.id));
    setView('article');
    window.scrollTo({ top: 0 });
  }, []);
  const leaveArticlePage = useCallback(() => {
    // Came here inside the app: Back returns to where the reader was.
    if (window.history.state?.qaPage) {
      window.history.back();
      return;
    }
    window.history.pushState(null, '', '/');
    setView('feed');
    window.scrollTo({ top: 0 });
  }, []);

  // Back/forward between the front page and story pages.
  useEffect(() => {
    const onPop = () => {
      const id = parseArticleId(window.location.pathname);
      if (id) {
        setArticleId(id);
        setView('article');
        window.scrollTo({ top: 0 });
      } else if (pathView(window.location.pathname)) {
        setView(pathView(window.location.pathname));
        window.scrollTo({ top: 0 });
      } else if (viewRef.current === 'article' || VIEW_PATHS[viewRef.current]) {
        setView('feed');
        requestAnimationFrame(() => window.scrollTo({ top: feedScrollRef.current }));
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // "Manage" links in the Morning Brief email open Account → Email.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('settings') !== 'brief') return;
    window.history.replaceState(null, '', window.location.pathname);
    const open = () => {
      setProfileTab('preferences');
      setView('profile');
    };
    if (requireAuth('brief', open)) open();
  }, []);

  const handleProfileUpdate = useCallback((updated) => {
    setUser((prev) => {
      const merged = { ...prev, ...updated };
      localStorage.setItem('user', JSON.stringify(merged));
      return merged;
    });
  }, []);

  const handleArticleUpdate = useCallback((updated) => {
    setArticles((prev) =>
      prev.map((a) =>
        a.id === updated.id
          ? {
              ...a,
              comment_count: updated.comment_count ?? a.comment_count,
              upvotes: updated.upvotes ?? a.upvotes,
              downvotes: updated.downvotes ?? a.downvotes,
              userVote: updated.userVote !== undefined ? updated.userVote : a.userVote,
            }
          : a
      )
    );
  }, []);

  const header = (
    <Header
      user={user}
      onLogout={handleLogout}
      onSearch={handleSearch}
      searchQuery={searchQuery}
      onSubmitClick={() => requireAuth('submit', () => setShowSubmitModal(true)) && setShowSubmitModal(true)}
      onProfileClick={() => {
        setProfileTab('profile');
        navigate('profile');
      }}
      onBookmarksClick={() => requireAuth('bookmarks', () => navigate('bookmarks')) && navigate('bookmarks')}
      onSourcesClick={() => navigate('sources')}
      onBooksClick={() => navigate('books')}
      onAdminClick={isAdmin ? () => navigate('admin') : undefined}
      onToggleSourcePanel={view === 'feed' ? handleSourcePanelToggle : undefined}
      sourcePanelOpen={showSourcePanel}
      onSignIn={() => openAuth(false)}
      onSignUp={() => openAuth(true)}
      onLogoClick={view === 'feed' ? () => window.scrollTo({ top: 0, behavior: 'smooth' }) : backToFeed}
    />
  );

  // ---------- Routing ----------
  let content;
  if (route === 'verify-email') {
    content = <VerifyEmail onVerified={handleLogin} />;
  } else if (route === 'reset-password') {
    content = <ResetPassword />;
  } else if (route === 'unsubscribe') {
    content = <Unsubscribe user={user} />;
  } else if (view === 'terms') {
    content = <Terms onBack={backToFeed} />;
  } else if (view === 'privacy') {
    content = <Privacy onBack={backToFeed} />;
  } else if (view === 'publishers') {
    content = <Publishers onBack={backToFeed} />;
  } else if (view === 'sourceDetail' && detailSource) {
    content = (
      <SourceDetail
        sourceName={detailSource}
        onBack={() => {
          setDetailSource(null);
          setView('sources');
        }}
        currentUser={user}
        onArticleUpdate={handleArticleUpdate}
      />
    );
  } else if (view === 'sources') {
    content = (
      <Sources
        onBack={backToFeed}
        onSourceSelect={(name) => {
          setDetailSource(name);
          setView('sourceDetail');
          window.scrollTo({ top: 0 });
        }}
      />
    );
  } else if (view === 'admin') {
    content = <AdminStats onBack={backToFeed} />;
  } else if (view === 'books') {
    content = <Books onBack={backToFeed} />;
  } else if (view === 'bookmarks') {
    content = <Bookmarks onBack={backToFeed} currentUser={user} />;
  } else if (view === 'profile' && user) {
    content = (
      <Profile
        onBack={backToFeed}
        onLogout={handleLogout}
        onProfileUpdate={handleProfileUpdate}
        initialTab={profileTab}
      />
    );
  } else if (view === 'article' && articleId) {
    content = (
      <ArticlePage
        key={articleId}
        articleId={articleId}
        initialArticle={pageArticle}
        currentUser={user}
        header={header}
        onBack={leaveArticlePage}
        onOpenArticle={openArticlePage}
        onArticleUpdate={handleArticleUpdate}
        onJoin={() => openAuth(true)}
      />
    );
  } else if (!preferencesLoaded && articles.length === 0) {
    content = <Loading label="Loading your feed…" />;
  } else {
    const categoryName = CATEGORIES.find((c) => c.id === selectedCategory)?.name;
    // "Playwright", "Automation", or "Playwright · Automation" when both are set.
    const filterName = [selectedTool && toolName(selectedTool), selectedCategory !== 'all' && categoryName]
      .filter(Boolean)
      .join(' · ');
    const activeMode = searchQuery ? 'latest' : feedMode;
    const showSkeletons = loading && articles.length === 0;
    const showReloadingOverlay = loading && articles.length > 0;
    const front = !searchQuery ? buildFrontPage(articles) : null;

    content = (
      <div className="flex min-h-screen">
        {user ? (
          <SourcePanel
            isOpen={showSourcePanel}
            onToggle={handleSourcePanelToggle}
            selectedSources={selectedSourceIds}
            onSourcesChange={handleSourcesChange}
          />
        ) : (
          <GuestPanel
            isOpen={showSourcePanel}
            onToggle={handleSourcePanelToggle}
            onSignUp={() => openAuth(true)}
            onSignIn={() => openAuth(false)}
          />
        )}

        <div className="flex-1 min-w-0">
          {header}

          <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-10">
            <div className="flex items-end justify-between gap-4 mb-4">
              <div className="min-w-0">
                <p className="dateline">{todayLabel}</p>
                <h1 className="headline mt-1 text-3xl sm:text-4xl font-semibold leading-tight truncate">
                  {searchQuery ? (
                    <>
                      Results for <span className="italic">“{searchQuery}”</span>
                    </>
                  ) : !filterName ? (
                    FEED_TITLES[activeMode]
                  ) : activeMode === 'latest' ? (
                    filterName
                  ) : (
                    `${FEED_TITLES[activeMode]}: ${filterName}`
                  )}
                </h1>
              </div>
              <div className="flex items-center gap-4 pb-1.5 flex-shrink-0" aria-live="polite">
                <p className="hidden sm:block text-sm text-muted tabular-nums">
                  {loading ? (
                    'Loading…'
                  ) : total != null ? (
                    <>
                      {total.toLocaleString()} {searchQuery ? 'found' : 'stories'}
                      {activeMode === 'latest' && selectedSourceIds.length > 0 && (
                        <>
                          {' '}
                          · {selectedSourceIds.length} source{selectedSourceIds.length === 1 ? '' : 's'}
                        </>
                      )}
                    </>
                  ) : null}
                </p>
                {(selectedSourceIds.length > 0 || selectedCategory !== 'all' || selectedTool || searchQuery) && !loading && (
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setSelectedTool(null);
                      setSearchQuery('');
                      if (selectedSourceIds.length) {
                        setSelectedSourceIds([]);
                        api.updateSourcePreferences({ selectedSources: [], sourceFilterMode: 'custom' }).catch(() => {});
                      }
                    }}
                    className="text-sm font-medium text-brand-soft hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            {!searchQuery && (
              <div className="mb-3">
                <FeedTabs mode={feedMode} onChange={handleFeedModeChange} />
              </div>
            )}
            <FilterBar selectedCategory={selectedCategory} onCategoryChange={handleCategoryChange} />
            {!searchQuery && <ToolBar selectedTool={selectedTool} onToolChange={handleToolChange} />}

            {activeMode === 'foryou' && !personalized && !loading && (
              <div className="mt-6 rounded-xl border border-line bg-surface px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                <p className="flex-1 text-sm text-muted">
                  <span className="font-semibold text-fg">Make this feed yours.</span> For You learns from the sources you
                  follow and the stories you upvote or save. Until then, here is what testers are reading.
                </p>
                <button onClick={() => navigate('sources')} className="btn-secondary px-4 whitespace-nowrap">
                  Follow sources
                </button>
              </div>
            )}

            <div className="mt-8">
            {error && articles.length === 0 && !loading ? (
              <EmptyState
                icon="alert"
                title="Something went wrong"
                description={error}
                action={
                  <button onClick={retry} className="btn-primary">
                    <RefreshCw size={16} /> Try again
                  </button>
                }
              />
            ) : showSkeletons ? (
              <div className={GRID}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <ArticleCardSkeleton key={i} />
                ))}
              </div>
            ) : articles.length === 0 ? (
              <EmptyState
                icon="search"
                title="No articles found"
                description={
                  searchQuery
                    ? `Nothing matched “${searchQuery}”. Try a different keyword or category.`
                    : 'Try another category or adjust the sources in your panel.'
                }
              />
            ) : (
              <>
                <div className={`transition-opacity ${showReloadingOverlay ? 'opacity-50 pointer-events-none' : ''}`}>
                  {front && (
                    <>
                      <section className="grid lg:grid-cols-12 gap-8 lg:gap-10" aria-label="Top stories">
                        <div className="lg:col-span-7 xl:col-span-8">
                          <ArticleCard
                            variant="lead"
                            onToolSelect={handleToolChange}
                            article={front.lead}
                            currentUser={user}
                            onArticleUpdate={handleArticleUpdate}
                          />
                        </div>
                        <aside className="lg:col-span-5 xl:col-span-4 lg:border-l lg:border-line lg:pl-10">
                          <p className="dateline pb-1 border-b border-fg/80 text-fg">Also today</p>
                          <div className="divide-y divide-line">
                            {front.side.map((article) => (
                              <ArticleCard
                                key={article.id}
                                variant="compact"
                                article={article}
                                currentUser={user}
                                onArticleUpdate={handleArticleUpdate}
                              />
                            ))}
                          </div>
                        </aside>
                      </section>
                      {!user && (
                        <section className="mt-12 rounded-xl border border-line bg-surface px-6 py-7 sm:px-10 sm:py-8 flex flex-col md:flex-row md:items-center gap-5 md:gap-10">
                          <div className="flex-1">
                            <p className="kicker mb-2">Free for testers</p>
                            <h2 className="headline text-2xl sm:text-[28px] font-semibold leading-tight">
                              The best QA writing from 30+ blogs, every morning.
                            </h2>
                            <p className="mt-2 text-sm text-muted max-w-xl">
                              Create an account to read stories, save a reading list, pick the sources you follow and get
                              the Morning Brief email.
                            </p>
                          </div>
                          <div className="flex gap-3 flex-shrink-0">
                            <button onClick={() => openAuth(true)} className="btn-primary px-5">
                              Create free account
                            </button>
                            <button onClick={() => openAuth(false)} className="btn-secondary px-5">
                              Sign in
                            </button>
                          </div>
                        </section>
                      )}
                      <MorningBriefPromo user={user} />
                      <h2 className="section-title mt-14 mb-6">More stories</h2>
                    </>
                  )}

                  <div className={GRID}>
                    {(front ? front.rest : articles).map((article, i) => (
                      <Fragment key={article.id}>
                        {i === PROMO.feedSlot && !searchQuery && <PromoCard />}
                        {i === BOOKSHELF_SLOT && !searchQuery && <BookshelfCard onOpen={() => navigate('books')} />}
                        <ArticleCard
                          article={article}
                          currentUser={user}
                          onArticleUpdate={handleArticleUpdate}
                          onToolSelect={handleToolChange}
                        />
                      </Fragment>
                    ))}
                  </div>
                </div>

                <div ref={sentinelRef} aria-hidden="true" className="h-px" />

                {loadingMore && (
                  <div className="flex justify-center py-10">
                    <Spinner size={28} />
                  </div>
                )}

                {error && articles.length > 0 && (
                  <div className="flex flex-col items-center gap-3 py-10">
                    <p className="text-sm text-muted">{error}</p>
                    <button onClick={retry} className="btn-secondary btn-sm">
                      <RefreshCw size={14} /> Retry
                    </button>
                  </div>
                )}

                {!hasMore && !loadingMore && !error && (
                  <div className="py-12">
                    <p className="text-center dateline">— You’re all caught up —</p>
                    <LegalLinks className="mt-4" />
                  </div>
                )}
              </>
            )}
            </div>
          </main>

          <SubmitArticle
            isOpen={showSubmitModal}
            onClose={() => setShowSubmitModal(false)}
            currentUser={user}
            onSuccess={() => toast.success('Thanks! Your article was submitted for review.')}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      {content}
      {!LEGAL_VIEWS.has(view) && <PromoSlideIn />}
      <AuthDialog
        open={Boolean(authDialog)}
        reason={authDialog?.reason}
        signup={authDialog?.signup ?? true}
        onClose={closeAuth}
        onLogin={handleLogin}
        onShowTerms={() => {
          closeAuth();
          navigate('terms');
        }}
        onShowPrivacy={() => {
          closeAuth();
          navigate('privacy');
        }}
      />
      <Toaster />
    </div>
  );
}

export default App;
