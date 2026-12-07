import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAUNCH_NAME,APP_NAME,LAUNCH_ICONS,APPLE_STARTUP_IMAGES,LAUNCH_ASSETS,LAUNCH_BACKGROUND,NATIVE_LAUNCH_BACKGROUND,BRAND_MARK_PATH,BRAND_DROP_PATH,BRAND_WAVE_PATH,BRAND_WORDMARK_PATH,BRAND_DOMAIN_SUFFIX_PATH} from '../src/lib/pwa/launch-assets.ts';
test('native brand and versioned icons match both existing public manifests without changing installed identity',()=>{
 assert.equal(LAUNCH_NAME,'AuroTap.in');assert.equal(APP_NAME,'AuroTap');assert.equal(LAUNCH_BACKGROUND,'#F8FAFC');assert.equal(NATIVE_LAUNCH_BACKGROUND,'#0754B8');
 for(const path of ['public/manifest.json','public/manifest.webmanifest']){
  const m=JSON.parse(readFileSync(path,'utf8'));assert.equal(m.id,'/');assert.equal(m.start_url,'/');assert.equal(m.name,APP_NAME);assert.equal(m.short_name,APP_NAME);assert.equal(m.background_color,NATIVE_LAUNCH_BACKGROUND);
  assert.deepEqual(m.icons.map(i=>i.src).sort(),LAUNCH_ICONS.map(i=>i.src).sort());
 }
 assert.ok(LAUNCH_ICONS.every(i=>i.src.includes('/launch-v5/')));assert.ok(APPLE_STARTUP_IMAGES.every(i=>i.url.includes('/launch-v5/')));
 assert.equal(LAUNCH_ICONS.length,4);assert.equal(LAUNCH_ASSETS.length,new Set(LAUNCH_ASSETS).size);assert.equal(APPLE_STARTUP_IMAGES.length,10);
 assert.match(readFileSync('src/app/manifest.ts','utf8'),/id: '\/\?source=pwa'/);
});
test('native launch has one static symbol and a wordmark only on dedicated startup assets',()=>{
 const route=readFileSync('src/app/icons/launch-v5/[asset]/route.tsx','utf8');
 assert.match(route,/dynamicParams = false/);assert.match(route,/force-static/);
 assert.match(route,/startup && <Wordmark/);assert.match(route,/maskable \? \.64/);
 assert.match(route,/backgroundColor:NATIVE_LAUNCH_BACKGROUND/);
 assert.doesNotMatch(route,/fontWeight|useEffect|setTimeout|fetch\(/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/\/icons\/launch-v5\/icon-512\.png/);
 for(const path of ['public/aurotap-mark.svg','public/favicon.svg','public/splash-logo.svg','public/icons/splash-logo.svg','public/brand/aurotap-v5-mark.svg']){
  const svg=readFileSync(path,'utf8');for(const part of [BRAND_MARK_PATH,BRAND_DROP_PATH,BRAND_WAVE_PATH])assert.ok(svg.includes(part),path);
  assert.doesNotMatch(svg,/<animate|<script|<image|<filter/);assert.ok(Buffer.byteLength(svg)<4000);
 }
 for(const path of ['public/brand/aurotap-v5-wordmark-light.svg','public/brand/aurotap-v5-wordmark-dark.svg']){
  const svg=readFileSync(path,'utf8');assert.ok(svg.includes(BRAND_WORDMARK_PATH));assert.ok(!svg.includes(BRAND_DOMAIN_SUFFIX_PATH));
 }
 assert.ok(readFileSync('public/splash-logo.svg','utf8').includes(BRAND_DOMAIN_SUFFIX_PATH));
 for(const version of [1,2,3,4])assert.match(readFileSync('src/app/icons/launch-v'+version+'/[asset]/route.tsx','utf8'),/dynamicParams = false/);
 assert.match(readFileSync('src/app/manifest.ts','utf8'),/short_name: APP_NAME/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/title: INSTALLED_APP_NAME/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/APP_NAME as INSTALLED_APP_NAME/);
 const ico=readFileSync('src/app/favicon.ico');assert.equal(ico.readUInt16LE(2),1);assert.equal(ico.readUInt16LE(4),2);assert.ok(ico.length<4096);
});
