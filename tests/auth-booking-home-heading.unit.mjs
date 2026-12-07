import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const luminance=h=>h.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
test('homepage booking hero only adjusts colour and local upper background shading',()=>{
 for(const bg of ['214E73','1C4668','173C5A'])for(const fg of ['FFFFFF','B8DDEB','F1F8FF'])assert.ok((luminance(fg)+.05)/(luminance(bg)+.05)>=4.5);
 assert.match(home,/\.hero-acc\{color:#B8DDEB\}/);
 assert.match(home,/\.aw-hero-bg::before\{[^}]*pointer-events:none;[^}]*transparent 480px/);
 assert.match(home,/\.aw-hero-bg\{background:linear-gradient\(135deg,#214E73 0%,#1C4668 60%,#173C5A 100%\)\}/);
 assert.match(home,/className="hero-hi block"/);
 assert.match(home,/className="hero-h hero-price-line block mt-2"/);
 assert.match(home,/className="hero-h block mt-1 hero-acc"/);
 assert.match(home,/\.aw-hero-bg \.hero-h\{font-size:clamp\(1\.9rem,8vw,2\.7rem\)/);
 assert.match(home,/\.aw-hero-bg \.hero-hi\{font-size:clamp\(1\.75rem,7vw,2\.6rem\)/);
 assert.match(home,/aw-hero-bg relative min-h-screen flex flex-col overflow-x-clip/);
 assert.match(home,/className="inline whitespace-nowrap" aria-live="polite"/);
});

test('hero CTAs retain geometry and use accessible, static elevation',()=>{
 for(const [fg,bg] of [['16436A','F4F8FB'],['F4F8FB','2C597B'],['F4F8FB','356589']]){
  const a=luminance(fg),b=luminance(bg);assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5);
 }
 assert.match(home,/\.aw-hero-copy h1\{text-shadow:/);
 assert.match(home,/\.aw-hero-bg \.aw-btn-ol\{[^}]*border-color:#A9C9DA[^}]*box-shadow:/);
 assert.match(home,/\.aw-hero-bg \.aw-btn\{[^}]*color:#16436A[^}]*box-shadow:/);
 assert.match(home,/className="aw-btn px-7 py-3\.5 text-sm sm:text-base"/);
 assert.match(home,/className="aw-btn-ol px-6 py-3\.5 text-sm sm:text-base"/);
});
