import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import Comment from './Comment';
import Avatar from './ui/Avatar';
import Spinner from './ui/Spinner';
import api from '../services/api';
import toast from '../utils/toast';
import useClickOutside from '../hooks/useClickOutside';

const MAX_CHARS = 1000;
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'top', label: 'Top' },
];

const asArray = (res) => (Array.isArray(res) ? res : res?.comments || []);

export default function CommentSection({ articleId, currentUser, commentCount = 0, onCommentCountChange }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef(null);
  const sortRef = useRef(null);

  const closeSort = useCallback(() => setShowSortMenu(false), []);
  useClickOutside(sortRef, closeSort, showSortMenu);

  const charsLeft = MAX_CHARS - newComment.length;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [newComment]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getComments(articleId, sortBy)
      .then((res) => !cancelled && setComments(asArray(res)))
      .catch(() => !cancelled && setComments([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [articleId, sortBy]);

  const bumpCount = (delta) => onCommentCountChange?.((c) => c + delta);

  const handleSubmitComment = async (e) => {
    e?.preventDefault();
    const content = newComment.trim();
    if (!content || charsLeft < 0) return;
    if (!currentUser) {
      toast.info('Log in to join the discussion');
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.createComment(articleId, content);
      setComments((prev) => [created, ...prev]);
      setNewComment('');
      setFocused(false);
      bumpCount(1);
    } catch {
      toast.error('Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentId, content) => {
    await api.createComment(articleId, content, parentId);
    bumpCount(1);
  };

  // Votes are optimistic in <Comment/>; just persist here (no full reload).
  const handleVote = (commentId, voteType) => api.voteOnComment(commentId, voteType);

  const handleEdit = (commentId, content) => api.editComment(commentId, content);

  const handleDeleteTopLevel = async (commentId) => {
    await api.deleteComment(commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    bumpCount(-1);
  };

  const handleDeleteReply = async (commentId) => {
    await api.deleteComment(commentId);
    bumpCount(-1);
  };

  const expanded = focused || newComment.length > 0;

  return (
    <section className="mt-6" aria-label="Comments">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-semibold text-fg">
          Discussion <span className="text-muted font-normal">({commentCount})</span>
        </h3>

        <div className="relative" ref={sortRef}>
          <button
            onClick={() => setShowSortMenu((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={showSortMenu}
            className="btn-ghost btn-sm"
          >
            {SORT_OPTIONS.find((o) => o.value === sortBy)?.label}
            <ChevronDown size={14} className={`transition-transform ${showSortMenu ? 'rotate-180' : ''}`} />
          </button>
          {showSortMenu && (
            <div className="menu right-0 mt-1" role="menu">
              {SORT_OPTIONS.map((o) => (
                <button
                  key={o.value}
                  role="menuitemradio"
                  aria-checked={sortBy === o.value}
                  onClick={() => {
                    setSortBy(o.value);
                    setShowSortMenu(false);
                  }}
                  className="menu-item justify-between"
                >
                  {o.label}
                  {sortBy === o.value && <Check size={14} className="text-brand-soft" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmitComment} className="flex gap-3 mb-6">
        <Avatar src={currentUser?.profile_image || currentUser?.avatar} name={currentUser?.name} size="md" />
        <div className="flex-1 min-w-0">
          <textarea
            ref={textareaRef}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmitComment(e);
            }}
            placeholder={currentUser ? 'Share your thoughts…' : 'Log in to comment'}
            disabled={!currentUser}
            rows={1}
            aria-label="Write a comment"
            className={`input resize-none overflow-hidden ${expanded ? 'min-h-[88px]' : 'min-h-[46px]'}`}
          />
          {expanded && (
            <div className="flex items-center justify-between mt-2 gap-3 animate-fade-in">
              <span
                className={`text-xs ${charsLeft < 0 ? 'text-red-400' : charsLeft < 100 ? 'text-amber-400' : 'text-subtle'}`}
              >
                {charsLeft >= 0 ? `${charsLeft} left · ⌘/Ctrl+Enter to post` : `${-charsLeft} over limit`}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    setNewComment('');
                    setFocused(false);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newComment.trim() || submitting || charsLeft < 0}
                  className="btn-primary btn-sm"
                >
                  {submitting ? 'Posting…' : 'Comment'}
                </button>
              </div>
            </div>
          )}
        </div>
      </form>

      {loading ? (
        <div className="flex justify-center py-8">
          <Spinner size={24} />
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 rounded-xl border border-dashed border-line">
          <p className="text-sm text-muted">No comments yet — start the conversation.</p>
        </div>
      ) : (
        <div className="divide-y divide-line/60">
          {comments.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              currentUser={currentUser}
              onReply={handleReply}
              onVote={handleVote}
              onEdit={handleEdit}
              onDelete={handleDeleteTopLevel}
              onDeleteReply={handleDeleteReply}
              depth={0}
            />
          ))}
        </div>
      )}
    </section>
  );
}
