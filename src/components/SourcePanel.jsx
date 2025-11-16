import React, { useState, useEffect, useCallback, memo, useRef } from 'react';
import { Search, X, ChevronDown, ChevronRight, Check } from 'lucide-react';
import api from '../services/api';

// ✅ BULLETPROOF: Custom comparison with detailed logging
const arePropsEqual = (prevProps, nextProps) => {
  // Log every comparison for debugging
  console.log('🔍 SourcePanel: Checking if should re-render...');
  
  // Check isOpen
  if (prevProps.isOpen !== nextProps.isOpen) {
    console.log('❌ Re-render: isOpen changed', prevProps.isOpen, '→', nextProps.isOpen);
    return false;
  }
  
  // Check onToggle reference
  if (prevProps.onToggle !== nextProps.onToggle) {
    console.log('❌ Re-render: onToggle function changed');
    return false;
  }
  
  // Check onSourcesChange reference
  if (prevProps.onSourcesChange !== nextProps.onSourcesChange) {
    console.log('❌ Re-render: onSourcesChange function changed');
    return false;
  }
  
  // ✅ Deep compare selectedSources arrays
  const prevIds = (prevProps.selectedSources || []).map(id => String(id)).sort().join(',');
  const nextIds = (nextProps.selectedSources || []).map(id => String(id)).sort().join(',');
  
  if (prevIds !== nextIds) {
    console.log('❌ Re-render: selectedSources changed');
    console.log('  Previous:', prevIds || '(empty)');
    console.log('  Next:', nextIds || '(empty)');
    return false;
  }
  
  // All checks passed - skip re-render!
  console.log('✅ SourcePanel: Props identical, SKIPPING re-render');
  return true;
};

const SourcePanel = ({ onSourcesChange, selectedSources, isOpen, onToggle }) => {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // ✅ CRITICAL: This state MUST persist
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  
  const [saving, setSaving] = useState(false);
  
  // Log when component actually renders
  const renderCount = useRef(0);
  renderCount.current++;
  
  useEffect(() => {
    console.log(`🎨 SourcePanel RENDER #${renderCount.current} - Expanded:`, Array.from(expandedCategories));
  });

  useEffect(() => {
    fetchSources();
  }, []);

  const fetchSources = async () => {
    try {
      setLoading(true);
      const data = await api.getAllSources();
      const sourcesWithStringIds = (data.sources || []).map(source => ({
        ...source,
        id: String(source.id)
      }));
      console.log('📥 Loaded sources:', sourcesWithStringIds.length, 'sources');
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
    'automation': { icon: '🤖', label: 'Automation', order: 1 },
    'best-practices': { icon: '💡', label: 'Best Practices', order: 2 },
    'performance': { icon: '⚡', label: 'Performance', order: 3 },
    'api-testing': { icon: '🔌', label: 'API Testing', order: 4 },
    'mobile': { icon: '📱', label: 'Mobile', order: 5 },
    'security': { icon: '🔒', label: 'Security', order: 6 },
    'devops': { icon: '🚀', label: 'DevOps', order: 7 },
    'community': { icon: '👥', label: 'Community', order: 8 },
    'engineering': { icon: '⚙️', label: 'Engineering', order: 9 },
    'testing': { icon: '🧪', label: 'Testing', order: 10 },
    'other': { icon: '📚', label: 'Other', order: 99 }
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

  // Sort categories by order
  const sortedCategories = Object.entries(filteredSources).sort((a, b) => {
    const orderA = categoryMeta[a[0]]?.order || 999;
    const orderB = categoryMeta[b[0]]?.order || 999;
    return orderA - orderB;
  });

  // ✅ Toggle category - use functional update
  const toggleCategory = useCallback((category) => {
    console.log('👆 User clicked category:', category);
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      const wasExpanded = newSet.has(category);
      
      if (wasExpanded) {
        newSet.delete(category);
        console.log('  ➖ Collapsed:', category);
      } else {
        newSet.add(category);
        console.log('  ➕ Expanded:', category);
      }
      
      console.log('  📋 All expanded:', Array.from(newSet));
      return newSet;
    });
  }, []);

  // ✅ Toggle source checkbox
  const toggleSource = useCallback(async (sourceId) => {
    const stringId = String(sourceId);
    const stringSelectedSources = (selectedSources || []).map(id => String(id));

    const wasSelected = stringSelectedSources.includes(stringId);
    let newSelected;
    
    if (wasSelected) {
      newSelected = stringSelectedSources.filter(id => id !== stringId);
      console.log('☑️ Unchecked source:', stringId);
    } else {
      newSelected = [...stringSelectedSources, stringId];
      console.log('✅ Checked source:', stringId);
    }

    console.log('📊 Selection:', newSelected.length, 'sources');
    console.log('🔒 Expanded categories before callback:', Array.from(expandedCategories));
    
    // Call parent callback
    onSourcesChange(newSelected);
    
    console.log('🔒 Expanded categories after callback:', Array.from(expandedCategories));
    
    // Save in background
    try {
      setSaving(true);
      await api.updateSourcePreferences({
        selectedSources: newSelected,
        sourceFilterMode: 'custom'
      });
      console.log('💾 Saved preferences');
    } catch (error) {
      console.error('❌ Save error:', error);
    } finally {
      setSaving(false);
    }
  }, [selectedSources, expandedCategories, onSourcesChange]);

  const selectAll = useCallback(async () => {
    const allSourceIds = sources.map(s => String(s.id));
    console.log('✅ Select all:', allSourceIds.length);
    onSourcesChange(allSourceIds);
    
    try {
      setSaving(true);
      await api.updateSourcePreferences({
        selectedSources: allSourceIds,
        sourceFilterMode: 'all'
      });
    } catch (error) {
      console.error('❌ Error:', error);
    } finally {
      setSaving(false);
    }
  }, [sources, onSourcesChange]);

  const deselectAll = useCallback(async () => {
    console.log('❌ Clear all');
    onSourcesChange([]);
    
    try {
      setSaving(true);
      await api.updateSourcePreferences({
        selectedSources: [],
        sourceFilterMode: 'custom'
      });
    } catch (error) {
      console.error('❌ Error:', error);
    } finally {
      setSaving(false);
    }
  }, [onSourcesChange]);

  // Calculate selected count per category
  const getSelectedCountInCategory = useCallback((categorySources) => {
    const stringSelectedSources = (selectedSources || []).map(id => String(id));
    return categorySources.filter(source => 
      stringSelectedSources.includes(String(source.id))
    ).length;
  }, [selectedSources]);

  const selectedCount = (selectedSources || []).length;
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
            {sortedCategories.map(([category, categorySources]) => {
              const selectedInCategory = getSelectedCountInCategory(categorySources);
              const totalInCategory = categorySources.length;
              const isExpanded = expandedCategories.has(category);
              
              return (
                <div key={category} className="mb-1">
                  {/* Category Header */}
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-[#21262D] rounded-lg transition-colors group"
                  >
                    <div className="flex items-center gap-2">
                      {isExpanded ? (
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
                      {selectedInCategory}/{totalInCategory}
                    </span>
                  </button>

                  {/* Sources in Category */}
                  {isExpanded && (
                    <div className="ml-6 mt-1 space-y-1">
                      {categorySources.map((source) => {
                        const sourceStringId = String(source.id);
                        const stringSelectedSources = (selectedSources || []).map(id => String(id));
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
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-[#30363D] flex-shrink-0">
        <p className="text-xs text-[#7D8590] text-center">
          Designed By Naveen Automation Labs
        </p>
      </div>
    </div>
  );
};

export default memo(SourcePanel, arePropsEqual);