import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isActiveStatus} from '../src/lib/order-status.ts';
const read=p=>readFileSync(p,'utf8');
test('tracking eligibility includes all ongoing statuses and excludes completed and cancelled orders',()=>{
 for(const status of ['PENDING','ASSIGNED','IN_PROGRESS'])assert.equal(isActiveStatus(status),true);
 for(const status of ['COMPLETED','CANCELLED','FAILED'])assert.equal(isActiveStatus(status),false);
});
test('account routes to the real active orders filter without adding order requests',()=>{
 const account=read('src/app/customer/account/page.tsx');
 assert.match(account,/href="\/customer\/history\?filter=active"/);
 assert.match(account,/stats\.active_orders/);
 assert.doesNotMatch(account,/useCustomerOrders\(|customerOrdersList\(/);
 const history=read('src/app/customer/history/page.tsx');
 assert.match(history,/FILTERS\.find\(item => item\.value === search\.get\('filter'\)\)/);
 assert.match(history,/useState<OrderFilter>\(initialFilter\)/);
 assert.match(history,/key=\{\x60\$\{auth\.session\?\.userId/);
 assert.match(history,/ordersListMode/);
 assert.match(history,/Track order/);
 assert.match(history,/View details/);
 assert.match(history,/href=\{\x60\/customer\/track\/\$\{order\.id\}/);
 assert.match(read('src/components/customer/BottomNav.tsx'),/!publicMode && !ordersListMode && activeOrderId/);
});
test('both route boundaries are static, and history uses the page skeleton during session loading',()=>{
 for(const [path,label] of [['history','Loading orders'],['track/[id]','Loading order tracking']]){
  const source=read('src/app/customer/'+path+'/loading.tsx');
  assert.ok(source.includes(label));assert.match(source,/role="status"/);
  assert.doesNotMatch(source,/use client|animate-pulse|setTimeout|fetch\(/);
 }
 const history=read('src/app/customer/history/page.tsx');
 assert.match(history,/<Suspense fallback=\{<OrdersLoading \/>\}/);
 assert.match(history,/if \(!hydrated \|\| !isLoggedIn\) return <OrdersLoading \/>/);
 const track=read('src/app/customer/track/[id]/page.tsx');
 assert.match(track,/home: '\/'/);
 assert.match(track,/if \(loadPromise\.current\) return loadPromise\.current/);
 assert.match(track,/Loading your live order details/);
});

test('account places frequent actions before profile details and keeps all distinct destinations',()=>{
 const account=read('src/app/customer/account/page.tsx').split("// 'use client';")[0];
 const orders=account.indexOf('href="/customer/history" className={');
 const edit=account.indexOf('onClick={focusForm}');
 const track=account.indexOf('href="/customer/history?filter=active"');
 const address=account.indexOf('<Row href="/customer/addresses"');
 const support=account.indexOf('<Row href="/customer/support"');
 const profile=account.indexOf('{/* Profile form */}');
 assert.ok(orders>=0 && orders<edit && edit<track && track<address && address<support && support<profile);
 for(const path of ['/customer/addresses','/customer/support','/customer/subscriptions','/customer/loyalty','/customer/home','/customer/referrals','/customer/account-recovery','/terms'])assert.equal(account.split('<Row href="'+path+'"').length,2,path);
 assert.match(account,/onClick=\{\(\) => setSignOutOpen\(true\)\}/);
});
