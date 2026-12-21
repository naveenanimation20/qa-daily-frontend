import { LEGAL_LINKS, openLegalPage } from '../config/legal';

export default function LegalLinks({ className = '' }) {
  return (
    <nav aria-label="Legal" className={`flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-subtle ${className}`}>
      {LEGAL_LINKS.map((l, i) => (
        <span key={l.view} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true">·</span>}
          <a href={l.path} onClick={(e) => openLegalPage(e, l.view)} className="hover:text-fg hover:underline">
            {l.label}
          </a>
        </span>
      ))}
      <span aria-hidden="true">·</span>
      <span>© {new Date().getFullYear()} QA Daily</span>
    </nav>
  );
}
