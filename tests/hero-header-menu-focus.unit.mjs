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
 assert.ok(quick>0 && quick<service && service<footer);
 for(const path of ['/customer/history','/customer/addresses','/customer/account','/notifications']) assert.ok(header.includes(path));
 assert.match(header,/isCustomer && <Link href="\/customer\/history"/);
 assert.match(header,/isCustomer && <Link href="\/customer\/addresses"/);
 assert.match(header,/onClick=\{\(\) => void signOut\(\)\}/);
});
