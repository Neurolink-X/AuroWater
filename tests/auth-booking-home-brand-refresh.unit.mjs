import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const page=readFileSync('src/app/(public)/page.tsx','utf8');
const lum=h=>h.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
test('homepage auth and booking visual palette is scoped and primary CTA contrast exceeds AA',()=>{
 assert.match(home,/\.aw-home\{--navy:#0B3064/);
 assert.match(home,/\.aw-hero-bg\{background:linear-gradient\(135deg,#214E73/);
 assert.match(home,/\.aw-hero-bg \.aw-btn\{background:#F4F8FB;color:#16436A/);
 assert.ok((lum('F4F8FB')+.05)/(lum('16436A')+.05)>=4.5);
 assert.ok((lum('B8DDEB')+.05)/(lum('214E73')+.05)>=4.5);
 assert.doesNotMatch(home,/\.aw-btn\{[^}]*animation:aw-grad/);
 assert.doesNotMatch(home,/animation:aw-hero-shimmer/);
 assert.ok((lum('F4F8FB')+.05)/(lum('2C597B')+.05)>=4.5);
 assert.match(page,/themeColor: '#214E73'/);
});
test('home retains live price checks, authenticated booking links and coverage lookup',()=>{
 for(const s of ['/book?service=water_can','/book?service=plumbing','/book?service=tank_cleaning','/auth/register','/api/cities','/api/founding-members','pricingReady','refreshSettings','initialCities'])assert.ok(home.includes(s),s);
 assert.match(home,/id="services" className="py-12 sm:py-16 relative bg-\[#EAF4FF\]/);
 assert.match(home,/id="how-it-works" className="py-12 sm:py-16 relative bg-\[#EAF4FF\]/);
});
