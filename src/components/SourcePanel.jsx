import React, { useState, useEffect } from 'react';
import { Search, X, ChevronDown, ChevronRight, Check } from 'lucide-react';
import api from '../services/api';

export default function SourcePanel({ onSourcesChange, selectedSources, isOpen, onToggle }) {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState(new Set(['best-practices', 'automation']));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const data = await api.getAllSources();
      
      // ✅ FIX: Ensure all source IDs are converted to strings for consistency
      const sourcesWithStringIds = (data.sources || []).map(source => ({
        ...source,
        id: String(source.id) // Convert to string
      }));
      
      console.log('📥 Loaded sources:', sourcesWithStringIds.length, 'sources');
      console.log('🔤 All IDs are strings:', sourcesWithStringIds.slice(0, 3).map(s => ({ id: s.id, type: typeof s.id })));
      
      setSources(sourcesWithStringIds);
    } catch (error) {
      console.error('❌ Error fetching sources:', error);
    } finally {
      setLoading(false);
    }
  };

  // Group sources by category
  const groupedSources = sources.reduce((acc, source) => {
    const category = source.category || 'other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(source);
    return acc;
  }, {});

  // Category metadata
  const categoryMeta = {
    'automation': { icon: '🤖', label: 'Automation' },
    'best-practices': { icon: '💡', label: 'Best Practices' },
    'performance': { icon: '⚡', label: 'Performance' },
    'api-testing': { icon: '🔌', label: 'API Testing' },
    'mobile': { icon: '📱', label: 'Mobile' },
    'security': { icon: '🔒', label: 'Security' },
    'community': { icon: '👥', label: 'Community' },
    'engineering': { icon: '⚙️', label: 'Engineering' },
    'testing': { icon: '🧪', label: 'Testing' },
    'other': { icon: '📚', label: 'Other' }
  };

  // Filter sources by search
  const filteredSources = Object.entries(groupedSources).reduce((acc, [category, categorySources]) => {
    const filtered = categorySources.filter(source =>
      source.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (filtered.length > 0) {
      acc[category] = filtered;
    }
    return acc;
  }, {});

  const toggleCategory = (category) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const toggleSource = async (sourceId) => {
    // ✅ FIX: Ensure consistent string comparison
    const stringId = String(sourceId);
    const stringSelectedSources = selectedSources.map(id => String(id));
    
    let newSelected;
    
    if (stringSelectedSources.includes(stringId)) {
      // Remove this source
      newSelected = stringSelectedSources.filter(id => id !== stringId);
      console.log('➖ Removed source:', stringId);
    } else {
      // Add this source
      newSelected = [...stringSelectedSources, stringId];
      console.log('➕ Added source:', stringId);
    }

    console.log('🔄 New selection:', newSelected.length, 'sources');

    onSourcesChange(newSelected);
    
    // Auto-save to backend
    await savePreferences(newSelected);
  };

  const selectAll = async () => {
    // ✅ FIX: Get all source IDs as strings
    const allSourceIds = sources.map(s => String(s.id));
    console.log('✅ Select all:', allSourceIds.length, 'sources');
    onSourcesChange(allSourceIds);
    await savePreferences(allSourceIds, 'all');
  };

  const deselectAll = async () => {
    console.log('❌ Deselect all');
    onSourcesChange([]);
    await savePreferences([], 'custom');
  };

  const savePreferences = async (sourceIds, mode = 'custom') => {
    try {
      setSaving(true);
      
      // ✅ FIX: Ensure all IDs are strings before sending
      const stringSourceIds = sourceIds.map(id => String(id));
      
      console.log('💾 Saving preferences:', {
        sourceIds: stringSourceIds.slice(0, 5),
        mode,
        count: stringSourceIds.length
      });
      
      await api.updateSourcePreferences({
        selectedSources: stringSourceIds,
        sourceFilterMode: mode
      });
      
      console.log('✅ Preferences saved successfully');
    } catch (error) {
      console.error('❌ Error saving preferences:', error);
    } finally {
      setSaving(false);
    }
  };

  // ✅ FIX: Convert both to strings for consistent comparison
  const selectedCount = selectedSources.map(id => String(id)).length;
  const totalCount = sources.length;

  if (!isOpen) {
    return null;
  }

  return (
    <div className="w-72 bg-[#161B22] border-r border-[#30363D] h-screen sticky top-0 overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[#30363D] flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">📰</span>
            <h2 className="text-lg font-bold text-[#E1E7EF]">My Sources</h2>
          </div>
          <button
            onClick={onToggle}
            className="lg:hidden p-1 hover:bg-[#21262D] rounded transition-colors"
          >
            <X size={18} className="text-[#7D8590]" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7D8590]" />
          <input
            type="text"
            placeholder="Search sources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#0E1217] border border-[#30363D] rounded-lg text-sm text-[#E1E7EF] placeholder-[#7D8590] focus:outline-none focus:border-[#667eea]"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-b border-[#30363D] flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-[#7D8590]">
            {selectedCount} of {totalCount} selected
          </span>
          {saving && (
            <span className="text-xs text-[#667eea]">Saving...</span>
          )}
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={selectAll}
            disabled={selectedCount === totalCount}
            className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#21262D] text-[#E1E7EF] hover:bg-[#30363D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Select All
          </button>
          <button
            onClick={deselectAll}
            disabled={selectedCount === 0}
            className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#21262D] text-[#E1E7EF] hover:bg-[#30363D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Source List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-[#667eea]"></div>
          </div>
        ) : (
          <div className="p-2">
            {Object.entries(filteredSources).map(([category, categorySources]) => (
              <div key={category} className="mb-1">
                {/* Category Header */}
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#21262D] rounded-lg transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    {expandedCategories.has(category) ? (
                      <ChevronDown size={16} className="text-[#7D8590]" />
                    ) : (
                      <ChevronRight size={16} className="text-[#7D8590]" />
                    )}
                    <span className="text-sm">
                      {categoryMeta[category]?.icon || '📁'}
                    </span>
                    <span className="text-sm font-semibold text-[#E1E7EF]">
                      {categoryMeta[category]?.label || category}
                    </span>
                  </div>
                  <span className="text-xs text-[#7D8590]">
                    {categorySources.length}
                  </span>
                </button>

                {/* Sources in Category */}
                {expandedCategories.has(category) && (
                  <div className="ml-6 mt-1 space-y-1">
                    {categorySources.map((source) => {
                      // ✅ FIX: Ensure consistent string comparison
                      const sourceStringId = String(source.id);
                      const stringSelectedSources = selectedSources.map(id => String(id));
                      const isSelected = stringSelectedSources.includes(sourceStringId);
                      
                      return (
                        <button
                          key={source.id}
                          onClick={() => toggleSource(source.id)}
                          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#21262D] rounded-lg transition-colors group text-left"
                        >
                          <div className={`
                            w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0
                            ${isSelected
                              ? 'bg-[#667eea] border-[#667eea]'
                              : 'border-[#30363D] group-hover:border-[#667eea]'
                            }
                          `}>
                            {isSelected && (
                              <Check size={12} className="text-white" />
                            )}
                          </div>
                          <span className="text-sm text-[#E1E7EF] truncate">
                            {source.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[#30363D] flex-shrink-0">
        <p className="text-xs text-[#7D8590] text-center">
          Changes save automatically
        </p>
      </div>
    </div>
  );
}