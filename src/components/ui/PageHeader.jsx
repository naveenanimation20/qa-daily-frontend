import { ArrowLeft } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

// Sticky header used by secondary pages (Bookmarks, Sources, Profile, ...).
export default function PageHeader({ onBack, title, subtitle, icon, actions, children }) {
  return (
    <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex items-center gap-3 sm:gap-4">
          {onBack && (
            <button onClick={onBack} className="icon-btn flex-shrink-0" aria-label="Go back">
              <ArrowLeft size={20} />
            </button>
          )}
          {icon && <div className="flex-shrink-0">{icon}</div>}
          <div className="min-w-0 flex-1">
            <h1 className="headline text-xl sm:text-2xl font-semibold truncate">{title}</h1>
            {subtitle && <p className="text-xs sm:text-sm text-muted truncate">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
          <ThemeToggle className="flex-shrink-0" />
        </div>
        {children}
      </div>
    </header>
  );
}
