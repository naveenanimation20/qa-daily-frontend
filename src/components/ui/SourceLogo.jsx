import { useEffect, useState } from 'react';
import { getInitials } from '../../utils/format';

export default function SourceLogo({ src, name, className = 'h-12 w-12 rounded-xl' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (src && !failed) {
    return (
      <div className={`${className} bg-white/95 flex items-center justify-center overflow-hidden flex-shrink-0 p-1.5`}>
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }
  return (
    <div
      className={`${className} bg-gradient-to-br from-brand/80 to-brand-2/80 text-white font-bold flex items-center justify-center flex-shrink-0`}
    >
      {getInitials(name)}
    </div>
  );
}
