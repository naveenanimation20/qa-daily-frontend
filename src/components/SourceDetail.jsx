import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from './Loading';
import ArticleCard from './ArticleCard';

export default function SourceDetail({ sourceName, onBack, currentUser, onArticleUpdate }) {
  const [source, setSource] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('recent');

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
              
              {/* Follow/Block Buttons */}
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 bg-[#667eea] text-white rounded-lg hover:bg-[#5568d3] transition-colors text-sm font-medium">
                  Follow
                </button>
                <button className="px-4 py-2 bg-[#1C2128] border border-[#30363D] text-[#E1E7EF] rounded-lg hover:bg-[#21262D] transition-colors text-sm font-medium">
                  Block
                </button>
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
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-[#667eea] text-white'
                      : 'bg-[#1C2128] text-[#7D8590] hover:bg-[#21262D]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Articles Grid */}
          {sortedArticles.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">📭</div>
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