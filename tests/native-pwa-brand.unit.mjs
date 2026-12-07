import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAUNCH_NAME,APP_NAME,LAUNCH_ICONS,APPLE_STARTUP_IMAGES,LAUNCH_ASSETS,LAUNCH_BACKGROUND} from '../src/lib/pwa/launch-assets.ts';
test('native brand and versioned icons match both existing public manifests without changing installed identity',()=>{
 assert.equal(LAUNCH_NAME,'AuroTap.in');assert.equal(APP_NAME,'AuroTap');assert.equal(LAUNCH_BACKGROUND,'#F8FAFC');
 for(const path of ['public/manifest.json','public/manifest.webmanifest']){
 const m=JSON.parse(readFileSync(path,'utf8'));assert.equal(m.id,'/');assert.equal(m.start_url,'/');assert.equal(m.name,APP_NAME);assert.equal(m.short_name,APP_NAME);assert.equal(m.background_color,LAUNCH_BACKGROUND);
 assert.deepEqual(m.icons.map(i=>i.src).sort(),LAUNCH_ICONS.map(i=>i.src).sort());
 }
 assert.ok(LAUNCH_ICONS.every(i=>i.src.includes('/launch-v4/')));assert.ok(APPLE_STARTUP_IMAGES.every(i=>i.url.includes('/launch-v4/')));
 assert.equal(LAUNCH_ICONS.length,4);assert.equal(LAUNCH_ASSETS.length,new Set(LAUNCH_ASSETS).size);assert.equal(APPLE_STARTUP_IMAGES.length,10);
 assert.match(readFileSync('src/app/manifest.ts','utf8'),/id: '\/\?source=pwa'/);
 assert.match(readFileSync('src/app/icons/launch-v4/[asset]/route.tsx','utf8'),/dynamicParams = false/);
});

test('vector wordmark is bold without font fallback or a second splash',()=>{
 const route=readFileSync('src/app/icons/launch-v4/[asset]/route.tsx','utf8');
 assert.match(route,/function Wordmark/);assert.match(route,/function Mark/);
 assert.match(route,/startup \|\| maskable \? LAUNCH_BACKGROUND : 'transparent'/);
 assert.match(route,/maskable \? \.64/);assert.match(route,/maskable \? \.29/);
 assert.doesNotMatch(route,/fontWeight|useEffect|setTimeout|fetch\(/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/\/icons\/launch-v4\/icon-512\.png/);
 for(const path of ['public/aurotap-mark.svg','public/favicon.svg','public/splash-logo.svg','public/icons/splash-logo.svg']){
  const svg=readFileSync(path,'utf8');assert.match(svg,/M7 85 45 12/);assert.match(svg,/#1594C4/);
 }
 assert.match(readFileSync('src/app/icons/launch-v2/[asset]/route.tsx','utf8'),/dynamicParams = false/);
 assert.match(readFileSync('src/app/icons/launch-v3/[asset]/route.tsx','utf8'),/dynamicParams = false/);
 assert.match(readFileSync('src/app/manifest.ts','utf8'),/short_name: APP_NAME/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/title: INSTALLED_APP_NAME/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/APP_NAME as INSTALLED_APP_NAME/);
});
