import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('account snapshots are short-lived and owner scoped, with legacy cache removed',()=>{
 const s=read('src/app/customer/account/page.tsx');
 assert.match(s,/CACHE_TTL = 5 \* 60_000/);
 assert.match(s,/cached\?\.owner !== userId/);
 assert.match(s,/cached\?\.profile\?\.id !== userId/);
 assert.match(s,/age > CACHE_TTL/);
 assert.match(s,/sessionStorage.removeItem\('aurotap-account-v1'\)/);
 assert.match(s,/key=\{auth.session\?\.userId/);
 assert.match(s,/clearAccountCache\(\); logout/);
 assert.match(s,/if \(userId && !sameCustomer\(userId\)\) return/);
 assert.match(s,/cache: 'no-store'/);
});
test('account shortcuts are reachable with shared bottom navigation and guarded guest flows',()=>{
 const s=read('src/app/customer/account/page.tsx');
 for(const route of ['subscriptions','loyalty','history','addresses','home','referrals','support','account-recovery'])assert.ok(s.includes('href="/customer/'+route+'"'));
 for(const route of ['subscriptions','loyalty','referrals','addresses','support','history','home'])assert.match(read('src/app/customer/'+route+'/page.tsx').split('\n').filter(line=>!line.trimStart().startsWith('//')).join('\n'),/<BottomNav/);
 assert.match(read('src/app/customer/subscriptions/page.tsx'),/href="\/"\s+className="hover:text-cyan-700"/);
 assert.match(read('src/app/customer/referrals/page.tsx'),/if \(hydrated && !isLoggedIn && invited\)/);
});
