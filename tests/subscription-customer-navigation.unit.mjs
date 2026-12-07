import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const active = path => readFileSync(path,'utf8').split('\n').filter(line=>!line.trimStart().startsWith('//')).join('\n');
test('subscription and loyalty pages retain their existing account return and safe-area bottom navigation',()=>{
 const sub=active('src/app/customer/subscriptions/page.tsx');
 assert.match(sub,/<BottomNav \/>/);
 assert.match(sub,/pb-\[calc\(7rem\+env\(safe-area-inset-bottom\)\)\]/);
 assert.match(sub,/href="\/"\s+className="hover:text-cyan-700"/);
 assert.match(sub,/href="\/customer\/account"/);
 assert.match(sub,/href="\/customer\/loyalty"/);
 assert.match(sub,/Automatic payment debit is not enabled/);
 const loyalty=active('src/app/customer/loyalty/page.tsx');
 assert.match(loyalty,/<BottomNav \/>/);
 assert.match(loyalty,/href="\/customer\/account"/);
 assert.match(loyalty,/if \(!isCustomer\)/);
 assert.match(active('src/app/customer/account/page.tsx'),/href="\/customer\/subscriptions"/);
});
