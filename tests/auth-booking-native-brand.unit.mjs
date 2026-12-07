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
