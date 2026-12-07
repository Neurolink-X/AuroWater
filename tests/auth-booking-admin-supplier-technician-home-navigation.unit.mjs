import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const root=readFileSync('src/components/layout/RootChrome.tsx','utf8');
const nav=readFileSync('src/components/customer/BottomNav.tsx','utf8');
const account=readFileSync('src/app/customer/account/page.tsx','utf8');
const wa=readFileSync('src/components/ui/WhatsAppFAB.tsx','utf8');
test('public mobile navigation respects existing protected routes and does not duplicate booking or role navigation',()=>{
 assert.match(root,/if \(suppressChrome\)/);
 assert.match(root,/<BottomNav publicMode \/>/);
 assert.match(root,/const showBottomNav = pathname === '\/' \|\| pathname === '\/services'/);
 for(const path of ['/','/services','/book','/customer/account'])assert.ok(nav.includes("href:'"+path+"'"));
 assert.match(nav,/prefetch=\{false\}/);
 assert.match(nav,/useLinkStatus\(\)/);
 assert.match(nav,/router\.prefetch\(href\)/);
 assert.match(nav,/onTouchStart=\{\(\)=>warmPublicRoute\(href,pathname,href=>router\.prefetch\(href\)\)\}/);
 assert.ok(nav.indexOf('function warmPublicRoute') < nav.indexOf('export default function BottomNav'));
 assert.ok(nav.includes("['/', '/services', '/book'].includes(href)"));
 assert.ok(nav.includes("['/customer/history', '/customer/account'].includes(href)"));
 assert.match(nav,/session\.role !== 'customer'/);
 assert.match(nav,/getSessionFromStorage\(\)/);
 assert.match(nav,/\.connection\?\.saveData/);
 assert.doesNotMatch(nav,/if \(publicMode \|\| active/);
 assert.match(nav,/30_000/);
 assert.ok(root.includes('env(safe-area-inset-bottom)'));
 assert.match(nav,/md:hidden/);
 assert.match(nav,/href:'\/',label:'Home'/);
 assert.match(nav,/href:trackingHref \?\? '\/customer\/history',label:trackingHref \? 'Track' : 'Orders'/);
 assert.match(nav,/!publicMode && !ordersListMode && activeOrderId/);
 assert.match(nav,/encodeURIComponent\(activeOrderId\)/);
 assert.match(account,/<BottomNav \/>/);assert.doesNotMatch(account,/<nav aria-label="Account"/);
 assert.match(account,/Row href="\/customer\/home"/);
 assert.match(wa,/onPublicBottomNav \? 'bottom-\[calc\(5rem/);
});
test('price card art is decorative and uses verified dynamic prices with no animation runtime',()=>{
 assert.match(home,/function PriceCardArt/);
 assert.match(home,/aria-hidden="true" className="aw-price-art"/);
 assert.match(home,/price-card-products-v2\.webp/);
 assert.doesNotMatch(home,/\.aw-price-art\{[^}]*mask-image/);
 assert.match(home,/\.aw-price-art-slot\{right:0;top:50%;transform:translateY\(-50%\)/);
 assert.ok(readFileSync("public/images/price-card-products-v2.webp").length <= 8192);
 assert.match(home,/\(pricingReady \|\| index === 2\)/);
 assert.match(home,/displayPrice\(currentNormal\)/);
 assert.match(home,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(home,/import[^\n]+framer-motion/);
});

test('order and account loading boundaries use static page-shaped placeholders',()=>{
 for(const [path,label] of [['history','Loading orders'],['account','Loading account']]){
  const loading=readFileSync('src/app/customer/'+path+'/loading.tsx','utf8');
  assert.ok(loading.includes(label));assert.match(loading,/role="status"/);assert.doesNotMatch(loading,/use client|animate-pulse|setTimeout|fetch\(/);
 }
});

test('responsive hero keeps two readable cards in narrow and split desktop layouts and four only across wide tablet',()=>{
 assert.match(home,/\.aw-price-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(home,/\(min-width:768px\) and \(max-width:1023px\)\{\.aw-price-grid\{grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(home,/\(max-width:280px\)\{\.aw-price-grid\{grid-template-columns:minmax\(0,1fr\)/);
 assert.match(home,/\.aw-hero-actions>a\{[^}]*min-height:48px;flex-wrap:wrap/);
 assert.match(home,/\.aw-hero-copy,\.aw-hero-visual\{min-width:0\}/);
 assert.match(home,/min-\[320px\]:block/);
 assert.match(home,/\(max-width:359px\)\{\.aw-hero-bg \.hero-price-line\{white-space:normal\}/);
 assert.match(nav,/pl-\[env\(safe-area-inset-left\)\]/);assert.match(nav,/pr-\[env\(safe-area-inset-right\)\]/);
 assert.match(nav,/flex min-w-0 min-h-16/);
});

test('card art reserves text space without extra height; narrow sizes use a shared CSS variable',()=>{
 assert.match(home,/\.aw-price-card\.has-art \.aw-price-value\{padding-inline-end:calc\(var\(--aw-art-size\) \+ 4px\)/);
 assert.match(home,/width:var\(--aw-art-size\);height:var\(--aw-art-size\)/);
 assert.match(home,/\(max-width:359px\)\{\.aw-price-card\{--aw-art-size:30px/);
});
test('empty directory is honest and founding registration refreshes authoritative counts without incrementing duplicates',()=>{
 assert.match(home,/directoryState === 'ready' && LIVE_CITIES.length === 0/);
 assert.match(home,/No active cities are currently listed/);
 assert.match(home,/setFoundingRefresh\(version => version \+ 1\)/);
 assert.match(home,/foundingRefresh === 0 \? 1200 : 0/);
 assert.match(home,/\}, \[foundingRefresh\]\)/);
 assert.match(home,/Number.isSafeInteger\(json.data\?\.count\)/);
 assert.doesNotMatch(home,/setFounding\(p => \(\{ count: \(p\?\.count/);
});

test('compact drawer retains role-aware authenticated destinations, guest access and customer-only tracking',()=>{
 const header=readFileSync('src/components/layout/Header.tsx','utf8').split("\n// // 'use client';")[0];
 const drawer=header.slice(header.indexOf('{/* Drawer */}'),header.indexOf('<InstallSheet open='));
 assert.match(header,/const isCustomer = isLoggedIn && role === 'customer'/);
 assert.match(header,/useActiveOrder\(Boolean\(hydrated && isCustomer\)\)/);
 for(const role of ['admin','supplier','technician']) assert.ok(header.includes("if (role === '"+role+"') return '/"+role+"/dashboard'"));
 assert.match(drawer,/\{hydrated && isLoggedIn && user \? \(/);
 assert.match(drawer,/href=\{isCustomer \? "\/customer\/account" : dashboardHref\}/);
 assert.match(drawer,/\{hydrated && isLoggedIn && \(/);
 assert.match(drawer,/href=\{dashboardHref\}/);
 assert.match(drawer,/\{!hydrated \? null : isLoggedIn \? \(/);
 assert.match(drawer,/onClick=\{\(\) => void signOut\(\)\}/);
 assert.match(drawer,/disabled=\{signingOut\}/);
 for(const path of ['/auth/login','/auth/register']) assert.ok(drawer.includes('href="'+path+'"'));
});
