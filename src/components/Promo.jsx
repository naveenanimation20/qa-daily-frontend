import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Mic, X } from 'lucide-react';
import { PROMO, promoCopy, promoUrl, trackPromo, storiesRead, offerActive } from '../config/promo';

// Fires promo_view once, when at least half of the element has been on screen.
function useViewOnce(placement, extra) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          trackPromo('promo_view', placement, extra);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placement]);
  return ref;
}

const linkProps = (placement, topic) => ({
  href: promoUrl(placement, topic),
  target: '_blank',
  rel: 'noopener',
  onClick: (e) => {
    e.stopPropagation();
    trackPromo('promo_click', placement, topic ? { promo_topic: topic } : {});
  },
});

function Label({ className = '' }) {
  return <p className={`kicker ${className}`}>{PROMO.label}</p>;
}

function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-soft">
      {children}
    </span>
  );
}

// A small mock of a practice result, in place of a photo.
function ScorePreview({ topic }) {
  return (
    <div className="h-full w-full bg-gradient-to-br from-brand/15 via-elevated to-elevated p-5 flex flex-col justify-between">
      <div className="flex items-center gap-2 text-xs font-semibold text-muted">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white">
          <Mic size={13} aria-hidden="true" />
        </span>
        {topic || 'Playwright'} · Spoken answer
      </div>
      <p className="headline text-[15px] leading-snug font-semibold text-fg/90 line-clamp-2">
        “How does auto-waiting work, and when do you still need an explicit wait?”
      </p>
      <div className="flex items-end justify-between">
        <p className="font-display text-3xl font-semibold text-fg">
          82<span className="text-base text-subtle">/100</span>
        </p>
        <span className="rounded-md bg-surface px-2 py-1 text-[11px] font-semibold text-brand-soft shadow-sm">
          Passed · Grade A
        </span>
      </div>
    </div>
  );
}

/** Feed grid card, styled like a story card but clearly marked. */
export function PromoCard() {
  const copy = promoCopy();
  const ref = useViewOnce('feed');
  if (!PROMO.enabled) return null;
  return (
    <a
      ref={ref}
      {...linkProps('feed', null)}
      aria-label={`${PROMO.name}: ${copy.headline}`}
      className="group card overflow-hidden flex flex-col h-full border-brand/30 transition-colors hover:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/70"
    >
      <div className="relative aspect-[16/9] overflow-hidden border-b border-line">
        <ScorePreview />
      </div>
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <Label className="mb-2" />
        <h3 className="headline text-[19px] leading-[1.25] font-semibold mb-2 decoration-brand/40 underline-offset-4 group-hover:underline">
          {copy.headline}
        </h3>
        <p className="text-sm text-muted leading-relaxed line-clamp-3 flex-1">{copy.body}</p>
        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-line">
          <Badge>{copy.badge}</Badge>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-soft">
            {copy.cta} <ArrowUpRight size={15} />
          </span>
        </div>
      </div>
    </a>
  );
}

/** Sidebar / in-article panel; the headline follows the story's tools. */
export function PromoPanel({ tools, placement = 'article', className = '' }) {
  const copy = promoCopy(tools);
  const ref = useViewOnce(placement, copy.topic ? { promo_topic: copy.topic } : {});
  if (!PROMO.enabled) return null;
  return (
    <section ref={ref} aria-label={PROMO.name} className={`rounded-xl border border-brand/30 bg-surface p-5 ${className}`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <Label />
        <Badge>{copy.badge}</Badge>
      </div>
      <p className="headline text-lg font-semibold leading-snug">{copy.headline}</p>
      <p className="mt-2 text-sm text-muted leading-relaxed">{copy.body}</p>
      <a {...linkProps(placement, copy.topic)} className="btn-primary mt-4 w-full justify-center">
        {copy.cta} <ArrowUpRight size={16} />
      </a>
      <p className="mt-2 text-center text-xs text-subtle">{PROMO.name} · AI mock interviews for QA and SDETs</p>
    </section>
  );
}

const SNOOZE_KEY = 'qa-promo-snoozed-until';

function snoozed() {
  try {
    return Date.now() < Number(localStorage.getItem(SNOOZE_KEY) || 0);
  } catch {
    return true;
  }
}

/**
 * Corner slide-in (a bottom bar on phones). Never on arrival: only after a
 * couple of stories or some time on the site, and quiet for a week once closed.
 */
export function PromoSlideIn() {
  const [open, setOpen] = useState(false);
  const copy = promoCopy();
  const { afterReads, afterSeconds, snoozeDays } = PROMO.slideIn;

  useEffect(() => {
    if (!PROMO.enabled || snoozed()) return undefined;
    const show = () => setOpen(true);
    if (storiesRead() >= afterReads) {
      const t = setTimeout(show, 4000);
      return () => clearTimeout(t);
    }
    const timer = setTimeout(show, afterSeconds * 1000);
    const onRead = () => storiesRead() >= afterReads && show();
    window.addEventListener('qa-story-read', onRead);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('qa-story-read', onRead);
    };
  }, [afterReads, afterSeconds]);

  useEffect(() => {
    if (open) trackPromo('promo_view', 'slidein');
  }, [open]);

  if (!open) return null;

  const snooze = () => {
    setOpen(false);
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + snoozeDays * 864e5));
    } catch {
      /* private mode */
    }
  };
  const close = () => {
    trackPromo('promo_dismiss', 'slidein');
    snooze();
  };
  // Clicked through: no need to ask again this week either.
  const link = {
    ...linkProps('slidein', null),
    onClick: (e) => {
      linkProps('slidein', null).onClick(e);
      snooze();
    },
  };

  return (
    <aside
      aria-label={PROMO.name}
      className="fixed z-30 inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[360px] border-t sm:border border-line bg-surface shadow-xl sm:rounded-xl animate-[promoIn_.35s_ease-out]"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="absolute right-2 top-2 rounded-md p-1.5 text-subtle hover:bg-elevated hover:text-fg"
      >
        <X size={16} />
      </button>
      {/* Phones: one line and a button */}
      <div className="flex items-center gap-3 px-4 py-3 pr-11 sm:hidden">
        <p className="flex-1 text-sm leading-snug">
          <span className="font-semibold">QA interview coming up?</span>{' '}
          <span className="text-muted">Practise with an AI interviewer.</span>
        </p>
        <a {...link} className="btn-primary px-3 py-1.5 text-sm whitespace-nowrap">
          {offerActive() ? '50% off' : 'Try free'}
        </a>
      </div>
      {/* Larger screens: a small card */}
      <div className="hidden sm:block p-5 pr-10">
        <p className="kicker mb-2">{PROMO.label}</p>
        <p className="headline text-[17px] font-semibold leading-snug">{copy.headline}</p>
        <p className="mt-1.5 text-sm text-muted leading-relaxed line-clamp-2">{copy.body}</p>
        <div className="mt-4 flex items-center gap-3">
          <a {...link} className="btn-primary px-4">
            {copy.cta} <ArrowUpRight size={15} />
          </a>
          <Badge>{copy.badge}</Badge>
        </div>
      </div>
    </aside>
  );
}
