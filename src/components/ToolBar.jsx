import { useEffect, useState } from 'react';
import api from '../services/api';
import { toolName } from '../utils/tools';

const SHOWN = 14;

// A row of tool chips under the sections: tap one to see only stories about
// that tool, tap it again to clear. Tools come from what was written about
// in the last 30 days, most covered first.
export default function ToolBar({ selectedTool, onToolChange }) {
  const [tools, setTools] = useState([]);

  useEffect(() => {
    let alive = true;
    api
      .getTools()
      .then((list) => alive && setTools(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (tools.length === 0 && !selectedTool) return null;

  let shown = tools.slice(0, SHOWN);
  if (selectedTool && !shown.some((t) => t.slug === selectedTool)) {
    shown = [{ slug: selectedTool, name: toolName(selectedTool) }, ...shown];
  }

  return (
    <div className="relative -mx-4 sm:mx-0">
      <div
        role="group"
        aria-label="Filter by tool"
        className="flex items-center gap-2 overflow-x-auto scrollbar-none px-4 sm:px-0 py-3"
      >
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle mr-1 flex-shrink-0">Tools</span>
        {shown.map((t) => {
          const active = selectedTool === t.slug;
          return (
            <button
              key={t.slug}
              type="button"
              aria-pressed={active}
              onClick={() => onToolChange(active ? null : t.slug)}
              title={t.count ? `${t.count} stories in the last 30 days` : undefined}
              className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-brand bg-brand text-white'
                  : 'border-line text-muted hover:border-line-strong hover:text-fg'
              }`}
            >
              {t.name || toolName(t.slug)}
            </button>
          );
        })}
      </div>
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-canvas to-transparent sm:hidden" />
    </div>
  );
}
