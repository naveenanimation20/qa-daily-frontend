// QA Daily mark: a "Q" whose tail is a check mark. Colors come from the
// theme tokens, so the tile is ink on light pages and paper on dark ones.
// Static copies live in public/brand/.
export default function LogoMark({ size = 32, className = '' }) {
  const ink = 'rgb(var(--c-fg))';
  const paper = 'rgb(var(--c-canvas))';
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill={ink} />
      <circle cx="29" cy="30" r="13" fill="none" stroke={paper} strokeWidth="5.5" />
      <path d="M31 40 L36.5 45.5 L50 32" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M31 40 L36.5 45.5 L50 32" fill="none" stroke="#3B7DF0" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
