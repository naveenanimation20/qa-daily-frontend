import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import FilterBar from './components/FilterBar';
import ArticleCard from './components/ArticleCard';
import Loading from './components/Loading';
import Login from './components/Login';
import SubmitArticle from './components/SubmitArticle';
import api from './services/api';
import Profile from './components/Profile';
import { deduplicateArticles } from './utils/deduplicationUtils'; // ✅ NEW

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
  
  // Infinite scroll state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    setLoading(false);
  }, []);

  // Fetch articles
  const fetchArticles = useCallback(async (pageNum = 1, reset = false) => {
    if (!user) return;
    
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      
      const response = await api.getLatestArticles({
        page: pageNum,
        limit: 30,
        search: searchQuery,
        category: selectedCategory
      });
      
      // ✅ NEW: Deduplicate articles before setting state
      const deduplicatedNewArticles = deduplicateArticles(response.articles, {
        byUrl: true,
        byNormalizedUrl: true,
        byTitle: false  // Set to true for stricter deduplication
      });
      
      if (reset || pageNum === 1) {
        setArticles(deduplicatedNewArticles);
      } else {
        // ✅ When loading more, deduplicate against existing articles too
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
      setError('Failed to load articles');
      console.error('Error fetching articles:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [user, searchQuery, selectedCategory, articles]);

  // Initial fetch when user logs in
  useEffect(() => {
    if (user) {
      setPage(1);
      fetchArticles(1, true);
    }
  }, [user, selectedCategory, searchQuery]);

  // Infinite scroll
  useEffect(() => {
    if (!user || showProfile) return;
    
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
  }, [user, showProfile, loadingMore, hasMore, loading, page, fetchArticles]);

  // Filter articles by category
  useEffect(() => {
    setFilteredArticles(articles);
  }, [articles]);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setArticles([]);
    setShowProfile(false);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setPage(1);
    setHasMore(true);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setPage(1);
    setHasMore(true);
  };

  const handleSubmitSuccess = () => {
    setSuccessMessage('Article submitted successfully! 🎉');
    setTimeout(() => setSuccessMessage(''), 3000);
    setPage(1);
    fetchArticles(1, true);
  };

  // Handle profile update
  const handleProfileUpdate = (updatedUserData) => {
    console.log('📥 Updating user profile in App.jsx:', updatedUserData);
    setUser(updatedUserData);
    localStorage.setItem('user', JSON.stringify(updatedUserData));
    console.log('✅ User profile updated successfully');
  };

  // Handle article update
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

  // Show login page if not authenticated
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // Show loading
  if (loading && articles.length === 0 && !showProfile) {
    return (
      <div className="min-h-screen bg-[#0E1217] flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E1217]">
      {/* Show Profile Page */}
      {showProfile ? (
        <Profile 
          onBack={() => setShowProfile(false)} 
          onLogout={handleLogout}
          onProfileUpdate={handleProfileUpdate}
        />
      ) : (
        <>
          {/* Articles View */}
          <Header 
            user={user} 
            onLogout={handleLogout}
            onSearch={handleSearch}
            onSubmitClick={() => setShowSubmitModal(true)}
            onProfileClick={() => setShowProfile(true)}
          />
          
          {/* Success Message */}
          {successMessage && (
            <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce">
              {successMessage}
            </div>
          )}

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Filter Bar */}
            <div className="mb-6">
              <FilterBar 
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategoryChange}
              />
            </div>

            {/* Articles Count */}
            <div className="mb-4">
              <p className="text-[#7D8590] text-sm">
                Showing {filteredArticles.length} {filteredArticles.length === 1 ? 'article' : 'articles'}
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
                <p className="text-red-400">{error}</p>
              </div>
            )}

            {/* Articles Grid */}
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

                {/* Loading More */}
                {loadingMore && (
                  <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#667eea]"></div>
                  </div>
                )}

                {/* End Message */}
                {!hasMore && articles.length > 0 && !loading && (
                  <div className="text-center py-8 text-[#7D8590]">
                    <p>You've reached the end! 🎉</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Submit Modal */}
          <SubmitArticle
            isOpen={showSubmitModal}
            onClose={() => setShowSubmitModal(false)}
            onSuccess={handleSubmitSuccess}
          />
        </>
      )}
    </div>
  );
}

export default App;