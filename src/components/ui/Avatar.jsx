import { useEffect, useState } from 'react';
import { getInitials } from '../../utils/format';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
  xl: 'h-28 w-28 text-4xl',
};

// Image avatar with a safe initials fallback (no innerHTML).
export default function Avatar({ src, name, size = 'md', className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  const base = `${SIZES[size] || SIZES.md} rounded-full flex-shrink-0 ${className}`;

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        referrerPolicy="no-referrer"
        className={`${base} object-cover bg-elevated`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      aria-label={name || 'User avatar'}
      className={`${base} bg-gradient-to-br from-brand to-brand-2 text-white font-semibold flex items-center justify-center select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
