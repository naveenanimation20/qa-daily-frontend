// Theme preference: 'light', 'dark' or 'system' (follows the OS setting).
const KEY = 'theme';
const listeners = new Set();
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function readPreference() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
}

let preference = readPreference();

const resolve = (pref) => (pref === 'system' ? (media?.matches ? 'dark' : 'light') : pref);

function apply() {
  const resolved = resolve(preference);
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', resolved === 'dark' ? '#0B1120' : '#FFFFFF');
  listeners.forEach((fn) => fn());
}

media?.addEventListener?.('change', () => preference === 'system' && apply());

// Keep several open tabs (or the extension new-tab page) in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    preference = readPreference();
    apply();
  });
}

const theme = {
  getPreference: () => preference,
  getResolved: () => resolve(preference),
  setPreference(next) {
    preference = next;
    try {
      if (next === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
    apply();
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  init: apply,
};

export default theme;
