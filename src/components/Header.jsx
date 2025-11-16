import React, { useState, useEffect } from 'react';

export default function Header({ user, onLogout, onSearch, onSubmitClick, onProfileClick, onBookmarksClick, onSourcesClick }) {
  const [showMenu, setShowMenu] = useState(false);
  const [searchValue, setSearchValue] = useState('');

 // ✅ FIXED: Track if component just mounted
const [isInitialMount, setIsInitialMount] = useState(true);

useEffect(() => {
  // Skip the initial mount
  if (isInitialMount) {
    setIsInitialMount(false);
    return;
  }
  
  const timer = setTimeout(() => {
    if (onSearch) {
      onSearch(searchValue);
    }
  }, 500);

  return () => clearTimeout(timer);
}, [searchValue, onSearch, isInitialMount]);

  // Get user initials for avatar
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // ✅ NEW: Get profile image (check both profile_image and avatar)
  const getProfileImage = () => {
    return user?.profile_image || user?.avatar || null;
  };

  const profileImage = getProfileImage();

  return (
  <header className="bg-[#0E1217]/95 backdrop-blur-lg border-b border-[#1C2128] sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center">
            <span className="text-white font-bold text-lg">QD</span>
          </div>
          <h1 className="text-xl font-bold text-[#E1E7EF]">QA Daily</h1>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-[600px] relative">
          <svg 
            className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#7D8590]"
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-12 pr-4 py-3 bg-[#1C2128] border border-[#30363D] rounded-xl text-[#E1E7EF] text-[15px] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] focus:bg-[#21262D] transition-all"
          />
        </div>

        {/* Submit Button */}
        <button
          onClick={onSubmitClick}
          className="hidden md:block px-6 py-3 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white font-semibold text-[15px] rounded-xl hover:shadow-lg hover:shadow-[#667eea]/40 hover:-translate-y-0.5 transition-all"
        >
          Submit Article
        </button>

        {/* User Menu */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-3 hover:bg-[#1C2128] px-3 py-2 rounded-lg transition-colors"
          >
            {/* Avatar - ✅ FIXED: Show profile image if available */}
            {profileImage ? (
              <img 
                src={profileImage} 
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover border-2 border-[#667eea]/30"
                onError={(e) => {
                  // Fallback to initials if image fails to load
                  e.target.style.display = 'none';
                  e.target.nextElementSibling.style.display = 'flex';
                }}
              />
            ) : null}
            
            {/* Fallback to initials */}
            <div 
              className="w-9 h-9 bg-gradient-to-br from-[#667eea] to-[#764ba2] rounded-full flex items-center justify-center text-white font-semibold text-sm"
              style={{ display: profileImage ? 'none' : 'flex' }}
            >
              {getInitials(user.name)}
            </div>
            
            {/* Dropdown Icon */}
            <svg 
              className={`w-4 h-4 text-[#7D8590] transition-transform hidden sm:block ${showMenu ? 'rotate-180' : ''}`}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {showMenu && (
            <>
              {/* Backdrop */}
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowMenu(false)}
              />
              
              {/* Menu */}
              <div className="absolute right-0 mt-2 w-64 bg-[#161B22] border border-[#30363D] rounded-xl shadow-2xl z-20">
                {/* User Info */}
                <div className="px-4 py-3 border-b border-[#30363D]">
                  <p className="text-sm font-medium text-[#E1E7EF]">{user.name}</p>
                  <p className="text-xs text-[#7D8590]">{user.email}</p>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  {/* Profile Button */}
                  <button
                    className="w-full px-4 py-2 text-left text-sm text-[#E1E7EF] hover:bg-[#21262D] flex items-center gap-3 transition-colors"
                    onClick={() => {
                      setShowMenu(false);
                      onProfileClick();
                    }}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    My Profile
                  </button>

                  {/* Submit Article Button */}
                  <button
                    className="w-full px-4 py-2 text-left text-sm text-[#E1E7EF] hover:bg-[#21262D] flex items-center gap-3 transition-colors"
                    onClick={() => {
                      setShowMenu(false);
                      onSubmitClick();
                    }}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Submit Article
                  </button>

                  {/* Bookmarks Button */}
                  <button
                    className="w-full px-4 py-2 text-left text-sm text-[#E1E7EF] hover:bg-[#21262D] flex items-center gap-3 transition-colors"
                    onClick={() => {
                      setShowMenu(false);
                      onBookmarksClick();
                    }}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                    Bookmarks
                  </button>

                  {/* ✅ Sources Button - NEW */}
                  <button
                    className="w-full px-4 py-2 text-left text-sm text-[#E1E7EF] hover:bg-[#21262D] flex items-center gap-3 transition-colors"
                    onClick={() => {
                      setShowMenu(false);
                      onSourcesClick();
                    }}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    Sources
                  </button>
                </div>

                {/* Logout */}
                <div className="border-t border-[#30363D] py-2">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-[#21262D] flex items-center gap-3 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  </header>
);
}