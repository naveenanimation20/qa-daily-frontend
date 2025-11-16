import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from './Loading';
import ArticleCard from './ArticleCard';
import Tooltip from './Tooltip';
import { Check, X, UserPlus, UserMinus } from 'lucide-react';

export default function SourceDetail({ sourceName, onBack, currentUser, onArticleUpdate }) {
  const [source, setSource] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('recent');
  
  // 🆕 Follow/Block state
  const [isFollowing, setIsFollowing] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchSourceDetails();
  }, [sourceName]);

  const fetchSourceDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch all sources to find this one
      const sourcesData = await api.getSources();
      const currentSource = sourcesData.all.find(s => s.name === sourceName);
      
      if (!currentSource) {
        throw new Error('Source not found');
      }
      
      setSource(currentSource);
      
      // 🆕 Fetch follow/block status
      if (currentUser && currentSource.id) {
        try {
          const status = await api.getSourceStatus(currentSource.id);
          setIsFollowing(status.isFollowing || false);
          setIsBlocked(status.isBlocked || false);
        } catch (err) {
          console.error('Error fetching source status:', err);
        }
      }
      
      // Fetch articles from this source
      const articlesData = await api.getLatestArticles({
        source: sourceName,
        limit: 50
      });
      
      setArticles(articlesData.articles || []);
      setError(null);
    } catch (err) {
      setError('Failed to load source details');
      console.error('Error fetching source details:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🆕 Handle Follow button
  const handleFollowToggle = async () => {
    if (!currentUser) {
      alert('Please log in to follow sources');
      return;
    }

    if (!source?.id) return;

    setActionLoading(true);
    const previousState = isFollowing;

    try {
      if (isFollowing) {
        await api.unfollowSource(source.id);
        setIsFollowing(false);
      } else {
        await api.followSource(source.id);
        setIsFollowing(true);
        
        // If following, automatically unblock
        if (isBlocked) {
          await api.unblockSource(source.id);
          setIsBlocked(false);
        }
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      setIsFollowing(previousState);
      alert('Failed to update. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  // 🆕 Handle Block button
  const handleBlockToggle = async () => {
    if (!currentUser) {
      alert('Please log in to block sources');
      return;
    }

    if (!source?.id) return;

    // Confirm blocking action
    if (!isBlocked) {
      const confirmed = confirm(
        `Are you sure you want to block ${source.name}? You won't see articles from this source.`
      );
      if (!confirmed) return;
    }

    setActionLoading(true);
    const previousBlockedState = isBlocked;
    const previousFollowingState = isFollowing;

    try {
      if (isBlocked) {
        await api.unblockSource(source.id);
        setIsBlocked(false);
      } else {
        await api.blockSource(source.id);
        setIsBlocked(true);
        
        // If blocking, automatically unfollow
        if (isFollowing) {
          await api.unfollowSource(source.id);
          setIsFollowing(false);
        }
      }
    } catch (error) {
      console.error('Error toggling block:', error);
      setIsBlocked(previousBlockedState);
      setIsFollowing(previousFollowingState);
      alert('Failed to update. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E1217] flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error || !source) {
    return (
      <div className="min-h-screen bg-[#0E1217] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-semibold text-[#E1E7EF] mb-2">{error || 'Source not found'}</h2>
          <button
            onClick={onBack}
            className="mt-4 px-6 py-2 bg-[#667eea] text-white rounded-lg hover:bg-[#5568d3]"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Sort articles
  const sortedArticles = [...articles].sort((a, b) => {
    if (activeTab === 'top') {
      return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes);
    } else if (activeTab === 'discussed') {
      return b.comment_count - a.comment_count;
    }
    return new Date(b.published_at) - new Date(a.published_at);
  });

  const topArticles = [...articles]
    .sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes))
    .slice(0, 6);

  const discussedArticles = [...articles]
    .sort((a, b) => b.comment_count - a.comment_count)
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#0E1217]">
      {/* Header */}
      <div className="bg-[#0E1217]/95 backdrop-blur-lg border-b border-[#1C2128] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="text-[#7D8590] hover:text-[#E1E7EF] transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            {/* Source Logo & Info */}
            <div className="flex items-center gap-4 flex-1">
              <img
                src={source.logo}
                alt={source.name}
                className="w-16 h-16 rounded-xl object-cover bg-[#21262D]"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(source.name)}&background=667eea&color=fff&size=64`;
                }}
              />
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-[#E1E7EF]">{source.name}</h1>
                <p className="text-sm text-[#7D8590]">{source.description || 'Quality QA & testing content'}</p>
              </div>
              
              {/* 🆕 Follow/Block Buttons with Tooltips */}
              <div className="flex items-center gap-2">
                <Tooltip content={isFollowing ? 'Unfollow this source' : 'Get updates from this source'}>
                  <button
                    onClick={handleFollowToggle}
                    disabled={actionLoading || !currentUser}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium
                      ${isFollowing
                        ? 'bg-[#667eea] text-white hover:bg-[#5568d3]'
                        : 'bg-[#1C2128] border border-[#30363D] text-[#E1E7EF] hover:bg-[#21262D] hover:border-[#667eea]'
                      }
                      ${actionLoading || !currentUser ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    {actionLoading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : isFollowing ? (
                      <>
                        <Check size={16} />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} />
                        <span>Follow</span>
                      </>
                    )}
                  </button>
                </Tooltip>

                <Tooltip content={isBlocked ? 'Unblock this source' : 'Hide articles from this source'}>
                  <button
                    onClick={handleBlockToggle}
                    disabled={actionLoading || !currentUser}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium
                      ${isBlocked
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30'
                        : 'bg-[#1C2128] border border-[#30363D] text-[#E1E7EF] hover:bg-[#21262D] hover:border-[#667eea]'
                      }
                      ${actionLoading || !currentUser ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    {actionLoading ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    ) : isBlocked ? (
                      <>
                        <Check size={16} />
                        <span>Blocked</span>
                      </>
                    ) : (
                      <>
                        <UserMinus size={16} />
                        <span>Block</span>
                      </>
                    )}
                  </button>
                </Tooltip>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats & Tags */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="px-3 py-1.5 bg-[#1C2128] border border-[#30363D] rounded-lg text-sm">
              <span className="text-[#7D8590]">📰</span>
              <span className="ml-2 text-[#E1E7EF] font-medium">{source.article_count || 0} articles</span>
            </div>
            
            {source.is_trending && (
              <div className="px-3 py-1.5 bg-[#667eea]/10 border border-[#667eea]/30 rounded-lg text-sm">
                <span className="text-[#667eea] font-medium">🔥 Trending</span>
              </div>
            )}
            
            {source.category && (
              <div className="px-3 py-1.5 bg-[#1C2128] border border-[#30363D] rounded-lg text-sm">
                <span className="text-[#667eea]">{source.category}</span>
              </div>
            )}

            {isFollowing && (
              <div className="px-3 py-1.5 bg-[#667eea]/10 border border-[#667eea]/30 rounded-lg text-sm">
                <span className="text-[#667eea] font-medium">✓ Following</span>
              </div>
            )}

            {isBlocked && (
              <div className="px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-lg text-sm">
                <span className="text-red-400 font-medium">🚫 Blocked</span>
              </div>
            )}
          </div>
        </div>

        {/* Top Articles & Best Discussed - Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Most Upvoted Posts */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-[#667eea]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
              <h2 className="text-lg font-semibold text-[#E1E7EF]">Most upvoted posts</h2>
            </div>
            <div className="space-y-3">
              {topArticles.slice(0, 5).map((article) => (
                <div
                  key={article.id}
                  className="bg-[#161B22] border border-[#30363D] rounded-lg p-4 hover:border-[#667eea] transition-colors cursor-pointer"
                  onClick={() => window.open(article.url, '_blank')}
                >
                  <h3 className="font-medium text-[#E1E7EF] mb-2 line-clamp-2 text-sm">
                    {article.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-[#7D8590]">
                    <span className="flex items-center gap-1">
                      ⬆️ {article.upvotes}
                    </span>
                    <span className="flex items-center gap-1">
                      💬 {article.comment_count}
                    </span>
                    <span>{new Date(article.published_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best Discussed Posts */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-[#667eea]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <h2 className="text-lg font-semibold text-[#E1E7EF]">Best discussed posts</h2>
            </div>
            <div className="space-y-3">
              {discussedArticles.slice(0, 5).map((article) => (
                <div
                  key={article.id}
                  className="bg-[#161B22] border border-[#30363D] rounded-lg p-4 hover:border-[#667eea] transition-colors cursor-pointer"
                  onClick={() => window.open(article.url, '_blank')}
                >
                  <h3 className="font-medium text-[#E1E7EF] mb-2 line-clamp-2 text-sm">
                    {article.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-[#7D8590]">
                    <span className="flex items-center gap-1">
                      💬 {article.comment_count}
                    </span>
                    <span className="flex items-center gap-1">
                      ⬆️ {article.upvotes}
                    </span>
                    <span>{new Date(article.published_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All Articles Section */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[#E1E7EF]">All Articles</h2>
            
            {/* Sort Tabs */}
            <div className="flex items-center gap-2">
              {[
                { id: 'recent', label: 'Recent' },
                { id: 'top', label: 'Top' },
                { id: 'discussed', label: 'Discussed' }
              ].map((tab) => (
                <Tooltip key={tab.id} content={`Sort by ${tab.label.toLowerCase()}`}>
                  <button
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-[#667eea] text-white'
                        : 'bg-[#1C2128] text-[#7D8590] hover:bg-[#21262D]'
                    }`}
                  >
                    {tab.label}
                  </button>
                </Tooltip>
              ))}
            </div>
          </div>

          {/* Articles Grid */}
          {sortedArticles.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔭</div>
              <h3 className="text-xl font-semibold text-[#E1E7EF] mb-2">
                No articles yet
              </h3>
              <p className="text-[#7D8590]">
                Check back later for new content from this source
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-6">
              {sortedArticles.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  currentUser={currentUser}
                  onArticleUpdate={onArticleUpdate}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}