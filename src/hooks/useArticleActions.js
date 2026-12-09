import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from '../utils/toast';
import { requireAuth } from '../utils/authPrompt';
import { articleUrl } from '../utils/articlePath';

const normalizeVote = (v) => (v === 'upvote' ? 'up' : v === 'downvote' ? 'down' : v || null);

// Votes, comment count and sharing for one story. Used by the story dialog
// and the story page so both behave the same way.
export default function useArticleActions(article, { currentUser, onArticleUpdate } = {}) {
  const [userVote, setUserVote] = useState(normalizeVote(article?.userVote));
  const [upvotes, setUpvotes] = useState(article?.upvotes || 0);
  const [downvotes, setDownvotes] = useState(article?.downvotes || 0);
  const [commentCount, setCommentCount] = useState(article?.comment_count || 0);
  const [isVoting, setIsVoting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUpvotes(article?.upvotes || 0);
    setDownvotes(article?.downvotes || 0);
    setCommentCount(article?.comment_count || 0);
    setUserVote(normalizeVote(article?.userVote));
    setCopied(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article?.id, article?.upvotes, article?.downvotes, article?.comment_count, article?.userVote]);

  const shareLink = article?.id ? articleUrl(article) : '';

  const pushUpdate = (patch) =>
    onArticleUpdate?.({ ...article, upvotes, downvotes, comment_count: commentCount, ...patch });

  const vote = async (voteType) => {
    if (isVoting || !article) return;
    if (!currentUser) {
      requireAuth('default');
      return;
    }
    setIsVoting(true);
    const prev = { userVote, upvotes, downvotes };
    let nextUp = upvotes;
    let nextDown = downvotes;
    if (userVote === 'up') nextUp -= 1;
    if (userVote === 'down') nextDown -= 1;
    const nextVote = userVote === voteType ? null : voteType;
    if (nextVote === 'up') nextUp += 1;
    if (nextVote === 'down') nextDown += 1;

    setUserVote(nextVote);
    setUpvotes(Math.max(0, nextUp));
    setDownvotes(Math.max(0, nextDown));
    try {
      const data = await api.voteOnArticle(article.id, nextVote);
      const up = data?.upvotes ?? nextUp;
      const down = data?.downvotes ?? nextDown;
      setUpvotes(up);
      setDownvotes(down);
      pushUpdate({ upvotes: up, downvotes: down, userVote: nextVote });
    } catch {
      setUserVote(prev.userVote);
      setUpvotes(prev.upvotes);
      setDownvotes(prev.downvotes);
      toast.error('Failed to save vote. Please try again.');
    } finally {
      setIsVoting(false);
    }
  };

  const changeCommentCount = (next) => {
    const value = typeof next === 'function' ? next(commentCount) : next;
    const safe = Math.max(0, value);
    setCommentCount(safe);
    pushUpdate({ comment_count: safe });
  };

  const share = (platform) => {
    const url = encodeURIComponent(shareLink);
    const title = encodeURIComponent(article?.title || '');
    const targets = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
    };
    window.open(targets[platform], '_blank', 'noopener,noreferrer,width=600,height=520');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  return {
    userVote,
    upvotes,
    downvotes,
    commentCount,
    isVoting,
    copied,
    shareLink,
    vote,
    changeCommentCount,
    share,
    copyLink,
  };
}
