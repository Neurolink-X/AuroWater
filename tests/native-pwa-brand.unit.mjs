import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAUNCH_NAME,LAUNCH_ICONS,APPLE_STARTUP_IMAGES,LAUNCH_ASSETS,LAUNCH_BACKGROUND} from '../src/lib/pwa/launch-assets.ts';
test('native brand and versioned icons match both existing public manifests without changing installed identity',()=>{
 assert.equal(LAUNCH_NAME,'AuroTap.in');assert.equal(LAUNCH_BACKGROUND,'#F8FAFC');
 for(const path of ['public/manifest.json','public/manifest.webmanifest']){
 const m=JSON.parse(readFileSync(path,'utf8'));assert.equal(m.id,'/');assert.equal(m.start_url,'/');assert.equal(m.name,LAUNCH_NAME);assert.equal(m.short_name,LAUNCH_NAME);assert.equal(m.background_color,LAUNCH_BACKGROUND);
 assert.deepEqual(m.icons.map(i=>i.src).sort(),LAUNCH_ICONS.map(i=>i.src).sort());
 }
 assert.ok(LAUNCH_ICONS.every(i=>i.src.includes('/launch-v2/')));assert.ok(APPLE_STARTUP_IMAGES.every(i=>i.url.includes('/launch-v2/')));
 assert.equal(LAUNCH_ICONS.length,4);assert.equal(LAUNCH_ASSETS.length,new Set(LAUNCH_ASSETS).size);assert.equal(APPLE_STARTUP_IMAGES.length,10);
 assert.match(readFileSync('src/app/manifest.ts','utf8'),/id: '\/\?source=pwa'/);
 assert.match(readFileSync('src/app/icons/launch-v2/[asset]/route.tsx','utf8'),/dynamicParams = false/);
});

test('upgraded auth and booking launch art uses a bold responsive wordmark without a second splash',()=>{
 const route=readFileSync('src/app/icons/launch-v2/[asset]/route.tsx','utf8');
 assert.match(route,/fontWeight:700/);assert.match(route,/startup \? \.125/);assert.match(route,/LAUNCH_NAME/);assert.match(route,/maskable \? \.105/);
 assert.doesNotMatch(route,/useEffect|setTimeout|fetch\(/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/\/icons\/launch-v2\/icon-512\.png/);
});
