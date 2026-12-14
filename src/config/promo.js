// House promotion for ShapeMyInterview (built by the maker of QA Daily).
// Everything the promo shows lives here: change copy, the offer or turn it
// off without touching the components.

export const PROMO = {
  enabled: true,
  name: 'ShapeMyInterview',
  url: 'https://www.shapemyinterview.com/',
  campaign: 'qadaily_house',
  label: 'From the maker of QA Daily',

  // Time-limited offer; after `offerEndsAt` the evergreen copy shows on its own.
  offer: {
    endsAt: '2026-12-31T23:59:59+05:30',
    badge: '50% off till 31 Dec',
    cta: 'Claim 50% off',
  },
  evergreen: {
    badge: 'Free to start',
    cta: 'Start free, no card',
  },

  headline: 'Crack your next QA interview. Practise it out loud first.',
  body: '2,000+ real Playwright, Selenium, API and SQL questions, a live AI interviewer that asks the follow-up, and honest feedback on what to fix.',

  // Feed: the promo card takes this slot in the grid (0-based).
  feedSlot: 5,

  // Slide-in: after this many stories read, or this long on the site, then
  // quiet for `snoozeDays` once closed.
  slideIn: { afterReads: 2, afterSeconds: 40, snoozeDays: 7 },
};

// Tools ShapeMyInterview has question packs for, by QA Daily tool slug.
const TOOL_TOPICS = {
  playwright: 'Playwright',
  selenium: 'Selenium',
  cypress: 'Cypress',
  appium: 'Appium',
  postman: 'API testing',
  'rest-assured': 'API testing',
  karate: 'API testing',
  jmeter: 'performance testing',
  k6: 'performance testing',
  gatling: 'performance testing',
  pytest: 'Python test automation',
  junit: 'Java test automation',
  testng: 'Java test automation',
  cucumber: 'BDD',
  jenkins: 'CI/CD for testers',
  'github-actions': 'CI/CD for testers',
};

export function offerActive(now = Date.now()) {
  return now < new Date(PROMO.offer.endsAt).getTime();
}

export function promoCopy(tools) {
  const topic = (tools || []).map((t) => TOOL_TOPICS[t]).find(Boolean);
  const deal = offerActive() ? PROMO.offer : PROMO.evergreen;
  return {
    headline: topic ? `${topic} interview coming up? Practise it out loud first.` : PROMO.headline,
    body: PROMO.body,
    badge: deal.badge,
    cta: deal.cta,
    topic: topic || null,
  };
}

// Link with UTM tags so ShapeMyInterview's analytics show which slot sent the visit.
export function promoUrl(placement, topic) {
  const u = new URL(PROMO.url);
  u.searchParams.set('utm_source', 'qadaily');
  u.searchParams.set('utm_medium', placement);
  u.searchParams.set('utm_campaign', offerActive() ? `${PROMO.campaign}_offer50` : PROMO.campaign);
  if (topic) u.searchParams.set('utm_content', topic.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  return u.toString();
}

// GTM events: promo_view, promo_click, promo_dismiss (with placement).
export function trackPromo(event, placement, extra = {}) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, promo_name: PROMO.name, promo_placement: placement, ...extra });
  } catch {
    /* tracking must never break the page */
  }
}

// Stories read on this device, for the slide-in trigger.
const READS_KEY = 'qa-promo-reads';
export function noteStoryRead() {
  try {
    localStorage.setItem(READS_KEY, String((Number(localStorage.getItem(READS_KEY)) || 0) + 1));
    window.dispatchEvent(new Event('qa-story-read'));
  } catch {
    /* private mode */
  }
}
export function storiesRead() {
  try {
    return Number(localStorage.getItem(READS_KEY)) || 0;
  } catch {
    return 0;
  }
}
