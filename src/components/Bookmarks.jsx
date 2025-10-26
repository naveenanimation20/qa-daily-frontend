import { useState, useEffect } from 'react';
import { ArrowLeft, Bookmark as BookmarkIcon } from 'lucide-react';
import ArticleCard from './ArticleCard';
import api from '../services/api';

export default function Bookmarks({ onBack, currentUser }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const response = await api.getBookmarks();
      setBookmarks(response.bookmarks || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching bookmarks:', err);
      setError('Failed to load bookmarks');
    } finally {
      setLoading(false);
    }
  };

  const handleBookmarkChange = (articleId, isBookmarked) => {
    if (!isBookmarked) {
      // Remove from list
      setBookmarks(prev => prev.filter(a => a.id !== articleId));
    }
  };

  return (
    <div className="min-h-screen bg-[#0E1217]">
      {/* Header */}
      <div className="bg-[#161B22] border-b border-[#30363D] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 hover:bg-[#21262D] rounded-lg transition-colors"
            >
              <ArrowLeft size={20} className="text-[#7D8590]" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center">
                <BookmarkIcon size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#E1E7EF]">My Bookmarks</h1>
                <p className="text-sm text-[#7D8590]">
                  {bookmarks.length} {bookmarks.length === 1 ? 'article' : 'articles'} saved
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#667eea]"></div>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
            <p className="text-red-400">{error}</p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-2xl font-semibold text-[#E1E7EF] mb-2">
              No bookmarks yet
            </h2>
            <p className="text-[#7D8590] mb-6">
              Start bookmarking articles to read them later
            </p>
            <button
              onClick={onBack}
              className="px-6 py-3 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-[#667eea]/40 transition-all"
            >
              Browse Articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-6">
            {bookmarks.map((article) => (
                <ArticleCard
                key={article.id}
                article={article}
                currentUser={currentUser}
                onArticleUpdate={(updatedArticle) => {
                    // Update the bookmark list with new comment/vote counts
                    setBookmarks(prev => 
                    prev.map(a => 
                        a.id === updatedArticle.id ? updatedArticle : a
                    )
                    );
                }}
                onBookmarkChange={(isBookmarked) => handleBookmarkChange(article.id, isBookmarked)}
                />
            ))}
            </div>
        )}
      </div>
    </div>
  );
}