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
import SourcePanel from './components/SourcePanel'; // 🆕 NEW IMPORT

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

  // NEW: Check if we're on the verify-email page
  const [isVerifyEmailPage, setIsVerifyEmailPage] = useState(false);

  // Infinite scroll state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // 🆕 NEW: Source panel state
  const [showSourcePanel, setShowSourcePanel] = useState(true); // Show by default on desktop
  const [selectedSourceIds, setSelectedSourceIds] = useState([]); // Array of selected source IDs
  const [preferencesLoaded, setPreferencesLoaded] = useState(false); // ✅ NEW: Track if preferences are loaded

  // Check URL on mount to see if it's the verify-email page
  useEffect(() => {
    const path = window.location.pathname;
    const search = window.location.search;
    
    if (path.includes('verify-email') || search.includes('token=')) {
      setIsVerifyEmailPage(true);
      setLoading(false);
      return;
    }
  }, []);

  // Check if user is already logged in
  useEffect(() => {
    if (isVerifyEmailPage) return;
    
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    setLoading(false);
  }, [isVerifyEmailPage]);

  // 🆕 NEW: Load user preferences including selected sources
  useEffect(() => {
    if (user && !preferencesLoaded) {
      loadUserPreferences();
    }
  }, [user, preferencesLoaded]);

  // 🆕 NEW: Load user's source preferences
  const loadUserPreferences = async () => {
    try {
      console.log('📥 Loading user preferences...');
      const prefs = await api.getUserPreferences();
      
      console.log('✅ Preferences loaded:', prefs);
      
      if (prefs.preferences?.selectedSources && prefs.preferences.selectedSources.length > 0) {
        // ✅ FIX: Ensure all source IDs are integers
        const intSourceIds = prefs.preferences.selectedSources.map(id => parseInt(id, 10));
        console.log(`📌 Setting ${intSourceIds.length} selected sources (as integers)`);
        setSelectedSourceIds(intSourceIds);
      } else {
        // ✅ FIXED: Default to empty array (show all sources)
        console.log('📌 No saved preferences, loading all sources as default');
        try {
          const sources = await api.getAllSources();
          // ✅ FIX: Ensure all source IDs are integers
          const allIds = sources.sources.map(s => parseInt(s.id, 10));
          console.log(`✅ Loaded ${allIds.length} sources as default (as integers)`);
          setSelectedSourceIds(allIds);
        } catch (err) {
          console.error('❌ Error loading default sources:', err);
          setSelectedSourceIds([]); // Empty array = show all
        }
      }
      
      setPreferencesLoaded(true);
    } catch (error) {
      console.error('❌ Error loading preferences:', error);
      // ✅ FIXED: On error, load all sources
      try {
        const sources = await api.getAllSources();
        // ✅ FIX: Ensure all source IDs are integers
        const allIds = sources.sources.map(s => parseInt(s.id, 10));
        setSelectedSourceIds(allIds);
      } catch (err) {
        console.error('❌ Error loading sources on fallback:', err);
        setSelectedSourceIds([]);
      }
      setPreferencesLoaded(true);
    }
  };

  // 🆕 NEW: Handle source selection changes
  const handleSourcesChange = (newSourceIds) => {
    // ✅ FIX: Ensure all IDs are integers
    const intSourceIds = newSourceIds.map(id => parseInt(id, 10));
    console.log(`🔄 Source selection changed: ${intSourceIds.length} sources selected (as integers)`);
    setSelectedSourceIds(intSourceIds);
    setPage(1);
    setHasMore(true);
    // Articles will be re-fetched via useEffect
  };

  // 📄 UPDATED: Fetch articles with source filtering
  const fetchArticles = useCallback(async (pageNum = 1, reset = false) => {
    // ✅ FIXED: Wait for preferences to load before fetching
    if (!user || !preferencesLoaded) {
      console.log('⏸️ Waiting for user and preferences to load...');
      return;
    }
    
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      
      // ✅ IMPROVED: Better logging
      console.log('🔍 Fetching articles with:', {
        page: pageNum,
        selectedSourceIds: selectedSourceIds.length,
        category: selectedCategory,
        search: searchQuery,
        source: selectedSource
      });
      
      const response = await api.getLatestArticles({
        page: pageNum,
        limit: 30,
        search: searchQuery,
        category: selectedCategory,
        source: selectedSource,
        sourceIds: selectedSourceIds.length > 0 ? selectedSourceIds : undefined // 🆕 NEW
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
  }, [user, preferencesLoaded, searchQuery, selectedCategory, selectedSource, selectedSourceIds, articles]); // 🆕 Added preferencesLoaded

  // 📄 UPDATED: Initial fetch includes selectedSourceIds and waits for preferences
  useEffect(() => {
    // ✅ FIXED: Only fetch when preferences are loaded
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

  // Filter articles by category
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
    setPreferencesLoaded(false); // ✅ Reset preferences loaded state
    setSelectedSourceIds([]); // ✅ Clear selected sources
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
    console.log('🔥 Updating user profile in App.jsx:', updatedUserData);
    setUser(updatedUserData);
    localStorage.setItem('user', JSON.stringify(updatedUserData));
    console.log('✅ User profile updated successfully');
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
    
    console.log('✅ Article updated:', updatedArticle);
  };

  // Show verify email page
  if (isVerifyEmailPage) {
    return <VerifyEmail onVerified={handleLogin} />;
  }

  // Show login page
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // ✅ IMPROVED: Show loading while preferences are being loaded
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

  // 📄 UPDATED: Main return with source panel integration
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
          {/* 🆕 NEW: Main layout with source panel */}
          <div className="flex">
            {/* 🆕 NEW: Source Panel */}
            <SourcePanel
              isOpen={showSourcePanel}
              onToggle={() => setShowSourcePanel(!showSourcePanel)}
              selectedSources={selectedSourceIds}
              onSourcesChange={handleSourcesChange}
            />

            {/* Main Content Area */}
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
                    {selectedSourceIds.length > 0 && selectedSourceIds.length < 50 && (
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
                    <p className="text-[#7D8590] mb-4">
                      {selectedSourceIds.length === 0 
                        ? 'Select some sources from the sidebar to see articles'
                        : 'Try adjusting your search or category filter'}
                    </p>
                    {selectedSourceIds.length === 0 && (
                      <button
                        onClick={() => setShowSourcePanel(true)}
                        className="mt-4 px-6 py-2 bg-[#667eea] text-white rounded-lg hover:bg-[#5568d3] transition-colors"
                      >
                        Select Sources
                      </button>
                    )}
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