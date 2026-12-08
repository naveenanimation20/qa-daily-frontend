import { useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';
import theme from '../../utils/theme';

export function useTheme() {
  return useSyncExternalStore(theme.subscribe, theme.getResolved);
}

// One-click light/dark switch. The first visit follows the OS setting;
// after a click the choice is remembered.
export default function ThemeToggle({ className = '' }) {
  const resolved = useTheme();
  const isDark = resolved === 'dark';
  return (
    <button
      type="button"
      onClick={() => theme.setPreference(isDark ? 'light' : 'dark')}
      className={`icon-btn ${className}`}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
