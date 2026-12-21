// Contact for privacy, terms and content removal requests.
export const CONTACT_EMAIL = 'submit@naveenautomationlabs.com';
export const LEGAL_UPDATED = 'December 21, 2026';

export const LEGAL_LINKS = [
  { view: 'privacy', path: '/privacy', label: 'Privacy' },
  { view: 'terms', path: '/terms', label: 'Terms' },
  { view: 'publishers', path: '/publishers', label: 'For publishers' },
];

// The App listens for this, so a link anywhere opens the page without a reload.
export const NAVIGATE_EVENT = 'qa:navigate';

export function openLegalPage(event, view) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
  event.preventDefault();
  window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: view }));
}
