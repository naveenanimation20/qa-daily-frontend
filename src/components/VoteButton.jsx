import { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import api from '../services/api';

export default function VoteButton({ articleId, initialUpvotes = 0, initialDownvotes = 0, onVoteChange }) {
  const [userVote, setUserVote] = useState(null); // 'upvote', 'downvote', or null
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);
  const [loading, setLoading] = useState(false);

  // Fetch user's current vote on mount
  useEffect(() => {
    const fetchUserVote = async () => {
      try {
        const vote = await api.getUserVoteForArticle(articleId);
        setUserVote(vote); // Will be 'upvote', 'downvote', or null
      } catch (error) {
        console.error('Error fetching user vote:', error);
      }
    };
    fetchUserVote();
  }, [articleId]);

  const netVotes = upvotes - downvotes;

  const handleVote = async (type) => {
    if (loading) return;
    
    setLoading(true);
    
    // Determine new vote state (toggle behavior)
    const newVoteType = userVote === type ? null : type;
    
    // Store old values for rollback
    const oldUpvotes = upvotes;
    const oldDownvotes = downvotes;
    const oldUserVote = userVote;

    // Optimistic update
    let newUpvotes = upvotes;
    let newDownvotes = downvotes;

    // Remove old vote
    if (userVote === 'upvote') newUpvotes--;
    if (userVote === 'downvote') newDownvotes--;

    // Add new vote
    if (newVoteType === 'upvote') newUpvotes++;
    if (newVoteType === 'downvote') newDownvotes++;

    setUpvotes(newUpvotes);
    setDownvotes(newDownvotes);
    setUserVote(newVoteType);

    // ✅ NEW: Notify parent immediately (optimistic update)
    if (onVoteChange) {
      onVoteChange(newUpvotes, newDownvotes);
    }

    // Call API
    try {
      await api.voteOnArticle(articleId, newVoteType);
    } catch (error) {
      console.error('Error voting:', error);
      // Revert on error
      setUpvotes(oldUpvotes);
      setDownvotes(oldDownvotes);
      setUserVote(oldUserVote);
      
      // ✅ NEW: Notify parent of rollback
      if (onVoteChange) {
        onVoteChange(oldUpvotes, oldDownvotes);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-1 bg-[#1C2128] rounded-lg px-2 py-1.5">
      <button
        onClick={() => handleVote('upvote')}
        disabled={loading}
        className={`p-1 rounded transition-colors ${
          userVote === 'upvote'
            ? 'text-[#667eea] bg-[#667eea]/10'
            : 'text-[#7D8590] hover:text-[#667eea] hover:bg-[#667eea]/5'
        } disabled:opacity-50`}
      >
        <ChevronUp size={18} />
      </button>
      <span className={`text-sm font-medium min-w-[30px] text-center ${
        netVotes > 0 ? 'text-[#667eea]' : 
        netVotes < 0 ? 'text-red-400' : 
        'text-[#7D8590]'
      }`}>
        {netVotes > 0 && '+'}{netVotes}
      </span>
      <button
        onClick={() => handleVote('downvote')}
        disabled={loading}
        className={`p-1 rounded transition-colors ${
          userVote === 'downvote'
            ? 'text-red-400 bg-red-400/10'
            : 'text-[#7D8590] hover:text-red-400 hover:bg-red-400/5'
        } disabled:opacity-50`}
      >
        <ChevronDown size={18} />
      </button>
    </div>
  );
}