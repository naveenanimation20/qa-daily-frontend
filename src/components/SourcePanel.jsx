import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ChevronRight, Check } from 'lucide-react';
import api from '../services/api';
import toast from '../utils/toast';
import Spinner from './ui/Spinner';
import { compactNumber } from '../utils/format';
import MakerTools from './MakerTools';

const CATEGORY_META = {
  automation: { icon: '🤖', label: 'Automation', order: 1 },
  'best-practices': { icon: '💡', label: 'Best Practices', order: 2 },
  performance: { icon: '⚡', label: 'Performance', order: 3 },
  'api-testing': { icon: '🔌', label: 'API Testing', order: 4 },
  'ai-testing': { icon: '✨', label: 'AI Testing', order: 5 },
  mobile: { icon: '📱', label: 'Mobile', order: 6 },
  security: { icon: '🔒', label: 'Security', order: 7 },
  devops: { icon: '🚀', label: 'DevOps', order: 8 },
  community: { icon: '👥', label: 'Community', order: 9 },
  engineering: { icon: '⚙️', label: 'Engineering', order: 10 },
  testing: { icon: '🧪', label: 'Testing', order: 11 },
  other: { icon: '📚', label: 'Other', order: 99 },
};

// The backend lists a few publishers twice under different ids (an old feed
// and a newer one). Show each name once; its checkbox covers every id.
function mergeByName(list) {
  const byName = new Map();
  list.forEach((raw) => {
    const id = String(raw.id);
    const count = raw.article_count == null ? null : Number(raw.article_count);
    const key = (raw.name || id).trim().toLowerCase();
    const existing = byName.get(key);
    if (!existing) {
      byName.set(key, { key, name: raw.name || id, category: raw.category, ids: [id], count, best: count ?? -1 });
      return;
    }
    existing.ids.push(id);
    if (count != null) existing.count = (existing.count || 0) + count;
    // Use the category of the feed that actually has articles.
    if ((count ?? -1) > existing.best) {
      existing.best = count;
      existing.category = raw.category;
    }
  });
  // Busiest sources first; ones with no articles yet sink to the bottom.
  return [...byName.values()].sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || a.name.localeCompare(b.name));
}

function SourcePanel({ onSourcesChange, selectedSources, isOpen, onToggle }) {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expanded, setExpanded] = useState(() => new Set());
  const [saving, setSaving] = useState(false);
  const saveTimer = useRef(null);

  const loadSources = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setLoadFailed(false);
    api
      .getSources()
      .then((data) => {
        if (!cancelled) setSources(mergeByName(data?.all || data?.sources || []));
      })
      .catch(() => !cancelled && setLoadFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => loadSources(), [loadSources]);
  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const selectedSet = useMemo(() => new Set((selectedSources || []).map(String)), [selectedSources]);

  // Saved preferences can contain ids of sources that were removed or renamed.
  // Filtering by those silently empties the feed, so drop them once the list loads.
  const knownIds = useMemo(() => new Set(sources.flatMap((s) => s.ids)), [sources]);
  const prunedRef = useRef(false);

  // Debounced persistence: rapid toggles send one request with the final state
  // instead of racing several PUTs that could land out of order.
  const persist = useCallback((ids, mode) => {
    clearTimeout(saveTimer.current);
    setSaving(true);
    saveTimer.current = setTimeout(async () => {
      try {
        await api.updateSourcePreferences({ selectedSources: ids, sourceFilterMode: mode });
      } catch {
        toast.error('Could not save your source preferences');
      } finally {
        setSaving(false);
      }
    }, 600);
  }, []);

  const apply = useCallback(
    (ids, mode = 'custom') => {
      onSourcesChange(ids);
      persist(ids, mode);
    },
    [onSourcesChange, persist]
  );

  useEffect(() => {
    if (prunedRef.current || knownIds.size === 0 || selectedSet.size === 0) return;
    prunedRef.current = true;
    const valid = [...selectedSet].filter((id) => knownIds.has(id));
    if (valid.length !== selectedSet.size) apply(valid);
  }, [knownIds, selectedSet, apply]);

  const isOn = (source) => source.ids.every((id) => selectedSet.has(id));

  const toggleSource = (source) => {
    const next = new Set(selectedSet);
    const on = isOn(source);
    source.ids.forEach((id) => (on ? next.delete(id) : next.add(id)));
    apply([...next]);
  };

  const toggleCategoryAll = (categorySources) => {
    const ids = categorySources.flatMap((s) => s.ids);
    const allOn = ids.every((id) => selectedSet.has(id));
    const next = new Set(selectedSet);
    ids.forEach((id) => (allOn ? next.delete(id) : next.add(id)));
    apply([...next]);
  };

  const toggleExpanded = (category) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(category) ? next.delete(category) : next.add(category);
      return next;
    });

  const grouped = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groups = {};
    sources.forEach((s) => {
      if (q && !s.name.toLowerCase().includes(q)) return;
      const cat = s.category || 'other';
      (groups[cat] ||= []).push(s);
    });
    return Object.entries(groups).sort(
      (a, b) => (CATEGORY_META[a[0]]?.order || 999) - (CATEGORY_META[b[0]]?.order || 999)
    );
  }, [sources, searchQuery]);

  const searching = searchQuery.trim().length > 0;
  const selectedCount = sources.filter(isOn).length;
  const totalCount = sources.length;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm lg:hidden animate-fade-in" onClick={onToggle} />
      )}

      <aside
        aria-label="My sources"
        className={`${isOpen ? 'flex' : 'hidden'} flex-col bg-surface border-r border-line w-[86vw] max-w-[300px] lg:w-72
          fixed inset-y-0 left-0 z-50 animate-slide-in-left shadow-pop
          lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:animate-none lg:shadow-none flex-shrink-0`}
      >
        <div className="p-4 border-b border-line flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="dateline text-fg">My sources</h2>
            <button onClick={onToggle} className="icon-btn h-8 w-8" aria-label="Close sources panel">
              <X size={18} />
            </button>
          </div>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
            <input
              type="text"
              placeholder="Filter sources…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input py-2 pl-9 rounded-lg"
              aria-label="Filter sources"
            />
          </div>
        </div>

        <div className="px-4 py-3 border-b border-line flex-shrink-0">
          <div className="flex items-center justify-between mb-2.5 text-xs">
            <span className="text-muted">
              {selectedCount === 0 ? (
                <>Showing <span className="text-fg font-medium">all sources</span></>
              ) : (
                <>
                  <span className="text-fg font-medium">{selectedCount}</span> of {totalCount} selected
                </>
              )}
            </span>
            {saving && (
              <span className="flex items-center gap-1.5 text-brand-soft">
                <Spinner size={10} /> Saving
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => apply([...knownIds], 'all')}
              disabled={totalCount === 0 || selectedCount === totalCount}
              className="btn-secondary btn-sm flex-1"
            >
              Select all
            </button>
            <button onClick={() => apply([])} disabled={selectedCount === 0} className="btn-secondary btn-sm flex-1">
              Clear
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="flex justify-center py-10">
              <Spinner size={22} />
            </div>
          ) : loadFailed ? (
            <div className="text-center py-10">
              <p className="text-sm text-muted mb-3">Couldn’t load sources</p>
              <button onClick={loadSources} className="btn-secondary btn-sm">
                Retry
              </button>
            </div>
          ) : grouped.length === 0 ? (
            <p className="text-center text-sm text-muted py-10">
              {searchQuery ? `No sources match “${searchQuery}”` : 'No sources available'}
            </p>
          ) : (
            grouped.map(([category, list]) => {
              const meta = CATEGORY_META[category] || { icon: '📁', label: category };
              const isExpanded = searching || expanded.has(category);
              const selectedIn = list.filter(isOn).length;
              const allOn = selectedIn === list.length;
              return (
                <div key={category} className="mb-0.5">
                  <div className="flex items-center rounded-lg hover:bg-raised transition-colors">
                    <button
                      onClick={() => toggleExpanded(category)}
                      aria-expanded={isExpanded}
                      className="flex-1 flex items-center gap-2 px-2.5 py-2 text-left min-w-0"
                    >
                      <ChevronRight
                        size={15}
                        className={`text-subtle transition-transform flex-shrink-0 ${isExpanded ? 'rotate-90' : ''}`}
                      />
                      <span className="text-sm font-medium text-fg truncate">{meta.label}</span>
                    </button>
                    <button
                      onClick={() => toggleCategoryAll(list)}
                      title={allOn ? 'Deselect all in category' : 'Select all in category'}
                      className={`mr-2 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                        selectedIn > 0 ? 'bg-brand-tint text-brand-soft' : 'text-subtle hover:text-fg'
                      }`}
                    >
                      {selectedIn}/{list.length}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="ml-5 pl-2 border-l border-line my-1 space-y-0.5">
                      {list.map((source) => {
                        const on = isOn(source);
                        const empty = source.count === 0;
                        return (
                          <button
                            key={source.key}
                            role="checkbox"
                            aria-checked={on}
                            onClick={() => toggleSource(source)}
                            title={empty ? 'No articles from this source yet' : undefined}
                            className="group w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg hover:bg-raised transition-colors text-left"
                          >
                            <span
                              className={`h-4 w-4 rounded flex items-center justify-center flex-shrink-0 border transition-colors ${
                                on ? 'bg-brand border-brand' : 'border-line-strong group-hover:border-brand'
                              }`}
                            >
                              {on && <Check size={12} className="text-white" strokeWidth={3} />}
                            </span>
                            <span
                              className={`flex-1 text-sm truncate ${
                                on ? 'text-fg' : empty ? 'text-subtle' : 'text-muted group-hover:text-fg'
                              }`}
                            >
                              {source.name}
                            </span>
                            {source.count != null && (
                              <span className="text-[11px] tabular-nums text-subtle flex-shrink-0">
                                {compactNumber(source.count)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <MakerTools />
      </aside>
    </>
  );
}

export default memo(SourcePanel);

const GUEST_PERKS = ['Pick the blogs in your feed', 'A For You feed that learns', 'Save stories for later', 'The Morning Brief email'];

// The left panel for readers who are not signed in: why to sign up, then the
// tools list.
export function GuestPanel({ isOpen, onToggle, onSignUp, onSignIn }) {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm lg:hidden animate-fade-in" onClick={onToggle} />
      )}
      <aside
        aria-label="My sources"
        className={`${isOpen ? 'flex' : 'hidden'} flex-col bg-surface border-r border-line w-[86vw] max-w-[300px] lg:w-72
          fixed inset-y-0 left-0 z-50 animate-slide-in-left shadow-pop
          lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:animate-none lg:shadow-none flex-shrink-0`}
      >
        <div className="p-4 border-b border-line flex-shrink-0 flex items-center justify-between">
          <h2 className="dateline text-fg">My sources</h2>
          <button onClick={onToggle} className="icon-btn h-8 w-8" aria-label="Close sources panel">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="rounded-xl bg-brand-tint/60 border border-brand/15 p-4">
            <p className="kicker">Make QA Daily yours</p>
            <p className="headline mt-1.5 text-lg font-semibold leading-snug">Choose the blogs you trust</p>
            <ul className="mt-3 space-y-1.5">
              {GUEST_PERKS.map((perk) => (
                <li key={perk} className="flex items-start gap-2 text-sm text-muted">
                  <Check size={15} className="mt-0.5 text-brand flex-shrink-0" strokeWidth={2.5} />
                  {perk}
                </li>
              ))}
            </ul>
            <button onClick={onSignUp} className="btn-primary w-full h-10 rounded-lg mt-4">
              Create free account
            </button>
            <button onClick={onSignIn} className="btn-ghost w-full h-9 mt-1.5 text-sm">
              I already have an account
            </button>
          </div>
        </div>

        <MakerTools />
      </aside>
    </>
  );
}
