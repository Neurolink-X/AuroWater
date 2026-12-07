import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const luminance=h=>h.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
test('homepage booking hero only adjusts colour and local upper background shading',()=>{
 for(const bg of ['0754B8','064A9B','08376E'])for(const fg of ['FFFFFF','E0F2FE','F1F8FF'])assert.ok((luminance(fg)+.05)/(luminance(bg)+.05)>=4.5);
 assert.match(home,/\.hero-acc\{color:#E0F2FE\}/);
 assert.match(home,/\.aw-hero-bg::before\{[^}]*pointer-events:none;[^}]*transparent 480px/);
 assert.match(home,/\.aw-hero-bg\{background:linear-gradient\(135deg,#0754B8 0%,#064A9B 60%,#08376E 100%\)\}/);
 assert.match(home,/className="hero-hi block"/);
 assert.match(home,/className="hero-h hero-price-line block mt-2"/);
 assert.match(home,/className="hero-h block mt-1 hero-acc"/);
 assert.match(home,/\.aw-hero-bg \.hero-h\{font-size:clamp\(1\.9rem,8vw,2\.7rem\)/);
 assert.match(home,/\.aw-hero-bg \.hero-hi\{font-size:clamp\(1\.75rem,7vw,2\.6rem\)/);
 assert.match(home,/aw-hero-bg relative min-h-screen flex flex-col overflow-x-clip/);
 assert.match(home,/className="inline whitespace-nowrap" aria-live="polite"/);
});
