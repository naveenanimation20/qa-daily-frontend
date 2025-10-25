import { useState, useEffect, useRef } from 'react';
import { ChevronUp, ChevronDown, MessageSquare, MoreHorizontal } from 'lucide-react';
import api from '../services/api';

function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  const intervals = [
    { label: 'y', seconds: 31536000 },
    { label: 'mo', seconds: 2592000 },
    { label: 'w', seconds: 604800 },
    { label: 'd', seconds: 86400 },
    { label: 'h', seconds: 3600 },
    { label: 'm', seconds: 60 }
  ];
  
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      return `${count}${interval.label}`;
    }
  }
  
  return 'now';
}

function getUserInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

export default function Comment({ 
  comment, 
  currentUser, 
  onReply, 
  onVote, 
  onEdit, 
  onDelete,
  depth = 0 
}) {
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showReplies, setShowReplies] = useState(false);
  const [replies, setReplies] = useState([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [userVote, setUserVote] = useState(null);
  const [upvotes, setUpvotes] = useState(comment.upvotes || 0);
  const [downvotes, setDownvotes] = useState(comment.downvotes || 0);
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [localReplyCount, setLocalReplyCount] = useState(comment.replyCount || 0);
  
  const replyTextareaRef = useRef(null);
  const editTextareaRef = useRef(null);

  const MAX_CHARS = 1000;
  const replyCharsLeft = MAX_CHARS - replyContent.length;
  const editCharsLeft = MAX_CHARS - editContent.length;

  const isOwner = currentUser?.id === comment.userId;
  const netVotes = upvotes - downvotes;

  // Auto-expand replies on mount if there are any
  useEffect(() => {
    console.log(`🚀 Component mounted for comment ${comment.id}, replyCount: ${comment.replyCount}, depth: ${depth}`);
    if (comment.replyCount > 0 && depth < 3) { // Auto-expand up to 3 levels deep
      console.log(`🔓 Auto-expanding replies for comment ${comment.id} (has ${comment.replyCount} replies)`);
      loadReplies();
    }
  }, []); // Empty array - truly run only once on mount

  // Auto-resize reply textarea
  useEffect(() => {
    if (replyTextareaRef.current && showReplyBox) {
      replyTextareaRef.current.style.height = 'auto';
      replyTextareaRef.current.style.height = replyTextareaRef.current.scrollHeight + 'px';
    }
  }, [replyContent, showReplyBox]);

  // Auto-resize edit textarea
  useEffect(() => {
    if (editTextareaRef.current && isEditing) {
      editTextareaRef.current.style.height = 'auto';
      editTextareaRef.current.style.height = editTextareaRef.current.scrollHeight + 'px';
    }
  }, [editContent, isEditing]);

  const handleVote = async (type) => {
    const newVoteType = userVote === type ? null : type;
    
    let newUpvotes = upvotes;
    let newDownvotes = downvotes;

    if (userVote === 'upvote') newUpvotes--;
    if (userVote === 'downvote') newDownvotes--;
    if (newVoteType === 'upvote') newUpvotes++;
    if (newVoteType === 'downvote') newDownvotes++;

    setUpvotes(newUpvotes);
    setDownvotes(newDownvotes);
    setUserVote(newVoteType);

    if (onVote) {
      await onVote(comment.id, newVoteType);
    }
  };

  const loadReplies = async () => {
    if (showReplies) {
      // Just toggle to hide
      console.log(`👁️ Hiding replies for comment ${comment.id}`);
      setShowReplies(false);
      return;
    }
    
    console.log(`🔍 Loading replies for comment ${comment.id}, current localReplyCount: ${localReplyCount}, comment.replyCount: ${comment.replyCount}`);
    
    // Always fetch fresh data when showing
    setLoadingReplies(true);
    try {
      const response = await api.getCommentReplies(comment.id);
      console.log(`✅ API returned ${response?.length || 0} replies for comment ${comment.id}`);
      console.log(`📦 Full API response:`, JSON.stringify(response, null, 2));
      setReplies(response);
      setShowReplies(true);
      setLocalReplyCount(response.length);
    } catch (error) {
      console.error('❌ Error loading replies:', error);
    } finally {
      setLoadingReplies(false);
    }
  };

  const handleSubmitReply = async () => {
    if (!replyContent.trim()) return;

    const tempReplyContent = replyContent;
    setReplyContent('');
    
    console.log(`📝 Submitting reply to comment ${comment.id}`);
    
    try {
      await onReply(comment.id, tempReplyContent);
      
      console.log(`✅ Reply submitted successfully to comment ${comment.id}`);
      
      // Automatically show replies section if hidden
      setShowReplies(true);
      
      // Small delay for backend processing
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Reload all replies from API
      console.log(`🔄 Reloading replies for comment ${comment.id}...`);
      const response = await api.getCommentReplies(comment.id);
      console.log(`✅ After posting, loaded ${response.length} replies:`, response);
      setReplies(response);
      setLocalReplyCount(response.length);
      
    } catch (error) {
      console.error('Error submitting reply:', error);
      setReplyContent(tempReplyContent);
    }
  };

  const handleEdit = async () => {
    if (!editContent.trim() || editContent === comment.content) {
      setIsEditing(false);
      return;
    }

    try {
      await onEdit(comment.id, editContent);
      comment.content = editContent;
      comment.isEdited = true;
      setIsEditing(false);
    } catch (error) {
      console.error('Error editing comment:', error);
      setEditContent(comment.content);
    }
  };

  const handleDeleteReply = async (replyId) => {
    try {
      await onDelete(replyId);
      const newReplies = replies.filter(r => r.id !== replyId);
      setReplies(newReplies);
      setLocalReplyCount(newReplies.length);
    } catch (error) {
      console.error('Error deleting reply:', error);
      alert('Failed to delete comment. Please try again.');
    }
  };

  // Calculate indentation based on depth
  const maxDepth = 4; // Maximum nesting levels for visual indent
  const visualDepth = Math.min(depth, maxDepth);

  return (
    <div className="relative">
      {/* Left border for nested comments - YouTube style */}
      {depth > 0 && (
        <div 
          className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#30363D]"
          style={{ left: '-12px' }}
        />
      )}

      <div 
        className="relative"
        style={{ 
          marginLeft: depth > 0 ? '32px' : '0',
        }}
      >
        <div className="flex gap-3 py-3">
          {/* User avatar */}
          <div className="flex-shrink-0">
            {comment.userAvatar ? (
              <img 
                src={comment.userAvatar} 
                alt={comment.userName}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#667eea] flex items-center justify-center text-white text-sm font-bold">
                {getUserInitials(comment.userName)}
              </div>
            )}
          </div>

          {/* Comment content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-[#E1E7EF] text-sm font-medium">
                {comment.userName}
              </span>
              <span className="text-[#7D8590] text-xs">
                {getTimeAgo(comment.createdAt)}
              </span>
              {comment.isEdited && (
                <span className="text-[#7D8590] text-xs">(edited)</span>
              )}
              {isOwner && (
                <div className="relative ml-auto">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="text-[#7D8590] hover:text-[#E1E7EF] p-1"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                  {showMenu && (
                    <div className="absolute right-0 mt-1 bg-[#1C2128] border border-[#30363D] rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
                      <button
                        onClick={() => {
                          setIsEditing(true);
                          setShowMenu(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-sm text-[#E1E7EF] hover:bg-[#21262D]"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this comment?')) {
                            onDelete(comment.id);
                          }
                          setShowMenu(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-sm text-red-400 hover:bg-[#21262D]"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Comment content or Edit box */}
            {isEditing ? (
              <div className="mb-2">
                <textarea
                  ref={editTextareaRef}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full bg-[#1C2128] border border-[#30363D] rounded-lg p-3 text-[#E1E7EF] text-sm resize-none focus:outline-none focus:border-[#667eea] overflow-hidden"
                  style={{ minHeight: '80px' }}
                  autoFocus
                />
                <div className="flex justify-between items-center mt-2">
                  <span className={`text-xs ${
                    editCharsLeft < 0 ? 'text-red-400' : 
                    editCharsLeft < 100 ? 'text-yellow-400' : 
                    'text-[#7D8590]'
                  }`}>
                    {editCharsLeft >= 0 ? `${editCharsLeft} characters left` : `${Math.abs(editCharsLeft)} characters over limit`}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditContent(comment.content);
                      }}
                      className="px-3 py-1.5 text-[#7D8590] text-sm hover:text-[#E1E7EF] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleEdit}
                      disabled={!editContent.trim() || editContent === comment.content || editCharsLeft < 0}
                      className="px-3 py-1.5 bg-[#667eea] text-white text-sm rounded-lg hover:bg-[#5568d3] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-[#E1E7EF] text-sm whitespace-pre-wrap mb-2">
                {comment.content}
              </p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Vote buttons */}
              <div className="flex items-center gap-1 bg-[#1C2128] rounded-lg px-2 py-1">
                <button
                  onClick={() => handleVote('upvote')}
                  className={`p-0.5 rounded transition-colors ${
                    userVote === 'upvote'
                      ? 'text-[#667eea] bg-[#667eea]/10'
                      : 'text-[#7D8590] hover:text-[#667eea]'
                  }`}
                >
                  <ChevronUp size={14} />
                </button>
                <span className={`text-xs font-medium min-w-[20px] text-center ${
                  netVotes > 0 ? 'text-[#667eea]' : 
                  netVotes < 0 ? 'text-red-400' : 
                  'text-[#7D8590]'
                }`}>
                  {netVotes}
                </span>
                <button
                  onClick={() => handleVote('downvote')}
                  className={`p-0.5 rounded transition-colors ${
                    userVote === 'downvote'
                      ? 'text-red-400 bg-red-400/10'
                      : 'text-[#7D8590] hover:text-red-400'
                  }`}
                >
                  <ChevronDown size={14} />
                </button>
              </div>

              {/* Reply button */}
              <button
                onClick={() => setShowReplyBox(!showReplyBox)}
                className="text-[#7D8590] hover:text-[#667eea] text-xs flex items-center gap-1"
              >
                <MessageSquare size={14} />
                {showReplyBox ? 'Close Reply' : 'Reply'}
              </button>

              {/* Show/hide replies button */}
              {(localReplyCount > 0 || replies.length > 0) && (
                <button
                  onClick={loadReplies}
                  disabled={loadingReplies}
                  className="text-[#667eea] hover:text-[#5568d3] text-xs font-medium disabled:opacity-50 flex items-center gap-1"
                >
                  {loadingReplies ? 'Loading...' : 
                   showReplies ? '▼ Hide' : '▶'} {localReplyCount || replies.length} {(localReplyCount || replies.length) === 1 ? 'reply' : 'replies'}
                </button>
              )}
            </div>

            {/* Reply box */}
            {showReplyBox && (
              <div className="mt-3">
                <textarea
                  ref={replyTextareaRef}
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Write a reply... (Box stays open for multiple replies)"
                  className="w-full bg-[#1C2128] border border-[#30363D] rounded-lg p-3 text-[#E1E7EF] text-sm resize-none focus:outline-none focus:border-[#667eea] overflow-hidden"
                  style={{ minHeight: '80px' }}
                  autoFocus
                />
                <div className="flex justify-between items-center mt-2">
                  <span className={`text-xs ${
                    replyCharsLeft < 0 ? 'text-red-400' : 
                    replyCharsLeft < 100 ? 'text-yellow-400' : 
                    'text-[#7D8590]'
                  }`}>
                    {replyCharsLeft >= 0 ? `${replyCharsLeft} characters left` : `${Math.abs(replyCharsLeft)} characters over limit`}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowReplyBox(false);
                        setReplyContent('');
                      }}
                      className="px-3 py-1.5 text-[#7D8590] text-sm hover:text-[#E1E7EF] transition-colors"
                    >
                      Close
                    </button>
                    <button
                      onClick={handleSubmitReply}
                      disabled={!replyContent.trim() || replyCharsLeft < 0}
                      className="px-3 py-1.5 bg-[#667eea] text-white text-sm rounded-lg hover:bg-[#5568d3] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Post Reply
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Nested replies - Auto-expanded with visual nesting */}
        {showReplies && replies.length > 0 && (
          <div className="relative">
            {replies.map((reply) => (
              <Comment
                key={reply.id}
                comment={reply}
                currentUser={currentUser}
                onReply={onReply}
                onVote={onVote}
                onEdit={onEdit}
                onDelete={handleDeleteReply}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}