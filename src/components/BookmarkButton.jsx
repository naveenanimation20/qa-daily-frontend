import { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import api from '../services/api';

export default function BookmarkButton({ articleId, onBookmarkChange }) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkBookmarkStatus();
  }, [articleId]);

  const checkBookmarkStatus = async () => {
    try {
      const response = await api.getBookmarks();
      const bookmarked = response.bookmarks?.some(b => b.id === articleId);
      setIsBookmarked(bookmarked);
    } catch (error) {
      console.error('Error checking bookmark:', error);
    }
  };

  const toggleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (loading) return;
    
    setLoading(true);
    const oldState = isBookmarked;
    
    setIsBookmarked(!isBookmarked);
    
    try {
      if (isBookmarked) {
        await api.unbookmarkArticle(articleId);
      } else {
        await api.bookmarkArticle(articleId);
      }
      
      if (onBookmarkChange) {
        onBookmarkChange(!isBookmarked);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      setIsBookmarked(oldState);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleBookmark}
      disabled={loading}
      className={`p-2 rounded-lg transition-all ${
        isBookmarked
          ? 'text-[#667eea] bg-[#667eea]/10 hover:bg-[#667eea]/20'
          : 'text-[#7D8590] hover:text-[#667eea] hover:bg-[#667eea]/5'
      } disabled:opacity-50`}
      title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
    >
      <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
    </button>
  );
}