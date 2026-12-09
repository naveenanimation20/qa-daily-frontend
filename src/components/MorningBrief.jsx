import { useEffect, useState } from 'react';
import { Check, Mail, Send, X } from 'lucide-react';
import api from '../services/api';
import toast from '../utils/toast';

const DISMISS_KEY = 'qa-brief-promo-dismissed';
const DISMISS_DAYS = 30;
export const BRIEF_TIME = '7:00 AM IST';

// Loads and saves the signed-in reader's Morning Brief subscription.
function useBriefSubscription(user) {
  const [enabled, setEnabled] = useState(null); // null while unknown
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    api
      .getDigestSettings()
      .then((res) => !cancelled && setEnabled(!!res.enabled))
      .catch(() => !cancelled && setEnabled(null));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const save = async (next) => {
    const previous = enabled;
    setEnabled(next); // optimistic; reverted below if the save fails
    setSaving(true);
    try {
      const res = await api.updateDigestSettings(next);
      setEnabled(!!res.enabled);
      return true;
    } catch (err) {
      setEnabled(previous);
      toast.error(err.message || 'Couldn’t update the Morning Brief');
      return false;
    } finally {
      setSaving(false);
    }
  };

  return { enabled, saving, save };
}

function useSendTest() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const send = async () => {
    setSending(true);
    try {
      const res = await api.sendTestDigest();
      setSent(true);
      toast.success(`Sent. ${res.count} stories are on their way to your inbox.`);
    } catch (err) {
      toast.error(err.message || 'Couldn’t send the brief right now');
    } finally {
      setSending(false);
    }
  };
  return { sending, sent, send };
}

const recentlyDismissed = () => {
  const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
  return Date.now() - at < DISMISS_DAYS * 864e5;
};

// The front-page invitation, shown to signed-in readers who haven't subscribed.
export function MorningBriefPromo({ user }) {
  const { enabled, saving, save } = useBriefSubscription(user);
  const { sending, sent, send } = useSendTest();
  const [justJoined, setJustJoined] = useState(false);
  const [dismissed, setDismissed] = useState(recentlyDismissed);

  if (!user || enabled === null || (enabled && !justJoined) || (dismissed && !justJoined)) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setDismissed(true);
    setJustJoined(false);
  };

  return (
    <section
      aria-label="The Morning Brief"
      className="relative mt-12 rounded-xl border border-line bg-surface px-6 py-7 sm:px-10 sm:py-8 flex flex-col md:flex-row md:items-center gap-5 md:gap-10"
    >
      <button
        onClick={dismiss}
        aria-label="Hide this"
        className="absolute top-3 right-3 p-1.5 rounded-md text-subtle hover:text-fg hover:bg-raised transition-colors"
      >
        <X size={16} />
      </button>
      {justJoined ? (
        <>
          <div className="flex-1">
            <p className="kicker mb-2">You’re on the list</p>
            <h2 className="headline text-2xl sm:text-[28px] font-semibold leading-tight">
              Your first Morning Brief lands tomorrow at {BRIEF_TIME}.
            </h2>
            <p className="mt-2 text-sm text-muted max-w-xl">
              Seven stories, picked from the sources you follow first. Can’t wait? Get today’s edition now.
            </p>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <button onClick={send} disabled={sending || sent} className="btn-primary px-5">
              {sent ? <Check size={16} /> : <Send size={16} />}
              {sent ? 'Sent to your inbox' : sending ? 'Sending…' : 'Send today’s brief'}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex-1">
            <p className="kicker mb-2">The Morning Brief</p>
            <h2 className="headline text-2xl sm:text-[28px] font-semibold leading-tight">
              Start the day with the seven stories testers are reading.
            </h2>
            <p className="mt-2 text-sm text-muted max-w-xl">
              One short email at {BRIEF_TIME}, led by the sources you follow. No noise, and you can stop it with one click.
            </p>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <button
              onClick={async () => {
                setJustJoined(true);
                if (!(await save(true))) setJustJoined(false);
              }}
              disabled={saving}
              className="btn-primary px-5"
            >
              <Mail size={16} /> {saving ? 'Saving…' : 'Email it to me'}
            </button>
            <button onClick={dismiss} className="btn-secondary px-5">
              Not now
            </button>
          </div>
        </>
      )}
    </section>
  );
}

// The setting in Account → Email.
export function MorningBriefSettings({ user }) {
  const { enabled, saving, save } = useBriefSubscription(user);
  const { sending, sent, send } = useSendTest();

  return (
    <div className="rounded-xl border border-line bg-canvas p-4">
      <label className="flex items-center justify-between gap-4 cursor-pointer">
        <div>
          <p className="text-sm font-medium text-fg">The Morning Brief</p>
          <p className="text-xs text-muted mt-0.5">
            The day’s seven best stories, sources you follow first. Every morning at {BRIEF_TIME}.
          </p>
        </div>
        <span className="relative inline-flex flex-shrink-0">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={!!enabled}
            disabled={enabled === null || saving}
            onChange={(e) => save(e.target.checked)}
            aria-label="Email me the Morning Brief"
          />
          <span className="h-6 w-11 rounded-full bg-raised border border-line peer-checked:bg-brand peer-checked:border-brand peer-disabled:opacity-60 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand/60" />
          <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
        </span>
      </label>
      {enabled && (
        <div className="mt-3 pt-3 border-t border-line flex items-center justify-between gap-3">
          <p className="text-xs text-muted">Want to see what it looks like?</p>
          <button onClick={send} disabled={sending || sent} className="btn-secondary px-3 py-1.5 text-sm">
            {sent ? <Check size={14} /> : <Send size={14} />}
            {sent ? 'Sent' : sending ? 'Sending…' : 'Send me today’s'}
          </button>
        </div>
      )}
    </div>
  );
}
