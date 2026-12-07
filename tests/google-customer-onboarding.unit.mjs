import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {googleReturnPath,googleIdentityAllowed,googleProfileComplete,googleClaims,activeGoogleCustomer,GOOGLE_TERMS_VERSION} from '../src/lib/auth/google-customer.ts';
const u={email:'person@example.com',email_confirmed_at:'2026-12-07',app_metadata:{provider:'google'},identities:[{provider:'google',identity_data:{email:'person@example.com',email_verified:true}}]};
const p={role:'customer',status:'active',email:u.email,full_name:'Test Person',phone:'9876543210',city:'Kanpur',is_active:true};
test('safe booking and referral resume without cross-origin or admin redirects',()=>{
 for(const path of ['//evil.test','/\\evil.test','/admin/dashboard','https://evil.test','/auth/login','/customer/../admin'])assert.equal(googleReturnPath(path),'/');
 for(const path of [null,'/','/customer/home','/customer/home?from=login','/customer/account','/customer/account/?complete=phone'])assert.equal(googleReturnPath(path),'/');
 assert.equal(googleReturnPath('/customer/history'),'/customer/history');
 assert.equal(googleReturnPath('/customer/track/order-id'),'/customer/track/order-id');
 assert.equal(googleReturnPath('/book#step-3'),'/book#step-3');
 assert.equal(googleReturnPath('/customer/referrals?code=ABC'),'/customer/referrals?code=ABC');
});
test('Google email ownership and explicit password-proven opt-in for legacy mixed accounts',()=>{
 assert.equal(googleIdentityAllowed(u),true);
 const mixed={...u,identities:[...u.identities,{provider:'email'}]};
 assert.equal(googleIdentityAllowed(mixed),false);
 assert.equal(googleIdentityAllowed({...mixed,app_metadata:{aurotap_google_link_approved_email:u.email}}),false);
 assert.equal(googleIdentityAllowed({...mixed,app_metadata:{aurotap_google_link_approved_email:u.email,aurotap_email_ownership_verified:u.email}}),true);
 assert.equal(googleIdentityAllowed({...u,identities:[{provider:'google',identity_data:{email:u.email,email_verified:false}}]}),false);
});
test('server-owned consent, active role, phone and city are required for Google booking',()=>{
 assert.equal(googleProfileComplete(u,p),false);
 const accepted={...u,app_metadata:{...u.app_metadata,aurotap_google_terms_version:GOOGLE_TERMS_VERSION}};
 assert.equal(googleProfileComplete(accepted,p),true);
 for(const patch of [{phone:null},{city:null},{full_name:'User'},{status:'suspended'},{role:'admin'},{deleted_at:'now'},{is_active:false}])assert.equal(googleProfileComplete(accepted,{...p,...patch}),false);
 assert.equal(activeGoogleCustomer({...p,role:'supplier'}),false);
});
test('hook claim and direct order guard remain separate from UI hints',()=>{
 const payload=Buffer.from(JSON.stringify({aurotap_google_customer:true,amr:[{method:'oauth'}]})).toString('base64url');
 assert.deepEqual(googleClaims('x.'+payload+'.x'),{hook:true,oauth:true});
 const sql=readFileSync('sql/google_customer_launch_guard.sql','utf8');
 assert.match(sql,/AS RESTRICTIVE FOR INSERT TO authenticated/);
 assert.match(sql,/REVOKE ALL ON FUNCTION public.aurotap_google_access_token_hook/);
 assert.match(readFileSync('src/app/api/customer/orders/route.ts','utf8'),/GOOGLE_PROFILE_INCOMPLETE/);
});
