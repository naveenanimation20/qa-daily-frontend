import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from './Loading';

export default function Sources({ onBack, onSourceSelect }) {
  const [sources, setSources] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('trending');

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const data = await api.getSources();
      setSources(data);
      setError(null);
    } catch (err) {
      setError('Failed to load sources');
      console.error('Error fetching sources:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSourceClick = (sourceName) => {
    console.log('🔍 Source clicked:', sourceName);
    onSourceSelect(sourceName); // ✅ This now navigates to SourceDetail page
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E1217] flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0E1217] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-semibold text-[#E1E7EF] mb-2">{error}</h2>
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

  const tabs = [
    { id: 'trending', label: 'Trending', data: sources?.trending || [] },
    { id: 'popular', label: 'Popular', data: sources?.popular || [] },
    { id: 'recently-added', label: 'Recently Added', data: sources?.recentlyAdded || [] },
    { id: 'all', label: 'All Sources', data: sources?.all || [] }
  ];

  const currentData = tabs.find(t => t.id === activeTab)?.data || [];

  return (
    <div className="min-h-screen bg-[#0E1217]">
      {/* Header */}
      <div className="bg-[#0E1217]/95 backdrop-blur-lg border-b border-[#1C2128] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="text-[#7D8590] hover:text-[#E1E7EF] transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-[#E1E7EF]">Sources</h1>
                <p className="text-sm text-[#7D8590]">Discover quality QA & testing content sources</p>
              </div>
            </div>
            <div className="text-sm text-[#7D8590]">
              {sources?.total || 0} sources
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="mb-8">
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap
                  transition-all duration-200
                  ${activeTab === tab.id
                    ? 'bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white shadow-lg shadow-[#667eea]/30'
                    : 'bg-[#1C2128] text-[#E1E7EF] hover:bg-[#21262D] border border-[#30363D]'
                  }
                `}
              >
                {tab.label}
                <span className="ml-2 text-xs opacity-75">({tab.data.length})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sources Grid */}
        {currentData.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-2xl font-semibold text-[#E1E7EF] mb-2">
              No sources found
            </h2>
            <p className="text-[#7D8590]">
              Try switching to a different tab
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {currentData.map((source) => (
              <button
                key={source.id}
                onClick={() => handleSourceClick(source.name)}
                className="bg-[#161B22] border border-[#30363D] rounded-xl p-5 hover:border-[#667eea] hover:shadow-lg hover:shadow-[#667eea]/20 transition-all text-left group"
              >
                <div className="flex items-start gap-4">
                  {/* Logo */}
                  <div className="flex-shrink-0">
                    <img
                      src={source.logo}
                      alt={source.name}
                      className="w-12 h-12 rounded-lg object-cover bg-[#21262D]"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(source.name)}&background=667eea&color=fff&size=48`;
                      }}
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#E1E7EF] mb-1 truncate group-hover:text-[#667eea] transition-colors">
                      {source.name}
                    </h3>
                    
                    {/* Stats */}
                    <div className="flex items-center gap-3 text-xs text-[#7D8590]">
                      <span className="flex items-center gap-1">
                        📰 {source.article_count || 0} articles
                      </span>
                      {source.is_trending && (
                        <span className="flex items-center gap-1 text-[#667eea]">
                          🔥 Trending
                        </span>
                      )}
                    </div>

                    {/* Category badge */}
                    {source.category && (
                      <div className="mt-2">
                        <span className="inline-block px-2 py-1 text-xs rounded-md bg-[#667eea]/10 text-[#667eea] border border-[#667eea]/20">
                          {source.category}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}