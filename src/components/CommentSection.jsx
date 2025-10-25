import { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import Comment from './Comment';
import api from '../services/api';

export default function CommentSection({ 
  articleId, 
  currentUser, 
  commentCount = 0,
  onCommentCountChange
}) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const textareaRef = useRef(null);

  const MAX_CHARS = 1000;
  const charsLeft = MAX_CHARS - newComment.length;

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [newComment]);

  useEffect(() => {
    loadComments();
  }, [articleId, sortBy]);

  const loadComments = async () => {
    setLoading(true);
    try {
      const response = await api.getComments(articleId, sortBy);
      setComments(response);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim()) {
      return;
    }

    if (!currentUser) {
      alert('Please log in to comment');
      return;
    }

    setSubmitting(true);
    
    try {
      const response = await api.createComment(articleId, newComment);
      setComments([response, ...comments]);
      setNewComment('');
      
      if (onCommentCountChange) {
        onCommentCountChange(comments.length + 1);
      }
    } catch (error) {
      console.error('Error posting comment:', error);
      alert('Failed to post comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentId, content) => {
    try {
      await api.createComment(articleId, content, parentId);
      // DON'T reload all comments - let the Comment component handle fetching its own replies
      // This prevents losing state and causing UI flicker
    } catch (error) {
      console.error('Error submitting reply:', error);
      throw error;
    }
  };

  const handleVote = async (commentId, voteType) => {
    try {
      await api.voteOnComment(commentId, voteType);
      loadComments();
    } catch (error) {
      console.error('Error voting on comment:', error);
      throw error;
    }
  };

  const handleEdit = async (commentId, content) => {
    try {
      await api.editComment(commentId, content);
      loadComments();
    } catch (error) {
      console.error('Error editing comment:', error);
      throw error;
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await api.deleteComment(commentId);
      setComments(comments.filter(c => c.id !== commentId));
      
      if (onCommentCountChange) {
        onCommentCountChange(comments.length - 1);
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert('Failed to delete comment. Please try again.');
    }
  };

  const sortOptions = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'top', label: 'Most upvoted' }
  ];

  const getUserInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="mt-6">
      {/* Header with comment count and sort */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-[#E1E7EF]">
          Comments ({commentCount})
        </h3>
        
        {/* Sort dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowSortMenu(!showSortMenu)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#1C2128] text-[#7D8590] text-sm rounded-lg hover:bg-[#21262D] transition-colors"
          >
            <span>{sortOptions.find(opt => opt.value === sortBy)?.label}</span>
            <ChevronDown size={16} />
          </button>
          
          {showSortMenu && (
            <div className="absolute right-0 mt-2 bg-[#1C2128] border border-[#30363D] rounded-lg shadow-lg py-1 z-10 min-w-[160px]">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setSortBy(option.value);
                    setShowSortMenu(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                    sortBy === option.value
                      ? 'bg-[#667eea]/10 text-[#667eea]'
                      : 'text-[#E1E7EF] hover:bg-[#21262D]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New comment box */}
      <div className="mb-6">
        <div className="flex gap-3">
          {/* User avatar */}
          <div className="flex-shrink-0">
            {currentUser?.avatar ? (
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#667eea] flex items-center justify-center text-white text-sm font-bold">
                {getUserInitials(currentUser?.name)}
              </div>
            )}
          </div>

          {/* Input */}
          <div className="flex-1">
            <textarea
              ref={textareaRef}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              className="w-full bg-[#1C2128] border border-[#30363D] rounded-lg p-3 text-[#E1E7EF] text-sm resize-none focus:outline-none focus:border-[#667eea] transition-colors overflow-hidden"
              style={{ minHeight: '80px' }}
            />
            {/* Character counter */}
            <div className="flex justify-between items-center mt-2">
              <span className={`text-xs ${
                charsLeft < 0 ? 'text-red-400' : 
                charsLeft < 100 ? 'text-yellow-400' : 
                'text-[#7D8590]'
              }`}>
                {charsLeft >= 0 ? `${charsLeft} characters left` : `${Math.abs(charsLeft)} characters over limit`}
              </span>
              <button
                onClick={handleSubmitComment}
                disabled={!newComment.trim() || submitting || charsLeft < 0}
                className="px-4 py-2 bg-[#667eea] text-white text-sm font-medium rounded-lg hover:bg-[#5568d3] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Comments list - THIS WAS MISSING! */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#667eea]"></div>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-[#7D8590] text-sm">No comments yet. Be the first to comment!</p>
        </div>
      ) : (
        <div className="space-y-1">
          {comments.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              currentUser={currentUser}
              onReply={handleReply}
              onVote={handleVote}
              onEdit={handleEdit}
              onDelete={handleDelete}
              depth={0}
            />
          ))}
        </div>
      )}
    </div>
  );
}