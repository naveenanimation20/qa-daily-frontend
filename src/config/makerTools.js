// Other tools from Naveen AutomationLabs, shown at the bottom of the
// left panel. Edit this list to add, remove or reorder tools.
import { PROMO, offerActive, promoUrl } from './promo';

export const MAKER_TOOLS = [
  {
    id: 'shapemyinterview',
    name: 'ShapeMyInterview',
    // A paid product: show the running offer while it lasts.
    tagline: () => (offerActive() ? `AI mock interviews · ${PROMO.offer.badge}` : 'AI mock interviews for QA & SDET'),
    // Same UTM tags as the other ShapeMyInterview links on the site.
    url: () => promoUrl('sidebar'),
    icon: 'mic',
    color: '#1D5BD8',
  },
  {
    id: 'locatorlabs',
    name: 'LocatorLabs',
    tagline: 'Locators for Playwright & Selenium',
    url: 'https://chromewebstore.google.com/detail/kfngpaeojalcpfclfklbgnfkkjcpbcjb',
    icon: 'crosshair',
    color: '#7C3AED',
  },
  {
    id: 'reportinglabs',
    name: 'reportingLabs',
    tagline: 'Single-file HTML test reports',
    url: 'https://github.com/naveenautomationlabs/reporting-labs',
    icon: 'chart',
    color: '#059669',
  },
  {
    id: 'gorest',
    name: 'GoRest.in',
    tagline: 'Free mock REST API to practise on',
    url: 'https://gorest.in/',
    icon: 'braces',
    color: '#EA580C',
  },
  {
    id: 'toolinstant',
    name: 'ToolInstant',
    tagline: 'Free in-browser tools for files & text',
    url: 'https://toolinstant.com/',
    icon: 'wrench',
    color: '#0891B2',
  },
];

// Own sites get UTM tags so visits from QA Daily show up in their analytics.
const TAGGED_HOSTS = ['gorest.in', 'toolinstant.com'];

export function makerToolTagline(tool) {
  return typeof tool.tagline === 'function' ? tool.tagline() : tool.tagline;
}

export function makerToolUrl(tool) {
  if (typeof tool.url === 'function') return tool.url();
  const u = new URL(tool.url);
  if (TAGGED_HOSTS.includes(u.hostname.replace(/^www\./, ''))) {
    u.searchParams.set('utm_source', 'qadaily');
    u.searchParams.set('utm_medium', 'sidebar');
    u.searchParams.set('utm_campaign', 'qadaily_tools');
  }
  return u.toString();
}

export function trackMakerTool(tool) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'maker_tool_click', tool_id: tool.id, tool_name: tool.name });
  } catch {
    /* tracking must never break the page */
  }
}
