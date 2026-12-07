import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const luminance=h=>h.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
test('homepage booking heading has accessible emphasis without changing the live price',()=>{
 for(const bg of ['0754B8','064A9B','08376E'])for(const fg of ['FFFFFF','FFE08A','E0F2FE'])assert.ok((luminance(fg)+.05)/(luminance(bg)+.05)>=4.5);
 assert.match(home,/\.hero-price-line \.hero-price\{color:#FFE08A/);
 assert.match(home,/className="hero-price inline whitespace-nowrap" aria-live="polite"/);
 assert.match(home,/pricingReady \? `\$\{displayPrice\(currentNormal\)\},`/);
 assert.match(home,/\.aw-hero-bg \.hero-services\{font-size:clamp\(1\.25rem,5\.4vw,1\.85rem\)/);
 assert.match(home,/aw-hero-bg relative min-h-screen flex flex-col overflow-x-clip/);
});
