import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const home=readFileSync('src/app/(public)/HomeClient.tsx','utf8');
const page=readFileSync('src/app/(public)/page.tsx','utf8');
const lum=h=>h.match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
test('homepage auth and booking visual palette is scoped and primary CTA contrast exceeds AA',()=>{
 assert.match(home,/\.aw-home\{--navy:#0B3064/);
 assert.match(home,/\.aw-hero-bg\{background:linear-gradient\(135deg,#0754B8/);
 assert.match(home,/\.aw-hero-bg \.aw-btn\{background:#FFFFFF;color:#0754B8/);
 assert.ok((lum('FFFFFF')+.05)/(lum('0754B8')+.05)>=4.5);
 assert.ok((lum('BDEBFF')+.05)/(lum('0754B8')+.05)>=4.5);
 assert.doesNotMatch(home,/\.aw-btn\{[^}]*animation:aw-grad/);
 assert.match(page,/themeColor: '#0754B8'/);
});
test('home retains live price checks, authenticated booking links and coverage lookup',()=>{
 for(const s of ['/book?service=water_can','/book?service=plumbing','/book?service=tank_cleaning','/auth/register','/api/cities','/api/founding-members','pricingReady','refreshSettings','initialCities'])assert.ok(home.includes(s),s);
 assert.match(home,/id="services" className="py-12 sm:py-16 relative bg-\[#EAF4FF\]/);
 assert.match(home,/id="how-it-works" className="py-12 sm:py-16 relative bg-\[#EAF4FF\]/);
});
