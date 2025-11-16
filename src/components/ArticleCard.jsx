import { useState } from 'react';
import { ExternalLink, ChevronUp, ChevronDown, MessageSquare } from 'lucide-react';
import BookmarkButton from './BookmarkButton';
import ArticleModal from './ArticleModal';

// 🎨 Generate consistent gradient based on text hash
const generateGradient = (text) => {
  if (!text) return 'from-blue-600/30 via-purple-600/30 to-pink-600/30';
  
  const hash = text.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  
  const gradients = [
    'from-blue-600/30 via-purple-600/30 to-pink-600/30',
    'from-green-600/30 via-teal-600/30 to-cyan-600/30',
    'from-orange-600/30 via-red-600/30 to-pink-600/30',
    'from-indigo-600/30 via-blue-600/30 to-purple-600/30',
    'from-yellow-600/30 via-orange-600/30 to-red-600/30',
    'from-purple-600/30 via-pink-600/30 to-red-600/30',
    'from-cyan-600/30 via-blue-600/30 to-indigo-600/30',
    'from-emerald-600/30 via-green-600/30 to-teal-600/30',
  ];
  
  return gradients[Math.abs(hash) % gradients.length];
};

// 🎭 Get emoji icon based on source
const getSourceIcon = (source) => {
  if (!source) return '📰';
  
  const sourceLower = source.toLowerCase();
  
  const icons = {
    'selenium': '🧪',
    'cypress': '🌲',
    'playwright': '🎭',
    'automation': '🤖',
    'testing': '🔬',
    'qa': '✅',
    'api': '🔌',
    'postman': '🔌',
    'performance': '⚡',
    'security': '🔒',
    'lambdatest': '🧪',
    'browserstack': '🌐',
    'applitools': '👁️',
    'katalon': '🔧',
    'dev.to': '💻',
    'reddit': '🗨️',
    'medium': '✍️',
    'google': '🔍',
    'netflix': '🎬',
    'spotify': '🎵',
    'uber': '🚗',
    'linkedin': '💼',
    'github': '🐙',
  };
  
  for (const [key, icon] of Object.entries(icons)) {
    if (sourceLower.includes(key)) return icon;
  }
  
  return '📰';
};

// 🎨 ArticleCard component with enhanced gradient placeholders
export default function ArticleCard({ article, currentUser, onArticleUpdate, onBookmarkChange }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localArticle, setLocalArticle] = useState(article);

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

  const handleReadPost = (e) => {
    e.stopPropagation();
    const articleUrl = localArticle.link || localArticle.url;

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

        {/* 🎨 Enhanced Image or Professional Gradient Placeholder */}
        {imageUrl ? (
          <div className="relative w-full h-48 bg-[#161B22] overflow-hidden">
            <img
              src={imageUrl}
              alt={localArticle.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement?.classList.add('hidden');
              }}
            />
            <div className="absolute bottom-3 left-3">
              <span className="px-3 py-1 bg-[#667eea]/90 text-white text-xs font-medium rounded-full uppercase tracking-wider backdrop-blur-sm">
                {localArticle.sourceName || localArticle.source || 'Article'}
              </span>
            </div>
          </div>
        ) : (
          <div className={`relative w-full h-48 bg-gradient-to-br ${generateGradient(localArticle.sourceName || localArticle.title)} overflow-hidden flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}>
            {/* Animated pattern overlay */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-32 h-32 bg-white rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 right-0 w-40 h-40 bg-white rounded-full blur-3xl"></div>
            </div>

            <div className="text-center relative z-10">
              <div className="text-6xl mb-3 opacity-90">
                {getSourceIcon(localArticle.sourceName || localArticle.source)}
              </div>
              <div className="text-white/90 text-xs font-medium uppercase tracking-wider px-4">
                {localArticle.sourceName || localArticle.source || 'Article'}
              </div>
            </div>

            <div className="absolute bottom-3 left-3">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-xs font-medium rounded-full uppercase tracking-wider border border-white/30">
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