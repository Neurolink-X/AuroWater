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
 assert.ok(root.includes('env(safe-area-inset-bottom)'));
 assert.match(root,/md:hidden/);
 assert.match(wa,/onPublicBottomNav \? 'bottom-\[calc\(5rem/);
});
test('price card art is decorative and uses verified dynamic prices with no animation runtime',()=>{
 assert.match(home,/function PriceCardArt/);
 assert.match(home,/<svg aria-hidden="true" focusable="false"/);
 assert.match(home,/\(pricingReady \|\| index === 2\)/);
 assert.match(home,/displayPrice\(currentNormal\)/);
 assert.match(home,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(home,/import[^\n]+framer-motion/);
});
