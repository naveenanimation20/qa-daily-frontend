import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import ArticleCard from './components/ArticleCard';
import Loading from './components/Loading';
import Login from './components/login';
import SubmitArticle from './components/SubmitArticle';
import api from './services/api';
import Profile from './components/Profile';
import { deduplicateArticles } from './utils/deduplicationUtils';
import Bookmarks from './components/Bookmarks';
import Sources from './components/Sources';
import SourceDetail from './components/SourceDetail';
import VerifyEmail from './components/VerifyEmail';
import SourcePanel from './components/SourcePanel';
import Terms from './components/Terms';
import Privacy from './components/Privacy';
import ResetPassword from './components/ResetPassword';


function App() {
  const [user, setUser] = useState(null);
  const [articles, setArticles] = useState([]);
  const [filteredArticles, setFilteredArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showProfile, setShowProfile] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [selectedSource, setSelectedSource] = useState(null);
  const [showSourceDetail, setShowSourceDetail] = useState(false);
  const [isVerifyEmailPage, setIsVerifyEmailPage] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [isResetPasswordPage, setIsResetPasswordPage] = useState(false);



  // Infinite scroll state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Source panel state
  const [showSourcePanel, setShowSourcePanel] = useState(true);
  const [selectedSourceIds, setSelectedSourceIds] = useState([]);
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  // ✅ Refs to prevent stale closures and race conditions
  const isFetchingRef = useRef(false);
  const pageRef = useRef(1);
  const lastScrollTime = useRef(0);
  const fetchArticlesRef = useRef(null);

  // Keep page ref synchronized
  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  // Update the useEffect
useEffect(() => {
  const path = window.location.pathname;
  
  if (path.includes('verify-email')) {
    setIsVerifyEmailPage(true);
    setLoading(false);
    return;
  }
  
  // ✅ Add reset password check
  if (path.includes('reset-password')) {
    setIsResetPasswordPage(true);
    setLoading(false);
    return;
  }
}, []);

  // Check if user is logged in
  useEffect(() => {
    if (isVerifyEmailPage) return;
    
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    setLoading(false);
  }, [isVerifyEmailPage]);

  // Load user preferences
  useEffect(() => {
    if (user && !preferencesLoaded) {
      loadUserPreferences();
    }
  }, [user, preferencesLoaded]);

  const loadUserPreferences = async () => {
    try {
      console.log('📥 Loading user preferences...');
      const prefs = await api.getUserPreferences();
      
      console.log('✅ Preferences loaded:', prefs);
      
      if (prefs.preferences?.selectedSources && prefs.preferences.selectedSources.length > 0) {
        const stringSourceIds = prefs.preferences.selectedSources.map(id => String(id));
        console.log(`📌 Setting ${stringSourceIds.length} selected sources from preferences`);
        setSelectedSourceIds(stringSourceIds);
      } else {
        console.log('📌 No saved preferences - starting with empty selection (all sources)');
        setSelectedSourceIds([]);
      }
      
      setPreferencesLoaded(true);
    } catch (error) {
      console.error('❌ Error loading preferences:', error);
      setSelectedSourceIds([]);
      setPreferencesLoaded(true);
    }
  };

  const handleSourcePanelToggle = useCallback(() => {
    setShowSourcePanel(prev => !prev);
  }, []);

  const handleSourcesChange = useCallback((newSourceIds) => {
    console.log('🔧 handleSourcesChange called with:', newSourceIds.length, 'sources');
    const stringSourceIds = newSourceIds.map(id => String(id));
    setSelectedSourceIds(stringSourceIds);
    setPage(1);
    pageRef.current = 1;
    setHasMore(true);
  }, []);

  
  const fetchArticles = useCallback(async (pageNum = 1, reset = false) => {
    if (!user || !preferencesLoaded) {
      console.log('⏸️ Waiting for user and preferences...');
      isFetchingRef.current = false; // ✅ Reset if can't proceed
      return;
    }
    
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      
      console.log('🔡 Fetching articles with:', {
        page: pageNum,
        selectedSourceIdsCount: selectedSourceIds.length,
        category: selectedCategory,
        search: searchQuery,
        timestamp: new Date().toISOString()
      });
      
      const response = await api.getLatestArticles({
        page: pageNum,
        limit: 30,
        search: searchQuery,
        category: selectedCategory,
        source: selectedSource,
        sourceIds: selectedSourceIds.length > 0 ? selectedSourceIds : undefined
      });
      
      console.log(`✅ Fetched ${response.articles.length} articles for page ${pageNum}`);
      
      const deduplicatedNewArticles = deduplicateArticles(response.articles, {
        byUrl: true,
        byNormalizedUrl: true,
        byTitle: false
      });
      
      console.log(`🔍 After dedup: ${deduplicatedNewArticles.length} articles`);
      
      if (reset || pageNum === 1) {
        console.log('🔄 Resetting articles array');
        setArticles(deduplicatedNewArticles);
      } else {
        setArticles(prevArticles => {
          console.log(`➕ Adding ${deduplicatedNewArticles.length} to existing ${prevArticles.length}`);
          const combined = [...prevArticles, ...deduplicatedNewArticles];
          const finalDeduped = deduplicateArticles(combined, {
            byUrl: true,
            byNormalizedUrl: true
          });
          console.log(`✅ Final count: ${finalDeduped.length}`);
          return finalDeduped;
        });
      }
      
      setHasMore(response.pagination.hasMore);
      setError(null);
    } catch (err) {
      console.error('❌ Error fetching articles:', err);
      setError('Failed to load articles');
    } finally {
      setLoading(false);
      setLoadingMore(false);
      isFetchingRef.current = false; // ✅ Always reset flag
    }
  }, [user, preferencesLoaded, searchQuery, selectedCategory, selectedSource, selectedSourceIds]);

  // ✅ Update fetchArticlesRef whenever fetchArticles changes
  useEffect(() => {
    fetchArticlesRef.current = fetchArticles;
  }, [fetchArticles]);

  // ✅ Trigger fetch on filter changes
  useEffect(() => {
    if (user && preferencesLoaded) {
      console.log('🚀 Triggering article fetch from filter change...');
      
      // ✅ Set flag BEFORE calling fetch
      isFetchingRef.current = true;
      
      setPage(1);
      pageRef.current = 1;
      setHasMore(true);
      fetchArticlesRef.current(1, true);
    }
  }, [user, preferencesLoaded, selectedCategory, searchQuery, selectedSource, selectedSourceIds]);

  
  // ✅ ULTIMATE FIX: Set isFetchingRef IMMEDIATELY in scroll handler
  useEffect(() => {
    if (!user || showProfile || showSources) return;
    
    const handleScroll = () => {
      // ✅ Throttle: Only check every 200ms
      const now = Date.now();
      if (now - lastScrollTime.current < 200) return;
      lastScrollTime.current = now;
      
      // ✅ Check if already fetching or no more articles
      if (isFetchingRef.current || !hasMore) return;

      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = document.documentElement.scrollTop;
      const clientHeight = document.documentElement.clientHeight;

      if (scrollTop + clientHeight >= scrollHeight - 500) {
        console.log('📜 Scroll triggered, current page:', pageRef.current);
        
        // ✅ SET FLAG IMMEDIATELY to block subsequent scroll events
        isFetchingRef.current = true;
        
        // Increment page
        const nextPage = pageRef.current + 1;
        pageRef.current = nextPage;
        
        console.log('📄 Next page will be:', nextPage);
        
        // Update state
        setPage(nextPage);
        
        // Call fetch
        fetchArticlesRef.current(nextPage, false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [user, showProfile, showSources, hasMore]);

  // Filter articles
  useEffect(() => {
    setFilteredArticles(articles);
  }, [articles]);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsVerifyEmailPage(false);
    if (window.location.search.includes('token=')) {
      window.history.replaceState({}, document.title, '/');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setArticles([]);
    setShowProfile(false);
    setShowSources(false);
    setPreferencesLoaded(false);
    setSelectedSourceIds([]);
    pageRef.current = 1;
    setPage(1);
    isFetchingRef.current = false; // ✅ Reset flag
  };

  const handleSearch = (query) => {
  console.log('🔍 Search triggered:', query);
  
  // ✅ CRITICAL FIX: Only reset if query actually changed
  if (query === searchQuery) {
    console.log('⏸️ Search query unchanged, skipping reset');
    return;
  }
  
  setSearchQuery(query);
  setSelectedSource(null);
  setPage(1);
  pageRef.current = 1;
  setHasMore(true);
};

  const handleCategoryChange = (category) => {
    console.log('📁 Category changed to:', category);
    setSelectedCategory(category);
    setSelectedSource(null);
    setPage(1);
    pageRef.current = 1;
    setHasMore(true);
  };

  const handleSubmitSuccess = () => {
    setSuccessMessage('Article submitted successfully! 🎉');
    setTimeout(() => setSuccessMessage(''), 3000);
    
    // ✅ Set flag before fetch
    isFetchingRef.current = true;
    setPage(1);
    pageRef.current = 1;
    fetchArticlesRef.current(1, true);
  };

  const handleSourceSelect = (sourceName) => {
    console.log('Selected source:', sourceName);
    setSelectedSource(sourceName);
    setShowSourceDetail(true);
  };

  const handleProfileUpdate = (updatedUserData) => {
    console.log('🔥 Updating user profile:', updatedUserData);
    setUser(updatedUserData);
    localStorage.setItem('user', JSON.stringify(updatedUserData));
    console.log('✅ User profile updated');
  };

  const handleArticleUpdate = (updatedArticle) => {
    setArticles(prevArticles => 
      prevArticles.map(a => 
        a.id === updatedArticle.id ? { 
          ...a, 
          comment_count: updatedArticle.comment_count,
          upvotes: updatedArticle.upvotes,
          downvotes: updatedArticle.downvotes
        } : a
      )
    );
    
    setFilteredArticles(prevFiltered =>
      prevFiltered.map(a =>
        a.id === updatedArticle.id ? { 
          ...a, 
          comment_count: updatedArticle.comment_count,
          upvotes: updatedArticle.upvotes,
          downvotes: updatedArticle.downvotes
        } : a
      )
    );
  };

  // Show verify email page
  if (isVerifyEmailPage) {
    return <VerifyEmail onVerified={handleLogin} />;
  }

  // ✅ ADD THIS HERE - Show reset password page
if (isResetPasswordPage) {
  return <ResetPassword />;
}

  // Show Terms page
if (showTerms) {
  return <Terms onBack={() => setShowTerms(false)} />;
}

// Show Privacy page
if (showPrivacy) {
  return <Privacy onBack={() => setShowPrivacy(false)} />;
}

  // Show login page
if (!user) {
  return (
    <Login 
      onLogin={handleLogin}
      onShowTerms={() => setShowTerms(true)}
      onShowPrivacy={() => setShowPrivacy(true)}
    />
  );
}

  // Show loading
  if (loading && (articles.length === 0 || !preferencesLoaded) && !showProfile && !showSources) {
    return (
      <div className="min-h-screen bg-[#0E1217] flex items-center justify-center">
        <div className="text-center">
          <Loading />
          <p className="text-[#7D8590] mt-4 text-sm">
            {!preferencesLoaded ? 'Loading your preferences...' : 'Loading articles...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E1217]">
      {showSourceDetail && selectedSource ? (
        <SourceDetail
          sourceName={selectedSource}
          onBack={() => {
            setShowSourceDetail(false);
            setSelectedSource(null);
            setShowSources(true);
          }}
          currentUser={user}
          onArticleUpdate={handleArticleUpdate}
        />
      ) : 
      showSources ? (
        <Sources 
          onBack={() => setShowSources(false)}
          onSourceSelect={handleSourceSelect}
        />
      ) : 
      showBookmarks ? (
        <Bookmarks 
          onBack={() => setShowBookmarks(false)} 
          currentUser={user}
        />
      ) :
      showProfile ? (
        <Profile 
          onBack={() => setShowProfile(false)} 
          onLogout={handleLogout}
          onProfileUpdate={handleProfileUpdate}
        />
      ) : (
        <>
          <div className="flex">
            <SourcePanel
              isOpen={showSourcePanel}
              onToggle={handleSourcePanelToggle}
              selectedSources={selectedSourceIds}
              onSourcesChange={handleSourcesChange}
            />

            <div className="flex-1 min-w-0">
              <Header 
                user={user} 
                onLogout={handleLogout}
                onSearch={handleSearch}
                onSubmitClick={() => setShowSubmitModal(true)}
                onProfileClick={() => setShowProfile(true)}
                onBookmarksClick={() => setShowBookmarks(true)}
                onSourcesClick={() => setShowSources(true)}
              />
              
              {successMessage && (
                <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce">
                  {successMessage}
                </div>
              )}

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="mb-6">
                  <FilterBar 
                    selectedCategory={selectedCategory}
                    onCategoryChange={handleCategoryChange}
                  />
                </div>

                <div className="mb-4">
                  <p className="text-[#7D8590] text-sm">
                    Showing {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
                    {selectedSourceIds.length > 0 && (
                      <span className="ml-2">from {selectedSourceIds.length} selected sources</span>
                    )}
                  </p>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
                    <p className="text-red-400">{error}</p>
                  </div>
                )}

                {filteredArticles.length === 0 && !loading ? (
                  <div className="text-center py-20">
                    <div className="text-6xl mb-4">🔍</div>
                    <h2 className="text-2xl font-semibold text-[#E1E7EF] mb-2">
                      No articles found
                    </h2>
                    <p className="text-[#7D8590]">
                      Try adjusting your search or category filter
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-6">
                      {filteredArticles.map((article) => (
                        <ArticleCard 
                          key={article.id} 
                          article={article} 
                          currentUser={user}
                          onArticleUpdate={handleArticleUpdate}  
                        />
                      ))}
                    </div>

                    {loadingMore && (
                      <div className="flex justify-center items-center py-8">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#667eea]"></div>
                      </div>
                    )}

                    {!hasMore && articles.length > 0 && !loading && (
                      <div className="text-center py-8 text-[#7D8590]">
                        <p>You've reached the end! 🎉</p>
                      </div>
                    )}
                  </>
                )}
              </div>

              <SubmitArticle
                isOpen={showSubmitModal}
                onClose={() => setShowSubmitModal(false)}
                onSuccess={handleSubmitSuccess}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;