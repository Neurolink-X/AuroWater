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
 assert.match(home,/price-card-products-v1\.webp/);
 assert.match(home,/mask-image:radial-gradient/);
 assert.match(home,/pointer-events-none absolute -right-1 -top-2/);
 assert.ok(readFileSync("public/images/price-card-products-v1.webp").length <= 4096);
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
