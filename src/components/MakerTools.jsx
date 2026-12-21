import { useState } from 'react';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import LegalLinks from './LegalLinks';
import { MAKER_TOOLS, makerToolTagline, makerToolUrl, trackMakerTool } from '../config/makerTools';

const COLLAPSED_KEY = 'qa-tools-collapsed';

function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

// "More tools for testers" list at the bottom of the left panel. Can be folded
// away; the choice is remembered on this device.
export default function MakerTools() {
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const toggle = () => {
    setCollapsed((v) => {
      try {
        localStorage.setItem(COLLAPSED_KEY, v ? '0' : '1');
      } catch {
        /* storage unavailable */
      }
      return !v;
    });
  };

  return (
    <section aria-labelledby="maker-tools" className="border-t border-line flex-shrink-0 px-2 pt-2 pb-3">
      <button
        onClick={toggle}
        aria-expanded={!collapsed}
        aria-controls="maker-tools-list"
        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-raised transition-colors"
      >
        <span id="maker-tools" className="dateline text-fg">
          More tools for testers
        </span>
        <ChevronDown size={15} className={`text-subtle transition-transform ${collapsed ? '-rotate-90' : ''}`} />
      </button>

      {!collapsed && (
        <ul id="maker-tools-list" className="mt-1 space-y-0.5">
          {MAKER_TOOLS.map((tool) => {
            return (
              <li key={tool.id}>
                <a
                  href={makerToolUrl(tool)}
                  target="_blank"
                  rel="noopener"
                  onClick={() => trackMakerTool(tool)}
                  className="group flex items-center gap-3 px-2.5 py-1.5 rounded-lg hover:bg-raised transition-colors"
                >
                  <span
                    className={`h-8 w-8 rounded-lg overflow-hidden flex-shrink-0 ${tool.logoBg ? 'border border-line p-0.5' : ''}`}
                    style={tool.logoBg ? { backgroundColor: tool.logoBg } : undefined}
                    aria-hidden="true"
                  >
                    <img src={tool.logo} alt="" width="32" height="32" loading="lazy" className="h-full w-full object-contain" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 text-sm font-medium text-fg">
                      <span className="truncate">{tool.name}</span>
                      <ArrowUpRight
                        size={13}
                        className="flex-shrink-0 text-subtle opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </span>
                    <span className="block text-[11px] leading-tight text-muted truncate">{makerToolTagline(tool)}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-2 text-[11px] text-subtle text-center">By Naveen AutomationLabs</p>
      <LegalLinks className="mt-3" />
    </section>
  );
}
