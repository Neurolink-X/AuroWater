import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const root=readFileSync('src/components/layout/RootChrome.tsx','utf8');
const wa=readFileSync('src/components/ui/WhatsAppFAB.tsx','utf8');
test('public mobile navigation respects existing protected routes and does not duplicate booking or role navigation',()=>{
 assert.match(root,/if \(suppressChrome\)/);
 assert.match(root,/const showBottomNav = pathname === '\/' \|\| pathname === '\/services'/);
 for(const path of ['/','/services','/book','/customer/history','/customer/account'])assert.ok(root.includes("href:'"+path+"'"));
 assert.match(root,/prefetch=\{false\}/);
 assert.match(root,/useLinkStatus\(\)/);
 assert.match(root,/router\.prefetch\(href\)/);
 assert.match(root,/onTouchStart=\{\(\)=>warmPublicRoute\(href,pathname,href=>router\.prefetch\(href\)\)\}/);
 assert.ok(root.indexOf('function warmPublicRoute') < root.indexOf('export default function RootChrome'));
 assert.ok(root.includes("['/', '/services', '/book'].includes(href)"));
 assert.match(root,/30_000/);
 assert.ok(root.includes('env(safe-area-inset-bottom)'));
 assert.match(root,/md:hidden/);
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
 assert.match(root,/pl-\[env\(safe-area-inset-left\)\]/);assert.match(root,/pr-\[env\(safe-area-inset-right\)\]/);
 assert.match(root,/flex min-w-0 min-h-16/);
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
