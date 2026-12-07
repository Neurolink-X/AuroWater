import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const header=readFileSync('src/components/layout/Header.tsx','utf8').split("\n// // 'use client';")[0];
const glyph=readFileSync('src/components/navigation/ServiceGlyph.tsx','utf8');
test('hero hierarchy and mobile actions preserve real pricing and booking links',()=>{
 assert.match(home,/\.aw-hero-copy \.hero-hi \.hero-acc\{color:#FFFFFF\}/);
 assert.match(home,/\.aw-hero-bg \.hero-h\.hero-acc\{font-size:clamp/);
 assert.match(home,/\.aw-hero-actions>a:first-child\{grid-column:1\/-1\}/);
 assert.ok(home.includes("pricingReady ? displayPrice(currentNormal) : 'Delivery'"));
 for(const service of ['water_can','plumbing','tank_cleaning']) {
  assert.ok(home.includes('/book?service='+service));
  assert.ok(home.includes('<ServiceGlyph service="'+service+'"'));
 }
});
test('service glyphs and mobile account shortcuts keep the existing service and role routes',()=>{
 for(const key of ['water_can','water_tanker','ro_service','plumbing','borewell','motor_pump','tank_cleaning']) {
  assert.ok(header.includes("key: '"+key+"'"));
  assert.ok(glyph.includes(key+':'));
 }
 assert.equal(header.split('<ServiceGlyph service={s.key}').length,3);
 assert.equal(header.split('{s.icon}').length,2); // Existing install-step icons only.
 assert.match(header,/router\.push\(serviceHref\(key\)\)/);
 assert.match(header,/useFocusTrap\(mobileOpen, drawerRef\)/);
 assert.match(header,/useBodyLock\(mobileOpen\)/);
 const quick=header.indexOf('aria-label="Account shortcuts"');
 const service=header.indexOf('aria-labelledby="drawer-book"');
 const footer=header.indexOf('{/* Sticky footer actions */}');
 const mobile=header.slice(header.indexOf('{/* Drawer */}'),header.indexOf('<InstallSheet open='));
 const nav=header.indexOf('<nav aria-label="Mobile">');
 const support=header.indexOf('href={WHATSAPP_HREF}',quick);
 assert.ok(service>0 && service<nav && nav<quick && quick<support && support<footer);
 assert.match(mobile,/href=\{dashboardHref\}/);
 assert.match(mobile,/href="\/notifications"/);
 assert.doesNotMatch(mobile,/href="\/customer\/(?:history|addresses)"/);
 const account=readFileSync('src/app/customer/account/page.tsx','utf8').split('\n// type AccountSettings')[0];
 const bottom=readFileSync('src/components/customer/BottomNav.tsx','utf8').split('\n// ')[0];
 assert.match(account,/href="\/customer\/addresses"/);
 assert.match(account,/href="\/customer\/history"/);
 assert.match(bottom,/trackingHref \?\? '\/customer\/history'/);
 assert.match(bottom,/href:'\/customer\/account'/);
 assert.match(mobile,/href=\{\x60\/customer\/track\/\$\{activeOrder\.id\}\x60\}/);
 assert.match(header,/onClick=\{\(\) => void signOut\(\)\}/);
});

test('drawer keeps all descriptions and priority with a single local glyph per link',()=>{
 const definition=header.match(/const DRAWER_LINKS = \[([\s\S]*?)\];/)?.[1] ?? '';
 const keys=[...definition.matchAll(/NAV_LINKS\.(\w+)/g)].map(m=>m[1]);
 assert.deepEqual(keys,['allServices','pricing','howItWorks','technicians','contact','blog','about','partner']);
 for(const href of ['/services','/pricing','/how-it-works','/technicians','/contact','/blog','/about','/register/pro']){
  assert.ok(header.includes("href: '"+href+"', hint: '"));
 }
 const nav=header.slice(header.indexOf('<nav aria-label="Mobile">'),header.indexOf('</nav>',header.indexOf('<nav aria-label="Mobile">')));
 assert.match(nav,/DRAWER_LINKS\.map/);
 assert.match(nav,/\{link\.hint\}/);
 assert.match(nav,/min-h-\[52px\]/);
 assert.match(nav,/break-words/);
 assert.match(nav,/prefetch=\{false\}/);
 assert.match(nav,/onClick=\{\(\) => setMobileOpen\(false\)\}/);
 assert.equal((nav.match(/<ArrowRight/g)||[]).length,1);
 assert.equal((nav.match(/<MenuGlyph/g)||[]).length,1);
 assert.match(nav,/name=\{link\.glyph\}/);
 assert.match(nav,/h-5 w-5 shrink-0/);
 const menuGlyph=readFileSync('src/components/navigation/MenuGlyph.tsx','utf8');
 for(const key of keys){
  assert.ok(header.includes("glyph: '"+key+"'"),key);
  assert.ok(menuGlyph.includes(key+':'),key);
 }
 assert.match(menuGlyph,/aria-hidden="true" focusable="false"/);
 assert.doesNotMatch(menuGlyph,/import |fetch\(|useEffect\(|useState\(|<image|<img|https?:/);
});
test('identity card identifies the user and labels the actual role-aware destination',()=>{
 const card=header.slice(header.indexOf('href={isCustomer ? "/customer/account" : dashboardHref}'),header.indexOf('{activeOrder ?',header.indexOf('href={isCustomer ? "/customer/account" : dashboardHref}')));
 assert.match(card,/\{displayName\}/);
 assert.match(card,/isCustomer \? 'My account' : 'Dashboard'/);
 assert.doesNotMatch(card,/user\.email/);
 assert.match(card,/line-clamp-2/);
 assert.match(card,/overflow-wrap:anywhere/);
 assert.match(card,/title=\{displayName\}/);
 assert.match(card,/prefetch=\{false\}/);
 assert.match(header,/w-\[22rem\] max-w-\[92vw\]/);
 assert.match(header,/min-\[360px\]:grid-cols-2/);
});
