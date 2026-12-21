import { useEffect } from 'react';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '../config/legal';

const REMOVAL_SUBJECT = 'Content removal request for QA Daily';

export default function Publishers({ onBack }) {
  useEffect(() => {
    const prev = document.title;
    document.title = 'For publishers and content owners · QA Daily';
    return () => { document.title = prev; };
  }, []);

  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(REMOVAL_SUBJECT)}`;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-muted hover:text-fg transition-colors mb-6"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg mb-2">For publishers and content owners</h1>
          <p className="text-muted">Last updated: {LEGAL_UPDATED}</p>
        </div>

        <div className="card p-5 sm:p-8 space-y-8 leading-relaxed">
          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">How QA Daily lists your work</h2>
            <p className="text-muted leading-relaxed mb-3">
              QA Daily is a free reading list for software testers. It finds new testing articles, videos and posts through public
              feeds, and readers can suggest links too. For each one we show:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>the title, the author and the site name</li>
              <li>a short excerpt or summary, never the full text</li>
              <li>the preview image the page itself shares</li>
              <li>a link that takes readers to your site to read the whole piece</li>
            </ul>
            <p className="text-muted leading-relaxed mt-3">
              We don't republish full articles, and your content stays yours. Every listing credits you and sends readers to you.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">Ask us to remove your content</h2>
            <p className="text-muted leading-relaxed mb-3">
              If you own a site or an account and don't want it on QA Daily, email us and we will take it down. No reason is needed.
              Please include:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>your site's address, or the links of the pages to remove</li>
              <li>whether to remove everything from the site, or only those pages</li>
              <li>an email address on that site's domain, or another way to show you own it</li>
            </ul>
            <p className="text-muted leading-relaxed mt-3">
              We aim to act within 48 hours. When a whole site is removed, its existing listings are hidden, we stop fetching it,
              and readers can no longer submit its links.
            </p>
            <a
              href={mailto}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              Email a removal request
            </a>
            <p className="text-sm text-muted mt-2">{CONTACT_EMAIL}</p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">Corrections and changes</h2>
            <p className="text-muted leading-relaxed">
              Wrong title, author or image, or a link that has moved? Email us at the same address and we'll fix it. You can also ask
              us to list your blog or channel.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
