import { useEffect, useState } from 'react';
import { Bookmark as BookmarkIcon, RefreshCw } from 'lucide-react';
import ArticleCard from './ArticleCard';
import ArticleCardSkeleton from './ArticleCardSkeleton';
import PageHeader from './ui/PageHeader';
import EmptyState from './ui/EmptyState';
import api from '../services/api';
import bookmarkStore from '../utils/bookmarkStore';

const GRID = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4 sm:gap-5';

export default function Bookmarks({ onBack, currentUser }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const response = await api.getBookmarks();
      setBookmarks(response.bookmarks || []);
      setError(null);
      bookmarkStore.load(true);
    } catch {
      setError('Failed to load bookmarks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <PageHeader
        onBack={onBack}
        title="Bookmarks"
        subtitle={loading ? 'Loading…' : `${bookmarks.length} ${bookmarks.length === 1 ? 'article' : 'articles'} saved`}
        icon={
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand to-brand-2 flex items-center justify-center shadow-glow">
            <BookmarkIcon size={18} className="text-white" />
          </div>
        }
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className={GRID}>
            {Array.from({ length: 4 }).map((_, i) => (
              <ArticleCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon="⚠️"
            title={error}
            action={
              <button onClick={fetchBookmarks} className="btn-primary">
                <RefreshCw size={16} /> Try again
              </button>
            }
          />
        ) : bookmarks.length === 0 ? (
          <EmptyState
            icon="📚"
            title="No bookmarks yet"
            description="Tap the bookmark icon on any article to save it here for later."
            action={
              <button onClick={onBack} className="btn-primary">
                Browse articles
              </button>
            }
          />
        ) : (
          <div className={GRID}>
            {bookmarks.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                currentUser={currentUser}
                onArticleUpdate={(updated) =>
                  setBookmarks((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)))
                }
                onBookmarkChange={(isBookmarked) => {
                  if (!isBookmarked) setBookmarks((prev) => prev.filter((a) => a.id !== article.id));
                }}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
