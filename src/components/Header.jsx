import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, X, Plus, User, Bookmark, Layers, LogOut, ChevronDown, PanelLeft, BookOpen, ShieldCheck } from 'lucide-react';
import ThemeToggle from './ui/ThemeToggle';
import LogoMark from './ui/LogoMark';
import Avatar from './ui/Avatar';
import useClickOutside from '../hooks/useClickOutside';

export function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2 flex-shrink-0 select-none" aria-label="QA Daily">
      <LogoMark size={32} />
      {!compact && (
        <span className="hidden sm:inline font-display text-[22px] font-semibold tracking-tight text-fg">
          QA <span className="italic font-medium text-brand">Daily</span>
        </span>
      )}
    </div>
  );
}

export default function Header({
  user,
  onLogout,
  onSearch,
  searchQuery = '',
  onSubmitClick,
  onProfileClick,
  onBookmarksClick,
  onSourcesClick,
  onBooksClick,
  onAdminClick,
  onToggleSourcePanel,
  sourcePanelOpen,
  onSignIn,
  onSignUp,
  onLogoClick,
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [searchValue, setSearchValue] = useState(searchQuery);
  const menuRef = useRef(null);
  const inputRef = useRef(null);
  const firstRun = useRef(true);

  const closeMenu = useCallback(() => setShowMenu(false), []);
  useClickOutside(menuRef, closeMenu, showMenu);

  // Debounced search (skip the initial mount so we don't trigger a redundant fetch).
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    const t = setTimeout(() => onSearch?.(searchValue.trim()), 400);
    return () => clearTimeout(t);
  }, [searchValue, onSearch]);

  // Keep the box in sync when the search is cleared from outside
  // (e.g. "Reset filters").
  useEffect(() => {
    setSearchValue((current) => (current.trim() === searchQuery ? current : searchQuery));
  }, [searchQuery]);

  // "/" focuses search, like most content sites.
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && !document.activeElement?.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (fn) => () => {
    setShowMenu(false);
    fn?.();
  };

  const profileImage = user?.profile_image || user?.avatar || null;

  return (
    <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur-md border-b border-line">
      <div className="px-3 sm:px-6 lg:px-8 h-16 flex items-center gap-2 sm:gap-4">
        {onToggleSourcePanel && (
          <button
            onClick={onToggleSourcePanel}
            className={`icon-btn flex-shrink-0 ${sourcePanelOpen ? 'lg:text-brand-soft lg:bg-brand-tint' : ''}`}
            aria-label={sourcePanelOpen ? 'Hide sources panel' : 'Show sources panel'}
            aria-expanded={sourcePanelOpen}
            title="My sources"
          >
            <PanelLeft size={20} />
          </button>
        )}

        <a
          href="/"
          onClick={(e) => {
            if (!onLogoClick || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            onLogoClick();
          }}
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          aria-label="QA Daily front page"
        >
          <Logo />
        </a>

        {/* Search */}
        <div className="flex-1 min-w-0 max-w-xl relative mx-auto">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchValue('');
                e.currentTarget.blur();
              }
            }}
            placeholder="Search articles…"
            aria-label="Search articles"
            className="w-full min-w-0 h-10 pl-10 pr-3 sm:pr-10 rounded-lg bg-surface border border-line text-sm text-fg placeholder-subtle focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-colors [&::-webkit-search-cancel-button]:hidden"
          />
          {searchValue ? (
            <button
              onClick={() => {
                setSearchValue('');
                inputRef.current?.focus();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-subtle hover:text-fg"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          ) : (
            <kbd className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 h-5 items-center rounded border border-line px-1.5 text-[11px] text-subtle font-sans">
              /
            </kbd>
          )}
        </div>

        <nav className="flex items-center gap-1 flex-shrink-0" aria-label="Main">
          <button
            onClick={onSourcesClick}
            className="icon-btn md:w-auto md:px-3 md:gap-2 text-sm font-medium"
            aria-label="Browse sources"
            title="Browse sources"
          >
            <Layers size={18} />
            <span className="hidden md:inline">Sources</span>
          </button>
          {onBooksClick && (
            <button
              onClick={onBooksClick}
              className="icon-btn hidden min-[375px]:inline-flex md:w-auto md:px-3 md:gap-2 text-sm font-medium"
              aria-label="Books for testers"
              title="Books for testers"
            >
              <BookOpen size={18} />
              <span className="hidden md:inline">Books</span>
            </button>
          )}
          <button
            onClick={onBookmarksClick}
            className="icon-btn hidden sm:inline-flex md:w-auto md:px-3 md:gap-2 text-sm font-medium"
            aria-label="Bookmarks"
            title="Bookmarks"
          >
            <Bookmark size={18} />
            <span className="hidden lg:inline">Bookmarks</span>
          </button>
          <ThemeToggle />
        </nav>

        {!user ? (
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={onSignIn} className="btn-ghost hidden sm:inline-flex h-10 px-3">
              Sign in
            </button>
            <button onClick={onSignUp} className="btn-primary h-10 rounded-lg px-3 sm:px-4">
              Sign up
            </button>
          </div>
        ) : (
          <>
          <button onClick={onSubmitClick} className="btn-primary hidden md:inline-flex h-10 rounded-lg">
            <Plus size={16} />
            Submit
          </button>

          {/* User menu */}
          <div className="relative flex-shrink-0" ref={menuRef}>
            <button
              onClick={() => setShowMenu((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={showMenu}
              aria-label="Account menu"
              className="flex items-center gap-1.5 rounded-full p-0.5 pr-1 sm:pr-2 hover:bg-raised transition-colors"
            >
              <Avatar src={profileImage} name={user?.name || user?.email} size="sm" className="ring-2 ring-brand/30" />
              <ChevronDown size={15} className={`text-muted hidden sm:block transition-transform ${showMenu ? 'rotate-180' : ''}`} />
            </button>

            {showMenu && (
              <div className="menu right-0 mt-2 w-64 p-1.5" role="menu">
                <div className="flex items-center gap-3 px-3 py-2.5 mb-1 border-b border-line">
                  <Avatar src={profileImage} name={user?.name || user?.email} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-fg truncate">{user?.name || 'Your account'}</p>
                    <p className="text-xs text-muted truncate">{user?.email}</p>
                  </div>
                </div>
                <button role="menuitem" className="menu-item" onClick={go(onProfileClick)}>
                  <User size={16} className="text-muted" /> My profile
                </button>
                <button role="menuitem" className="menu-item" onClick={go(onBookmarksClick)}>
                  <Bookmark size={16} className="text-muted" /> Bookmarks
                </button>
                <button role="menuitem" className="menu-item" onClick={go(onSourcesClick)}>
                  <Layers size={16} className="text-muted" /> Browse sources
                </button>
                {onBooksClick && (
                  <button role="menuitem" className="menu-item" onClick={go(onBooksClick)}>
                    <BookOpen size={16} className="text-muted" /> Bookshelf
                  </button>
                )}
                {onAdminClick && (
                  <button role="menuitem" className="menu-item" onClick={go(onAdminClick)}>
                    <ShieldCheck size={16} className="text-muted" /> Admin stats
                  </button>
                )}
                <button role="menuitem" className="menu-item md:hidden" onClick={go(onSubmitClick)}>
                  <Plus size={16} className="text-muted" /> Submit article
                </button>
                <div className="my-1 border-t border-line" />
                <button role="menuitem" className="menu-item text-red-600" onClick={go(onLogout)}>
                  <LogOut size={16} /> Log out
                </button>
              </div>
            )}
          </div>
          </>
        )}
      </div>
    </header>
  );
}
