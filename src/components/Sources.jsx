import { useEffect, useMemo, useState } from 'react';
import { Search, Flame, Newspaper, RefreshCw } from 'lucide-react';
import api from '../services/api';
import PageHeader from './ui/PageHeader';
import SourceLogo from './ui/SourceLogo';
import EmptyState from './ui/EmptyState';
import { compactNumber } from '../utils/format';

export default function Sources({ onBack, onSourceSelect }) {
  const [sources, setSources] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('trending');
  const [query, setQuery] = useState('');

  const fetchSources = async () => {
    setLoading(true);
    try {
      setSources(await api.getSources());
      setError(null);
    } catch {
      setError('Failed to load sources');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const tabs = [
    { id: 'trending', label: 'Trending', data: sources?.trending || [] },
    { id: 'popular', label: 'Popular', data: sources?.popular || [] },
    { id: 'recently-added', label: 'Recently added', data: sources?.recentlyAdded || [] },
    { id: 'all', label: 'All', data: sources?.all || [] },
  ];

  const current = tabs.find((t) => t.id === activeTab)?.data || [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? current.filter((s) => s.name?.toLowerCase().includes(q)) : current;
  }, [current, query]);

  return (
    <div className="min-h-screen bg-canvas">
      <PageHeader
        onBack={onBack}
        title="Sources"
        subtitle="Discover quality QA & testing publishers"
        actions={
          sources?.total || sources?.all?.length ? (
            <span className="hidden sm:inline text-sm text-muted">
              {(sources.total || sources.all.length).toLocaleString()} sources
            </span>
          ) : null
        }
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
          <div role="tablist" className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={activeTab === tab.id ? 'chip-active' : 'chip-idle'}
              >
                {tab.label}
                <span className="text-xs opacity-60 tabular-nums">{tab.data.length}</span>
              </button>
            ))}
          </div>
          <div className="relative sm:ml-auto sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a source…"
              aria-label="Find a source"
              className="input py-2 pl-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card p-4 flex gap-3">
                <div className="skeleton h-12 w-12 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-2/3" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState
            icon="⚠️"
            title={error}
            action={
              <button onClick={fetchSources} className="btn-primary">
                <RefreshCw size={16} /> Try again
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState icon="📭" title="No sources found" description={query ? `Nothing matches “${query}”.` : 'Try another tab.'} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((source) => (
              <button
                key={source.id}
                onClick={() => onSourceSelect(source.name)}
                className="group card p-4 text-left flex items-start gap-3 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift"
              >
                <SourceLogo src={source.logo} name={source.name} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-fg truncate group-hover:text-brand-soft transition-colors">
                    {source.name}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Newspaper size={12} /> {compactNumber(source.article_count)} articles
                    </span>
                    {source.is_trending && (
                      <span className="inline-flex items-center gap-1 text-amber-400">
                        <Flame size={12} /> Trending
                      </span>
                    )}
                  </div>
                  {source.category && (
                    <span className="badge mt-2 bg-elevated text-muted border border-line normal-case tracking-normal font-medium">
                      {source.category.replace(/-/g, ' ')}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
