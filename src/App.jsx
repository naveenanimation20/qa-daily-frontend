import React, { useState, useEffect, useCallback } from 'react';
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

  // Infinite scroll state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // ✅ FIXED: Source panel state - start with empty array (means "all sources")
  const [showSourcePanel, setShowSourcePanel] = useState(true);
  const [selectedSourceIds, setSelectedSourceIds] = useState([]); // Empty = all sources
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);

  // Check URL on mount
  useEffect(() => {
    const path = window.location.pathname;
    const search = window.location.search;
    
    if (path.includes('verify-email') || search.includes('token=')) {
      setIsVerifyEmailPage(true);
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

  // ✅ FIXED: Load preferences with proper string handling
  const loadUserPreferences = async () => {
    try {
      console.log('📥 Loading user preferences...');
      const prefs = await api.getUserPreferences();
      
      console.log('✅ Preferences loaded:', prefs);
      
      if (prefs.preferences?.selectedSources && prefs.preferences.selectedSources.length > 0) {
        // ✅ FIX: Ensure all source IDs are strings
        const stringSourceIds = prefs.preferences.selectedSources.map(id => String(id));
        console.log(`📌 Setting ${stringSourceIds.length} selected sources from preferences`);
        setSelectedSourceIds(stringSourceIds);
      } else {
        // ✅ CHANGED: Start with EMPTY array (means "show all sources")
        console.log('📌 No saved preferences - starting with empty selection (all sources)');
        setSelectedSourceIds([]);
      }
      
      setPreferencesLoaded(true);
    } catch (error) {
      console.error('❌ Error loading preferences:', error);
      // ✅ On error, default to empty (show all)
      setSelectedSourceIds([]);
      setPreferencesLoaded(true);
    }
  };

  // ✅ FIXED: Handle source changes with string conversion
  const handleSourcesChange = (newSourceIds) => {
    // ✅ FIX: Ensure all IDs are strings
    const stringSourceIds = newSourceIds.map(id => String(id));
    console.log(`🔄 Source selection changed: ${stringSourceIds.length} sources selected`);
    setSelectedSourceIds(stringSourceIds);
    setPage(1);
    setHasMore(true);
  };

  // ✅ FIXED: Fetch articles with proper source filtering
  const fetchArticles = useCallback(async (pageNum = 1, reset = false) => {
    if (!user || !preferencesLoaded) {
      console.log('⏸️ Waiting for user and preferences...');
      return;
    }
    
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      
      console.log('🔍 Fetching articles with:', {
        page: pageNum,
        selectedSourceIdsCount: selectedSourceIds.length,
        category: selectedCategory,
        search: searchQuery
      });
      
      const response = await api.getLatestArticles({
        page: pageNum,
        limit: 30,
        search: searchQuery,
        category: selectedCategory,
        source: selectedSource,
        // ✅ FIX: Only send sourceIds if user has made selections
        // Empty array = show all sources
        sourceIds: selectedSourceIds.length > 0 ? selectedSourceIds : undefined
      });
      
      console.log(`✅ Fetched ${response.articles.length} articles`);
      
      const deduplicatedNewArticles = deduplicateArticles(response.articles, {
        byUrl: true,
        byNormalizedUrl: true,
        byTitle: false
      });
      
      if (reset || pageNum === 1) {
        setArticles(deduplicatedNewArticles);
      } else {
        const combined = [...articles, ...deduplicatedNewArticles];
        const uniqueCombined = deduplicateArticles(combined, {
          byUrl: true,
          byNormalizedUrl: true
        });
        setArticles(uniqueCombined);
      }
      
      setHasMore(response.pagination.hasMore);
      setError(null);
    } catch (err) {
      console.error('❌ Error fetching articles:', err);
      setError('Failed to load articles');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [user, preferencesLoaded, searchQuery, selectedCategory, selectedSource, selectedSourceIds, articles]);

  // Fetch articles when dependencies change
  useEffect(() => {
    if (user && preferencesLoaded) {
      console.log('🚀 Triggering article fetch...');
      setPage(1);
      fetchArticles(1, true);
    }
  }, [user, preferencesLoaded, selectedCategory, searchQuery, selectedSource, selectedSourceIds]);

  // Infinite scroll
  useEffect(() => {
    if (!user || showProfile || showSources) return;
    
    const handleScroll = () => {
      if (loadingMore || !hasMore || loading) return;

      const scrollHeight = document.documentElement.scrollHeight;
      const scrollTop = document.documentElement.scrollTop;
      const clientHeight = document.documentElement.clientHeight;

      if (scrollTop + clientHeight >= scrollHeight - 500) {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchArticles(nextPage);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [user, showProfile, showSources, loadingMore, hasMore, loading, page, fetchArticles]);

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
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setSelectedSource(null);
    setPage(1);
    setHasMore(true);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSelectedSource(null);
    setPage(1);
    setHasMore(true);
  };

  const handleSubmitSuccess = () => {
    setSuccessMessage('Article submitted successfully! 🎉');
    setTimeout(() => setSuccessMessage(''), 3000);
    setPage(1);
    fetchArticles(1, true);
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

  // Show login page
  if (!user) {
    return <Login onLogin={handleLogin} />;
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
              onToggle={() => setShowSourcePanel(!showSourcePanel)}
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