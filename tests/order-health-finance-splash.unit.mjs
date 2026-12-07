import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('order health remains admin-only, read-only and paginated', () => {
  const api = read('src/app/api/admin/order-health/route.ts');
  assert.match(api, /requireAdmin\(auth\.ctx\)/);
  assert.match(api, /const limit = 40/);
  assert.match(api, /\.range\(pageRaw \* limit/);
  assert.match(api, /Triage candidates only/);
  assert.doesNotMatch(api, /\.insert\(|\.update\(|\.delete\(|\.rpc\(/);
  assert.match(read('src/components/admin/AdminShell.tsx'), /href: '\/admin\/order-health'/);
});
test('finance paginates rather than silently truncating revenue at the first PostgREST page', () => {
  const api = read('src/app/api/admin/finance/route.ts');
  assert.match(api, /const PAGE_SIZE = 500/);
  assert.match(api, /const MAX_PAGES = 20/);
  assert.match(api, /\.order\('id', \{ ascending: true \}\)/);
  assert.match(api, /if \(!scannedAll\)/);
  assert.match(api, /settlement_verified: false/);
  assert.match(read('src/app/admin/finance/page.tsx'), /not proof of UPI\/bank settlement/);
});
test('native splash is the only branding screen and route loading does not delay ready content', () => {
  const layout = read('src/app/layout.tsx');
  const loading = read('src/app/loading.tsx');
  assert.doesNotMatch(layout, /splashBootScript|splashCss|SplashController|id="app-splash"/);
  assert.doesNotMatch(loading, /aurotap-mark\.svg|al-mark|setTimeout|useEffect/);
  assert.match(loading, /role="status"/);
  assert.match(layout, /startupImage: APPLE_STARTUP_IMAGES/);
});
