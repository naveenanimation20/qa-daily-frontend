import { useState, useEffect } from 'react';
import { ExternalLink, X, ChevronUp, ChevronDown, MessageSquare, Copy, Check } from 'lucide-react';
import CommentSection from './CommentSection';
import BookmarkButton from './BookmarkButton';

const API_BASE_URL = 'https://qa-daily-backend-production-95b9.up.railway.app/api';

// Article Modal Component with Backend Integration
function ArticleModal({ article, currentUser, isOpen, onClose, onArticleUpdate }) {
  const [copied, setCopied] = useState(false);
  const [userVote, setUserVote] = useState(null);
  const [localUpvotes, setLocalUpvotes] = useState(article?.upvotes || 0);
  const [localDownvotes, setLocalDownvotes] = useState(article?.downvotes || 0);
  const [localCommentCount, setLocalCommentCount] = useState(article?.comment_count || 0);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    setLocalUpvotes(article?.upvotes || 0);
    setLocalDownvotes(article?.downvotes || 0);
    setLocalCommentCount(article?.comment_count || 0);
    setUserVote(null);
    loadUserVote();
  }, [article?.id]);

  const loadUserVote = async () => {
    if (!article?.id) return;

    try {
      const response = await fetch(`${API_BASE_URL}/articles/${article.id}/user-vote`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUserVote(data.vote_type);
      }
    } catch (error) {
      console.error('Error loading user vote:', error);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !article) return null;

  const handleVote = async (voteType) => {
    if (isVoting) return;

    setIsVoting(true);

    const previousVote = userVote;
    const previousUpvotes = localUpvotes;
    const previousDownvotes = localDownvotes;

    let newUpvotes = localUpvotes;
    let newDownvotes = localDownvotes;
    let newUserVote = userVote;

    if (userVote === voteType) {
      newUserVote = null;
      if (voteType === 'up') {
        newUpvotes = localUpvotes - 1;
      } else {
        newDownvotes = localDownvotes - 1;
      }
    } else {
      if (userVote === 'up') {
        newUpvotes = localUpvotes - 1;
      } else if (userVote === 'down') {
        newDownvotes = localDownvotes - 1;
      }

      newUserVote = voteType;
      if (voteType === 'up') {
        newUpvotes = newUpvotes + 1;
      } else {
        newDownvotes = newDownvotes + 1;
      }
    }

    setUserVote(newUserVote);
    setLocalUpvotes(newUpvotes);
    setLocalDownvotes(newDownvotes);

    if (onArticleUpdate) {
      onArticleUpdate({
        ...article,
        upvotes: newUpvotes,
        downvotes: newDownvotes,
        comment_count: localCommentCount
      });
    }

    try {
      const response = await fetch(`${API_BASE_URL}/articles/${article.id}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ vote_type: newUserVote }),
      });

      if (!response.ok) throw new Error('Failed to save vote');

      const data = await response.json();
      setLocalUpvotes(data.upvotes);
      setLocalDownvotes(data.downvotes);

      if (onArticleUpdate) {
        onArticleUpdate({
          ...article,
          upvotes: data.upvotes,
          downvotes: data.downvotes,
          comment_count: localCommentCount
        });
      }
    } catch (error) {
      console.error('Error saving vote:', error);
      setUserVote(previousVote);
      setLocalUpvotes(previousUpvotes);
      setLocalDownvotes(previousDownvotes);

      if (onArticleUpdate) {
        onArticleUpdate({
          ...article,
          upvotes: previousUpvotes,
          downvotes: previousDownvotes,
          comment_count: localCommentCount
        });
      }

      alert('Failed to save vote. Please try again.');
    } finally {
      setIsVoting(false);
    }
  };

  const handleCommentCountChange = (newCount) => {
    setLocalCommentCount(newCount);
    if (onArticleUpdate) {
      onArticleUpdate({
        ...article,
        comment_count: newCount,
        upvotes: localUpvotes,
        downvotes: localDownvotes
      });
    }
  };

  const handleShare = (platform) => {
    // ✅ FIXED: Use article.link (database field) instead of article.url
    const url = encodeURIComponent(article.link || article.url);
    const title = encodeURIComponent(article.title);

    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      whatsapp: `https://wa.me/?text=${title}%20${url}`
    };

    window.open(shareUrls[platform], '_blank', 'width=600,height=400');
  };

  const handleCopyLink = () => {
    // ✅ FIXED: Use article.link (database field) instead of article.url
    navigator.clipboard.writeText(article.link || article.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (date) => {
    const published = new Date(date);
    return published.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const authorName = article.author || article.submitter_name || 'Anonymous';
  const authorImage = article.author_profile_image ||
    article.submitter_profile_image ||
    article.profile_image ||
    null;
  // ✅ FIXED: Use article.sourceName (database field) instead of article.source
  const displaySource = article.sourceName || article.source || 'User Submission';

  return (
    <>
      <div
        className="fixed inset-0 bg-black/80 z-[9998]"
        onClick={onClose}
      />
      <div
        className="fixed inset-0 z-[9999] p-4 overflow-y-auto"
        onClick={onClose}
      >
        <div className="max-w-5xl mx-auto my-8">
          <div
            className="bg-[#161B22] rounded-2xl border border-[#30363D] shadow-2xl flex"
            onClick={(e) => e.stopPropagation()}
          >
            {/* LEFT COLUMN - Main Content */}
            <div className="flex-1 overflow-y-auto max-h-[90vh]">
              <div className="sticky top-0 bg-[#161B22] z-10 px-6 py-4 border-b border-[#21262D] flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#667eea] uppercase tracking-wider">
                  {displaySource}
                </span>
                <button
                  onClick={onClose}
                  className="text-[#7D8590] hover:text-[#E1E7EF] transition-colors p-2 hover:bg-[#21262D] rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              {/* ✅ FIXED: Use article.image in both condition and src, added proper headers */}
              {article.image ? (
                <div className="w-full h-[300px] bg-[#21262D]">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"  // ← Prevents Medium from blocking
                    crossOrigin="anonymous"        // ← Handles CORS properly
                    loading="lazy"                 // ← Performance optimization
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.style.display = 'none';
                    }}
                  />
                </div>
              ) : (
                <div className="w-full h-[300px] bg-gradient-to-br from-[#667eea]/20 to-[#764ba2]/20 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[#667eea]/30 flex items-center justify-center">
                      <svg className="w-10 h-10 text-[#667eea]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="text-[#7D8590] text-sm font-medium">
                      No preview available
                    </div>
                  </div>
                </div>
              )}

              <div className="p-6">
                <h2 className="text-2xl font-bold text-[#E1E7EF] leading-tight mb-4">
                  {article.title}
                </h2>

                <div className="flex items-center gap-2 text-[#7D8590] text-sm mb-6">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                  {/* ✅ FIXED: Use article.publishedDate (database field) */}
                  <span>{formatDate(article.publishedDate || article.published_at)}</span>
                </div>

                <div className="mb-6">
                  <h3 className="text-[#E1E7EF] font-semibold mb-2">Summary</h3>
                  <p className="text-[#7D8590] text-sm leading-relaxed">
                    {article.description || article.summary}{' '}
                    {/* ✅ FIXED: Use article.link (database field) */}
                    <a
                      href={article.link || article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#667eea] hover:text-[#5568d3] hover:underline"
                    >
                      Continue reading on {displaySource} »
                    </a>
                  </p>
                </div>

                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-[#21262D]">
                  <button
                    onClick={() => handleVote('up')}
                    disabled={isVoting}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      userVote === 'up'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                        : 'bg-[#1C2128] text-[#7D8590] hover:bg-[#21262D] hover:text-[#E1E7EF]'
                    } ${isVoting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <ChevronUp size={18} />
                    <span className="font-medium">{localUpvotes}</span>
                  </button>

                  <button
                    onClick={() => handleVote('down')}
                    disabled={isVoting}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      userVote === 'down'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                        : 'bg-[#1C2128] text-[#7D8590] hover:bg-[#21262D] hover:text-[#E1E7EF]'
                    } ${isVoting ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <ChevronDown size={18} />
                    <span className="font-medium">{localDownvotes}</span>
                  </button>

                  <div className="flex items-center gap-2 px-4 py-2 bg-[#1C2128] rounded-lg">
                    <MessageSquare size={16} className="text-[#7D8590]" />
                    <span className="text-[#7D8590] text-sm font-medium">{localCommentCount}</span>
                  </div>
                </div>

                {/* ✅ FIXED: Use article.link (database field) */}
                <a
                  href={article.link || article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full mb-6"
                >
                  <button className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-[#667eea]/30 transition-all">
                    Read Full Article
                    <ExternalLink size={18} />
                  </button>
                </a>

                <CommentSection
                  articleId={article.id}
                  currentUser={currentUser}
                  commentCount={localCommentCount}
                  onCommentCountChange={handleCommentCountChange}
                />
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <div className="w-[280px] bg-[#0E1217] border-l border-[#21262D] p-6 flex flex-col gap-6">
              <div className="text-center">
                {authorImage ? (
                  <img
                    src={authorImage}
                    alt={authorName}
                    className="w-16 h-16 rounded-full mx-auto mb-3 object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const parent = e.target.parentElement;
                      const fallback = document.createElement('div');
                      fallback.className = 'w-16 h-16 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center mx-auto mb-3';
                      fallback.innerHTML = `<span class="text-white text-2xl font-semibold">${getInitial(authorName)}</span>`;
                      parent.appendChild(fallback);
                    }}
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center mx-auto mb-3">
                    <span className="text-white text-2xl font-semibold">
                      {getInitial(authorName)}
                    </span>
                  </div>
                )}
                <h3 className="text-[#E1E7EF] font-semibold text-sm mb-1">
                  {authorName}
                </h3>
                <p className="text-[#7D8590] text-xs">
                  Publisher
                </p>
              </div>

              <div className="text-center pb-6 border-b border-[#30363D]">
                <p className="text-[#7D8590] text-xs uppercase tracking-wider mb-2">Source</p>
                <span className="inline-block px-3 py-1.5 bg-[#1C2128] text-[#667eea] text-xs font-medium rounded-full uppercase tracking-wider">
                  {displaySource}
                </span>
              </div>

              <div>
                <h4 className="text-[#7D8590] text-xs uppercase tracking-wider font-semibold mb-4">
                  Share this article
                </h4>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-3 p-3 bg-[#1C2128] hover:bg-[#21262D] rounded-lg transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#667eea]/10 flex items-center justify-center text-[#667eea]">
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </div>
                    <span className="text-[#E1E7EF] text-xs font-medium">
                      {copied ? 'Copied!' : 'Copy Link'}
                    </span>
                  </button>

                  <button
                    onClick={() => handleShare('whatsapp')}
                    className="flex items-center gap-3 p-3 bg-[#1C2128] hover:bg-[#21262D] rounded-lg transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#25D366]/10 flex items-center justify-center text-[#25D366]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                    </div>
                    <span className="text-[#E1E7EF] text-xs font-medium">WhatsApp</span>
                  </button>

                  <button
                    onClick={() => handleShare('facebook')}
                    className="flex items-center gap-3 p-3 bg-[#1C2128] hover:bg-[#21262D] rounded-lg transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                    </div>
                    <span className="text-[#E1E7EF] text-xs font-medium">Facebook</span>
                  </button>

                  <button
                    onClick={() => handleShare('twitter')}
                    className="flex items-center gap-3 p-3 bg-[#1C2128] hover:bg-[#21262D] rounded-lg transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#1DA1F2]/10 flex items-center justify-center text-[#1DA1F2]">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    </div>
                    <span className="text-[#E1E7EF] text-xs font-medium">X</span>
                  </button>

                  <button
                    onClick={() => handleShare('linkedin')}
                    className="flex items-center gap-3 p-3 bg-[#1C2128] hover:bg-[#21262D] rounded-lg transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#0A66C2]/10 flex items-center justify-center text-[#0A66C2]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </div>
                    <span className="text-[#E1E7EF] text-xs font-medium">LinkedIn</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ArticleCard component with "Read post" button and direct image loading
export default function ArticleCard({ article, currentUser, onArticleUpdate, onBookmarkChange }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localArticle, setLocalArticle] = useState(article);

  // ✅ Direct image URL (no proxy to prevent 429 rate limiting)
  const imageUrl = localArticle.image || null;

  const handleArticleUpdate = (updatedArticle) => {
    setLocalArticle(updatedArticle);
    if (onArticleUpdate) {
      onArticleUpdate(updatedArticle);
    }
  };

  const formatDate = (date) => {
    const published = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now - published);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
    return `${Math.floor(diffDays / 365)}y ago`;
  };

  // ✅ FIXED: Use article.link (database field) with validation
  const handleReadPost = (e) => {
    e.stopPropagation();
    
    const articleUrl = localArticle.link || localArticle.url; // Fallback for compatibility
    
    if (!articleUrl || articleUrl.trim() === '') {
      console.error('❌ No URL for article:', localArticle.title);
      alert('Article URL not available');
      return;
    }
    
    console.log('🔗 Opening:', articleUrl);
    window.open(articleUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        className="group bg-[#0D1117] rounded-xl border border-[#30363D] overflow-hidden hover:border-[#667eea] transition-all duration-300 cursor-pointer h-full flex flex-col relative"
      >
        {/* "Read post" Button - Top Right Corner */}
        <button
          onClick={handleReadPost}
          className="absolute top-3 right-3 z-10 flex items-center gap-2 px-3 py-2 bg-[#161B22]/95 hover:bg-[#21262D] border border-[#30363D] hover:border-[#667eea] text-[#E1E7EF] text-sm font-medium rounded-lg transition-all backdrop-blur-sm opacity-0 group-hover:opacity-100"
          aria-label="Read full article"
        >
          <span>Read post</span>
          <ExternalLink size={16} />
        </button>

        {imageUrl ? (
          <div className="relative w-full h-48 bg-[#161B22] overflow-hidden">
            <img
              src={imageUrl}
              alt={localArticle.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"  // Prevents Medium from blocking based on referrer
              crossOrigin="anonymous"        // Handles CORS properly
              loading="lazy"                 // Performance optimization
              onError={(e) => {
                // Hide both the image and its container if loading fails
                e.target.style.display = 'none';
                e.target.parentElement?.classList.add('hidden');
              }}
            />
            <div className="absolute bottom-3 left-3">
              <span className="px-3 py-1 bg-[#667eea]/90 text-white text-xs font-medium rounded-full uppercase tracking-wider backdrop-blur-sm">
                {/* ✅ FIXED: Use article.sourceName (database field) */}
                {localArticle.sourceName || localArticle.source || 'Article'}
              </span>
            </div>
          </div>
        ) : (
          <div className="relative w-full h-48 bg-gradient-to-br from-[#667eea]/20 to-[#764ba2]/20 overflow-hidden flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-[#667eea]/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-[#667eea]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-[#7D8590] text-xs font-medium uppercase tracking-wider">
                {/* ✅ FIXED: Use article.sourceName (database field) */}
                {localArticle.sourceName || localArticle.source || 'Article'}
              </div>
            </div>
            <div className="absolute bottom-3 left-3">
              <span className="px-3 py-1 bg-[#667eea]/90 text-white text-xs font-medium rounded-full uppercase tracking-wider backdrop-blur-sm">
                {/* ✅ FIXED: Use article.sourceName (database field) */}
                {localArticle.sourceName || localArticle.source || 'Article'}
              </span>
            </div>
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col">
          <h3 className="text-[#E1E7EF] font-semibold text-base mb-2 line-clamp-2 group-hover:text-[#667eea] transition-colors">
            {localArticle.title}
          </h3>

          <p className="text-[#7D8590] text-sm mb-4 line-clamp-3 flex-1">
            {localArticle.description || localArticle.summary}
          </p>

          <div className="flex items-center justify-between text-[#7D8590] text-xs mt-auto">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <ChevronUp size={14} className="text-green-400" />
                {localArticle.upvotes || 0}
              </span>
              <span className="flex items-center gap-1">
                <ChevronDown size={14} className="text-red-400" />
                {localArticle.downvotes || 0}
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare size={14} />
                {localArticle.comment_count || 0}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {/* ✅ FIXED: Use article.publishedDate (database field) */}
              <span>{formatDate(localArticle.publishedDate || localArticle.published_at)}</span>
              <BookmarkButton
                articleId={localArticle.id}
                onBookmarkChange={onBookmarkChange}
              />
            </div>
          </div>
        </div>
      </div>

      <ArticleModal
        article={localArticle}
        currentUser={currentUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onArticleUpdate={handleArticleUpdate}
      />
    </>
  );
}