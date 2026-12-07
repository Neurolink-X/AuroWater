import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAUNCH_ICONS,APPLE_STARTUP_IMAGES} from '../src/lib/pwa/launch-assets.ts';
test('auth and booking retain installed identity and no launch overlay on route transitions',()=>{
 const manifest=readFileSync('src/app/manifest.ts','utf8');
 assert.match(manifest,/id: '\/\?source=pwa'/);
 assert.equal(LAUNCH_ICONS.length,4);assert.equal(APPLE_STARTUP_IMAGES.length,10);
 const layout=readFileSync('src/app/layout.tsx','utf8');
 assert.doesNotMatch(layout.split('\n').filter(s=>!s.trim().startsWith('//')).join('\n'),/id="app-splash"|<SplashController/);
 assert.match(readFileSync('src/app/loading.tsx','utf8'),/role="status"/);
});

test('public header uses one current brand across mobile and native install help',()=>{
 const header=readFileSync('src/components/layout/Header.tsx','utf8').split('\n').filter(line=>!line.trimStart().startsWith('//')).join('\n');
 assert.doesNotMatch(header,/AuroWater|Aurotap/);
 assert.match(header,/aria-label="AuroTap home"/);
 assert.match(header,/min-\[320px\]:block/);
 assert.match(header,/\/brand\/aurotap-v5-wordmark-light\.svg/);
 assert.match(header,/Install AuroTap app/);
 const history=readFileSync('src/app/customer/history/page.tsx','utf8');
 assert.match(history,/href="\/"\s+className="inline-flex min-h-9[^"]*"\s*>\s*← Home/);
});
