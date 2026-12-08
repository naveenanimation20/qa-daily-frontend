import { useEffect, useState, useSyncExternalStore } from 'react';
import { Bookmark } from 'lucide-react';
import bookmarkStore from '../utils/bookmarkStore';
import toast from '../utils/toast';
import { requireAuth } from '../utils/authPrompt';

export default function BookmarkButton({ articleId, onBookmarkChange, variant = 'icon' }) {
  const isBookmarked = useSyncExternalStore(bookmarkStore.subscribe, () => bookmarkStore.has(articleId));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    bookmarkStore.load();
  }, []);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy || !requireAuth('bookmark')) return;
    setBusy(true);
    try {
      const now = await bookmarkStore.toggle(articleId);
      onBookmarkChange?.(now);
      toast.success(now ? 'Saved to bookmarks' : 'Removed from bookmarks', 2000);
    } catch {
      toast.error('Could not update bookmark. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const label = isBookmarked ? 'Remove bookmark' : 'Bookmark';

  if (variant === 'full') {
    return (
      <button
        onClick={toggle}
        disabled={busy}
        aria-pressed={isBookmarked}
        className={`btn w-full border ${
          isBookmarked
            ? 'bg-brand-tint border-brand/40 text-brand-soft hover:bg-brand/15'
            : 'bg-elevated border-line text-fg hover:bg-raised'
        }`}
      >
        <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
        {isBookmarked ? 'Bookmarked' : 'Bookmark'}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-pressed={isBookmarked}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-50 ${
        isBookmarked ? 'text-brand-soft bg-brand-tint hover:bg-brand/15' : 'text-muted hover:text-brand-soft hover:bg-brand-tint'
      }`}
    >
      <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
    </button>
  );
}
