import { Clock, Sparkles, Flame } from 'lucide-react';

export const FEED_MODES = [
  { id: 'latest', name: 'Latest', icon: Clock },
  { id: 'foryou', name: 'For you', icon: Sparkles },
  { id: 'trending', name: 'Trending', icon: Flame },
];

// The three ways to read the front page. A segmented control, so it reads as
// "how is this page sorted" rather than another section.
export default function FeedTabs({ mode, onChange }) {
  return (
    <div role="tablist" aria-label="Feed" className="inline-flex rounded-lg border border-line bg-surface p-0.5">
      {FEED_MODES.map(({ id, name, icon: Icon }) => {
        const active = mode === id;
        return (
          <button
            key={id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors ${
              active ? 'bg-fg text-canvas font-semibold' : 'text-muted font-medium hover:text-fg'
            }`}
          >
            <Icon size={14} aria-hidden="true" />
            {name}
          </button>
        );
      })}
    </div>
  );
}
