import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {activeGoogleCustomer,googleProfileComplete,googleIdentityAllowed,GOOGLE_TERMS_VERSION} from '../src/lib/auth/google-customer.ts';
import {domainsForChangedPath} from '../scripts/platform-quality-contract.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const user={email:'customer@example.com',email_confirmed_at:'2026-12-07',identities:[{provider:'google',identity_data:{email:'customer@example.com',email_verified:true}}],app_metadata:{aurotap_google_terms_version:GOOGLE_TERMS_VERSION}};
const profile={role:'customer',status:'active',is_active:true,deleted_at:null,full_name:'Test Customer',phone:'9876543210',city:'Kanpur',email:user.email};
test('Google checkout rejects supplier, technician, inactive and incomplete profiles before any downstream action',()=>{
 assert.equal(googleIdentityAllowed(user),true);
 assert.equal(googleProfileComplete(user,profile),true);
 for(const role of ['supplier','technician','admin']) {
  assert.equal(activeGoogleCustomer({...profile,role}),false);
  assert.equal(googleProfileComplete(user,{...profile,role}),false);
 }
 for(const patch of [{status:'pending'},{status:'suspended'},{is_active:false},{deleted_at:'2026-12-07'},{phone:''},{city:''},{full_name:'User'}]) assert.equal(googleProfileComplete(user,{...profile,...patch}),false);
 assert.equal(googleProfileComplete({...user,app_metadata:{}},profile),false);
});
test('checkout profile gate precedes order insert, supplier and technician dispatch and their notifications',()=>{
 const route=read('src/app/api/customer/orders/route.ts').split('export async function POST')[1];
 const guard=route.indexOf('GOOGLE_PROFILE_INCOMPLETE');
 const insert=route.indexOf('.insert(');
 const dispatch=route.indexOf('isWater ? dispatchOrder(orderId) : dispatchTechnicianJob(orderId)');
 assert.ok(guard>=0 && insert>guard && dispatch>insert);
 const sql=read('sql/google_customer_launch_guard.sql');
 assert.match(sql,/AS RESTRICTIVE FOR INSERT TO authenticated/);
 assert.match(sql,/customer_id=\(SELECT auth.uid\(\)\)/);
 assert.match(sql,/p\.role='customer'/);
});
test('native launch and OAuth runtime files have explicit review ownership',()=>{
 for(const p of ['src/app/icons/launch-v1/[asset]/route.tsx','src/app/layout.tsx','src/app/loading.tsx','src/app/manifest.ts','src/lib/pwa/launch-assets.ts','src/components/auth/AuthPkceBridge.tsx','src/components/auth/GoogleAuthButton.tsx']) assert.ok(domainsForChangedPath(p).includes('auth'),p);
});
