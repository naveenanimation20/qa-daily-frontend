import { useState, useRef, useEffect } from 'react';
import { User, Calendar, MessageSquare, ThumbsUp, Award } from 'lucide-react';
import api from '../services/api';

/**
 * ProfileHoverCard Component
 * Shows user profile info on hover over username
 * Usage: <ProfileHoverCard userId={userId}>Username</ProfileHoverCard>
 */
export default function ProfileHoverCard({ 
  userId, 
  username,
  children,
  className = ''
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  
  const timeoutRef = useRef(null);
  const hoverTimeoutRef = useRef(null);
  const triggerRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    // Delay showing the card
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      calculatePosition();
      if (!profileData && !loading) {
        fetchProfileData();
      }
    }, 500);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Delay hiding to allow moving mouse to card
    hoverTimeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 300);
  };

  const handleCardMouseEnter = () => {
    // Cancel hide timeout when hovering over card
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
  };

  const handleCardMouseLeave = () => {
    setIsVisible(false);
  };

  const calculatePosition = () => {
    if (!triggerRef.current) return;

    const rect = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const cardHeight = 280; // Approximate card height

    // Position below by default
    let top = rect.bottom + 8;
    let left = rect.left;

    // If card would go off bottom of screen, position above
    if (top + cardHeight > viewportHeight) {
      top = rect.top - cardHeight - 8;
    }

    // Ensure card doesn't go off right side
    const maxLeft = window.innerWidth - 320; // Card width is 320px
    left = Math.min(left, maxLeft);

    setPosition({ top, left });
  };

  const fetchProfileData = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const data = await api.getUserProfile(userId);
      setProfileData(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInitial = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return 'Recently';
    const joined = new Date(date);
    return joined.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <>
      <span
        ref={triggerRef}
        className={`inline-block cursor-pointer hover:text-[#667eea] transition-colors ${className}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children || username}
      </span>

      {isVisible && (
        <div
          ref={cardRef}
          className="fixed z-[10001] w-80 bg-[#161B22] border border-[#30363D] rounded-xl shadow-2xl overflow-hidden animate-in fade-in duration-200"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`
          }}
          onMouseEnter={handleCardMouseEnter}
          onMouseLeave={handleCardMouseLeave}
        >
          {loading ? (
            <div className="p-6 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#667eea]"></div>
            </div>
          ) : profileData ? (
            <>
              {/* Header with gradient background */}
              <div className="h-20 bg-gradient-to-br from-[#667eea] to-[#764ba2]"></div>
              
              {/* Profile content */}
              <div className="relative px-6 pb-6">
                {/* Profile picture */}
                <div className="absolute -top-12 left-6">
                  {profileData.profile_image ? (
                    <img
                      src={profileData.profile_image}
                      alt={profileData.name}
                      className="w-20 h-20 rounded-full border-4 border-[#161B22] object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const parent = e.target.parentElement;
                        const fallback = document.createElement('div');
                        fallback.className = 'w-20 h-20 rounded-full border-4 border-[#161B22] bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center';
                        fallback.innerHTML = `<span class="text-white text-2xl font-bold">${getInitial(profileData.name)}</span>`;
                        parent.appendChild(fallback);
                      }}
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full border-4 border-[#161B22] bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center">
                      <span className="text-white text-2xl font-bold">
                        {getInitial(profileData.name)}
                      </span>
                    </div>
                  )}
                </div>

                {/* User info */}
                <div className="pt-10">
                  <h3 className="text-lg font-bold text-[#E1E7EF] mb-1">
                    {profileData.name || 'Anonymous'}
                  </h3>
                  {profileData.email && (
                    <p className="text-sm text-[#7D8590] mb-3">
                      {profileData.email}
                    </p>
                  )}

                  {/* Bio */}
                  {profileData.bio && (
                    <p className="text-sm text-[#7D8590] mb-4 line-clamp-2">
                      {profileData.bio}
                    </p>
                  )}

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-[#0E1217] rounded-lg p-3 border border-[#30363D]">
                      <div className="flex items-center gap-2 text-[#7D8590] text-xs mb-1">
                        <MessageSquare size={14} />
                        <span>Comments</span>
                      </div>
                      <p className="text-xl font-bold text-[#E1E7EF]">
                        {profileData.stats?.comments || 0}
                      </p>
                    </div>

                    <div className="bg-[#0E1217] rounded-lg p-3 border border-[#30363D]">
                      <div className="flex items-center gap-2 text-[#7D8590] text-xs mb-1">
                        <ThumbsUp size={14} />
                        <span>Upvotes</span>
                      </div>
                      <p className="text-xl font-bold text-[#E1E7EF]">
                        {profileData.stats?.upvotes || 0}
                      </p>
                    </div>
                  </div>

                  {/* Additional info */}
                  <div className="space-y-2 text-xs text-[#7D8590]">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} />
                      <span>Joined {formatDate(profileData.created_at)}</span>
                    </div>
                    
                    {profileData.stats?.articles_submitted > 0 && (
                      <div className="flex items-center gap-2">
                        <Award size={14} />
                        <span>{profileData.stats.articles_submitted} articles submitted</span>
                      </div>
                    )}
                  </div>

                  {/* View Profile Button */}
                  <button
                    onClick={() => {
                      // Navigate to profile page (implement based on your routing)
                      window.location.href = `/profile/${userId}`;
                    }}
                    className="w-full mt-4 px-4 py-2 bg-[#667eea] text-white text-sm font-medium rounded-lg hover:bg-[#5568d3] transition-colors"
                  >
                    View Full Profile
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 text-center">
              <User className="w-12 h-12 text-[#7D8590] mx-auto mb-2" />
              <p className="text-sm text-[#7D8590]">Profile not available</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}