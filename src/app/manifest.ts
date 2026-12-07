import type { MetadataRoute } from 'next';
import { APP_NAME, LAUNCH_ICONS, NATIVE_LAUNCH_BACKGROUND } from '@/lib/pwa/launch-assets';

import { LIVE_CITIES } from '@/app/(public)/services/services-data';

// Keep native launch background consistent with the page and viewport.
const BRAND_LIGHT = '#F8FAFC';

// "Kanpur, Lucknow and Gorakhpur"
const CITIES_AND =
  LIVE_CITIES.length > 1
    ? `${LIVE_CITIES.slice(0, -1).join(', ')} and ${LIVE_CITIES[LIVE_CITIES.length - 1]}`
    : LIVE_CITIES.join('');

const ICON_192 = { src: '/icons/launch-v5/icon-192.png', sizes: '192x192', type: 'image/png' } as const;

// Where the installed app opens. The default is the home page, exactly as before.
// Returning customers open a lighter page faster: set NEXT_PUBLIC_PWA_START_PATH=/book in .env.
// Must be a path on your own site (starts with "/"), anything else falls back to "/".
const RAW_START = process.env.NEXT_PUBLIC_PWA_START_PATH?.trim() || '/';
const START_PATH = RAW_START.startsWith('/') && !RAW_START.startsWith('//') ? RAW_START : '/';
const START_URL = `${START_PATH}${START_PATH.includes('?') ? '&' : '?'}source=pwa`;

// Long-press the app icon on Android to see these. ?source=shortcut lets you count how often they are used.
const shortcut = (name: string, short_name: string, description: string, url: string) => ({
  name,
  short_name,
  description,
  url: `${url}${url.includes('?') ? '&' : '?'}source=shortcut`,
  icons: [ICON_192],
});

export default function manifest(): MetadataRoute.Manifest {
  return {
    // Keep this value unchanged: browsers use it to recognise the installed app.
    id: '/?source=pwa',
    name: APP_NAME,
    short_name: APP_NAME,
    description: `Water delivered. Water problems solved. Book 20L water delivery and home water services in supported areas of ${CITIES_AND}. Check availability before booking.`,
    lang: 'en-IN',
    dir: 'ltr',

    start_url: START_URL,
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    // 'portrait' (not 'portrait-primary') also allows an upside-down phone and does not trap tablet users
    orientation: 'portrait',

    // Match native launch artwork and page background.
    background_color: NATIVE_LAUNCH_BACKGROUND,
    theme_color: BRAND_LIGHT,

    categories: ['shopping', 'lifestyle', 'utilities', 'business'],
    prefer_related_applications: false,

    shortcuts: [
      shortcut('Order 20L Water', '20L Water', 'Order drinking water cans', '/book?service=water_can'),
      shortcut('Book a Plumber', 'Plumber', 'Leaks, taps and pipe repair', '/book?service=plumbing'),
      shortcut('RO Service & Repair', 'RO Service', 'Filter change and purifier repair', '/book?service=ro_service'),
      shortcut('All Services', 'Services', 'See every water and home service', '/services'),
    ],

    icons: LAUNCH_ICONS,
  };
}
