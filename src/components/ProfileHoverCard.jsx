import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { User, Calendar, MessageSquare, ThumbsUp, Award } from 'lucide-react';
import Avatar from './ui/Avatar';
import Spinner from './ui/Spinner';
import api from '../services/api';
import { formatDate } from '../utils/format';

const CARD_W = 300;
const CARD_H = 260;

/** Shows a user's public profile on hover/focus of `children`. */
export default function ProfileHoverCard({ userId, username, children, className = '' }) {
  const [isVisible, setIsVisible] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const showTimer = useRef(null);
  const hideTimer = useRef(null);
  const triggerRef = useRef(null);

  useEffect(
    () => () => {
      clearTimeout(showTimer.current);
      clearTimeout(hideTimer.current);
    },
    []
  );

  if (!userId) return <span className={className}>{children || username}</span>;

  const place = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    let top = rect.bottom + 8;
    if (top + CARD_H > window.innerHeight) top = Math.max(8, rect.top - CARD_H - 8);
    const left = Math.min(Math.max(8, rect.left + rect.width / 2 - CARD_W / 2), window.innerWidth - CARD_W - 8);
    setPosition({ top, left });
  };

  const load = async () => {
    if (profileData || loading || failed) return;
    setLoading(true);
    try {
      setProfileData(await api.getUserProfile(userId));
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const show = () => {
    clearTimeout(hideTimer.current);
    showTimer.current = setTimeout(() => {
      place();
      setIsVisible(true);
      load();
    }, 400);
  };
  const hide = () => {
    clearTimeout(showTimer.current);
    hideTimer.current = setTimeout(() => setIsVisible(false), 200);
  };

  const p = profileData?.user || profileData;

  return (
    <>
      <span
        ref={triggerRef}
        tabIndex={0}
        className={`inline-block cursor-pointer hover:text-brand-soft transition-colors ${className}`}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {children || username}
      </span>

      {isVisible &&
        createPortal(
          <div
            className="fixed z-[10001] rounded-2xl border border-line bg-elevated shadow-pop overflow-hidden animate-fade-in"
            style={{ top: position.top, left: position.left, width: CARD_W }}
            onMouseEnter={() => clearTimeout(hideTimer.current)}
            onMouseLeave={hide}
          >
            {loading ? (
              <div className="p-8 flex justify-center">
                <Spinner size={24} />
              </div>
            ) : p ? (
              <>
                <div className="h-14 bg-gradient-to-br from-brand/70 to-brand-2/70" />
                <div className="px-5 pb-5 -mt-8">
                  <Avatar src={p.profile_image} name={p.name} size="lg" className="ring-4 ring-elevated" />
                  <h3 className="mt-2 text-base font-bold text-fg">{p.name || username || 'Anonymous'}</h3>
                  {(p.title || p.company) && (
                    <p className="text-xs text-brand-soft">{[p.title, p.company].filter(Boolean).join(' · ')}</p>
                  )}
                  {p.bio && <p className="text-sm text-muted mt-2 line-clamp-2">{p.bio}</p>}

                  <div className="grid grid-cols-2 gap-2 mt-4">
                    <Stat icon={MessageSquare} label="Comments" value={p.stats?.comments || 0} />
                    <Stat icon={ThumbsUp} label="Upvotes" value={p.stats?.upvotes || 0} />
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-muted">
                    <div className="flex items-center gap-2">
                      <Calendar size={13} /> Joined {formatDate(p.created_at, { month: 'short', year: 'numeric' }) || 'recently'}
                    </div>
                    {p.stats?.articles_submitted > 0 && (
                      <div className="flex items-center gap-2">
                        <Award size={13} /> {p.stats.articles_submitted} articles submitted
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-6 text-center">
                <User className="w-10 h-10 text-subtle mx-auto mb-2" />
                <p className="text-sm text-muted">Profile not available</p>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-2.5">
      <div className="flex items-center gap-1.5 text-[11px] text-muted mb-0.5">
        <Icon size={12} /> {label}
      </div>
      <p className="text-lg font-bold text-fg tabular-nums">{value}</p>
    </div>
  );
}
