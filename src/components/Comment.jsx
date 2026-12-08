import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowBigUp, ArrowBigDown, MessageSquare, MoreHorizontal, Pencil, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import Avatar from './ui/Avatar';
import api from '../services/api';
import toast from '../utils/toast';
import { timeAgo } from '../utils/format';
import useClickOutside from '../hooks/useClickOutside';

const MAX_CHARS = 1000;
const asArray = (res) => (Array.isArray(res) ? res : res?.replies || res?.comments || []);

function AutoTextarea({ value, onChange, placeholder, onSubmit, autoFocus }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onSubmit?.();
      }}
      placeholder={placeholder}
      autoFocus={autoFocus}
      rows={2}
      className="input resize-none overflow-hidden min-h-[72px]"
    />
  );
}

function CharCount({ left }) {
  return (
    <span className={`text-xs ${left < 0 ? 'text-red-600' : left < 100 ? 'text-amber-600' : 'text-subtle'}`}>
      {left >= 0 ? `${left} left` : `${-left} over limit`}
    </span>
  );
}

export default function Comment({ comment, currentUser, onReply, onVote, onEdit, onDelete, onDeleteReply, depth = 0 }) {
  const [content, setContent] = useState(comment.content);
  const [isEdited, setIsEdited] = useState(!!comment.isEdited);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replyCount, setReplyCount] = useState(comment.replyCount || 0);
  const [userVote, setUserVote] = useState(comment.userVote || null);
  const [upvotes, setUpvotes] = useState(comment.upvotes || 0);
  const [downvotes, setDownvotes] = useState(comment.downvotes || 0);
  const [voting, setVoting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const menuRef = useRef(null);

  const closeMenu = useCallback(() => setShowMenu(false), []);
  useClickOutside(menuRef, closeMenu, showMenu);

  const isOwner = currentUser?.id != null && String(currentUser.id) === String(comment.userId);
  const netVotes = upvotes - downvotes;

  const fetchReplies = useCallback(async () => {
    setLoadingReplies(true);
    try {
      const list = asArray(await api.getCommentReplies(comment.id));
      setReplies(list);
      setReplyCount(list.length);
      setShowReplies(true);
    } catch {
      toast.error('Could not load replies');
    } finally {
      setLoadingReplies(false);
    }
  }, [comment.id]);

  // Auto-expand the first couple of levels so threads are readable.
  useEffect(() => {
    if ((comment.replyCount || 0) > 0 && depth < 2) fetchReplies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleReplies = () => {
    if (showReplies) setShowReplies(false);
    else fetchReplies();
  };

  const handleVote = async (type) => {
    if (!currentUser) {
      toast.info('Log in to vote');
      return;
    }
    if (voting) return;
    const prev = { userVote, upvotes, downvotes };
    const next = userVote === type ? null : type;
    let up = upvotes;
    let down = downvotes;
    if (userVote === 'upvote') up -= 1;
    if (userVote === 'downvote') down -= 1;
    if (next === 'upvote') up += 1;
    if (next === 'downvote') down += 1;
    setUserVote(next);
    setUpvotes(up);
    setDownvotes(down);
    setVoting(true);
    try {
      const res = await onVote?.(comment.id, next);
      if (res && typeof res.upvotes === 'number') setUpvotes(res.upvotes);
      if (res && typeof res.downvotes === 'number') setDownvotes(res.downvotes);
    } catch {
      setUserVote(prev.userVote);
      setUpvotes(prev.upvotes);
      setDownvotes(prev.downvotes);
      toast.error('Vote failed. Please try again.');
    } finally {
      setVoting(false);
    }
  };

  const handleSubmitReply = async () => {
    const text = replyContent.trim();
    if (!text || text.length > MAX_CHARS || submittingReply) return;
    setSubmittingReply(true);
    try {
      await onReply(comment.id, text);
      setReplyContent('');
      setShowReplyBox(false);
      await fetchReplies();
    } catch {
      toast.error('Failed to post reply. Please try again.');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleSaveEdit = async () => {
    const text = editContent.trim();
    if (!text || text === content) {
      setIsEditing(false);
      return;
    }
    try {
      await onEdit(comment.id, text);
      setContent(text);
      setIsEdited(true);
      setIsEditing(false);
    } catch {
      toast.error('Failed to save edit');
    }
  };

  const handleDelete = async () => {
    setShowMenu(false);
    if (!window.confirm('Delete this comment?')) return;
    try {
      await onDelete(comment.id);
    } catch {
      toast.error('Failed to delete comment. Please try again.');
    }
  };

  const handleChildDeleted = async (replyId) => {
    await onDeleteReply(replyId);
    setReplies((prev) => prev.filter((r) => r.id !== replyId));
    setReplyCount((c) => Math.max(0, c - 1));
  };

  const totalReplies = replyCount || replies.length;

  return (
    <div className={depth === 0 ? 'py-1' : depth <= 3 ? 'pl-3 sm:pl-5 border-l-2 border-line/70 ml-4 sm:ml-5' : ''}>
      <div className="flex gap-3 py-3">
        <Avatar src={comment.userAvatar} name={comment.userName} size={depth > 0 ? 'sm' : 'md'} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-sm font-semibold text-fg">{comment.userName || 'Anonymous'}</span>
            <span className="text-xs text-subtle">{timeAgo(comment.createdAt)}</span>
            {isEdited && <span className="text-xs text-subtle">(edited)</span>}

            {isOwner && !isEditing && (
              <div className="relative ml-auto" ref={menuRef}>
                <button
                  onClick={() => setShowMenu((v) => !v)}
                  className="icon-btn h-7 w-7"
                  aria-label="Comment options"
                  aria-haspopup="menu"
                  aria-expanded={showMenu}
                >
                  <MoreHorizontal size={16} />
                </button>
                {showMenu && (
                  <div className="menu right-0 mt-1 min-w-[140px]" role="menu">
                    <button
                      role="menuitem"
                      className="menu-item"
                      onClick={() => {
                        setEditContent(content);
                        setIsEditing(true);
                        setShowMenu(false);
                      }}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button role="menuitem" className="menu-item text-red-600" onClick={handleDelete}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {isEditing ? (
            <div className="mb-2">
              <AutoTextarea value={editContent} onChange={setEditContent} onSubmit={handleSaveEdit} autoFocus />
              <div className="flex justify-between items-center mt-2">
                <CharCount left={MAX_CHARS - editContent.length} />
                <div className="flex gap-2">
                  <button className="btn-ghost btn-sm" onClick={() => setIsEditing(false)}>
                    Cancel
                  </button>
                  <button
                    className="btn-primary btn-sm"
                    onClick={handleSaveEdit}
                    disabled={!editContent.trim() || editContent.trim() === content || editContent.length > MAX_CHARS}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-fg/90 leading-relaxed whitespace-pre-wrap break-words mb-2">{content}</p>
          )}

          <div className="flex items-center gap-1 -ml-1.5">
            <div className="flex items-center rounded-lg">
              <button
                onClick={() => handleVote('upvote')}
                aria-label="Upvote"
                aria-pressed={userVote === 'upvote'}
                className={`p-1.5 rounded-md transition-colors ${
                  userVote === 'upvote' ? 'text-emerald-600' : 'text-subtle hover:text-emerald-600 hover:bg-raised'
                }`}
              >
                <ArrowBigUp size={16} fill={userVote === 'upvote' ? 'currentColor' : 'none'} />
              </button>
              <span
                className={`text-xs font-semibold min-w-[18px] text-center tabular-nums ${
                  netVotes > 0 ? 'text-emerald-600' : netVotes < 0 ? 'text-red-600' : 'text-muted'
                }`}
              >
                {netVotes}
              </span>
              <button
                onClick={() => handleVote('downvote')}
                aria-label="Downvote"
                aria-pressed={userVote === 'downvote'}
                className={`p-1.5 rounded-md transition-colors ${
                  userVote === 'downvote' ? 'text-red-600' : 'text-subtle hover:text-red-600 hover:bg-raised'
                }`}
              >
                <ArrowBigDown size={16} fill={userVote === 'downvote' ? 'currentColor' : 'none'} />
              </button>
            </div>

            {currentUser && (
              <button
                onClick={() => setShowReplyBox((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted hover:text-fg hover:bg-raised transition-colors"
              >
                <MessageSquare size={14} />
                Reply
              </button>
            )}

            {totalReplies > 0 && (
              <button
                onClick={toggleReplies}
                disabled={loadingReplies}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-brand-soft hover:bg-brand-tint transition-colors disabled:opacity-50"
              >
                {showReplies ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                {loadingReplies ? 'Loading…' : `${totalReplies} ${totalReplies === 1 ? 'reply' : 'replies'}`}
              </button>
            )}
          </div>

          {showReplyBox && (
            <div className="mt-3 animate-fade-in">
              <AutoTextarea
                value={replyContent}
                onChange={setReplyContent}
                onSubmit={handleSubmitReply}
                placeholder={`Reply to ${comment.userName || 'comment'}…`}
                autoFocus
              />
              <div className="flex justify-between items-center mt-2">
                <CharCount left={MAX_CHARS - replyContent.length} />
                <div className="flex gap-2">
                  <button
                    className="btn-ghost btn-sm"
                    onClick={() => {
                      setShowReplyBox(false);
                      setReplyContent('');
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn-primary btn-sm"
                    onClick={handleSubmitReply}
                    disabled={!replyContent.trim() || replyContent.length > MAX_CHARS || submittingReply}
                  >
                    {submittingReply ? 'Posting…' : 'Reply'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showReplies && replies.length > 0 && (
        <div>
          {replies.map((reply) => (
            <Comment
              key={reply.id}
              comment={reply}
              currentUser={currentUser}
              onReply={onReply}
              onVote={onVote}
              onEdit={onEdit}
              onDelete={handleChildDeleted}
              onDeleteReply={onDeleteReply}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
