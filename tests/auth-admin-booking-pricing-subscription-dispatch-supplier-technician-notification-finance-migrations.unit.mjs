import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL('../supabase/migrations/'+name,import.meta.url),'utf8');
const auth=read('20261207042742_auth_role_and_profile_security_p0.sql');
const app=read('20261207042828_partner_application_auth_write_hardening.sql');
const tech=read('20261207042907_technician_service_request_flow_latest_kyc.sql');
const shop=read('20261207042924_supplier_shop_atomic_approval_hardened.sql');
test('auth bootstrap never accepts admin metadata, preserves existing profiles and keeps manual partners pending',()=>{
 assert.match(auth,/v_role text := 'customer'/);
 assert.match(auth,/raw_app_meta_data->>'provider' = 'email'/);
 assert.match(auth,/ELSE 'customer' END/);
 assert.match(auth,/v_status := 'pending'/);
 assert.match(auth,/ON CONFLICT \(id\) DO NOTHING/);
 assert.match(auth,/DROP TRIGGER IF EXISTS aurowater_on_auth_user_created/);
 assert.match(auth,/role = 'admin' AND status = 'active' AND is_active = true AND deleted_at IS NULL/);
 assert.match(auth,/REVOKE TRUNCATE, TRIGGER, REFERENCES/);
 for(const field of ['role','status','is_active','approved_by','approved_at','deleted_at']) assert.ok(auth.includes("'"+field+"'"));
});
test('partner applications are owner-readable but not owner-writable; concurrent pending submissions are constrained',()=>{
 assert.match(app,/DROP POLICY IF EXISTS app_own/);
 assert.match(app,/FOR SELECT TO authenticated/);
 assert.match(app,/user_id = \(SELECT auth.uid\(\)\)/);
 assert.match(app,/CREATE UNIQUE INDEX IF NOT EXISTS applications_one_pending_per_role_idx/);
});
test('technician dispatch eligibility cannot be self-approved; latest KYC and service-only RPC access required',()=>{
 assert.match(tech,/account\.role<>'technician' OR account\.status<>'active'/);
 assert.match(tech,/ORDER BY document_slot,created_at DESC,id DESC/);
 assert.match(tech,/latest_approved<>3/);
 assert.match(tech,/FROM PUBLIC,anon,authenticated/);
 assert.match(tech,/TO service_role/);
 assert.match(tech,/FOR UPDATE/);
});
test('supplier shop change is service-only, row-locked and audited; protected location cannot bypass approval',()=>{
 assert.match(shop,/auth\.role\(\) IS DISTINCT FROM 'service_role'/);
 assert.match(shop,/status='active' AND is_active=true AND deleted_at IS NULL/);
 assert.match(shop,/FOR UPDATE/);
 assert.match(shop,/guard_supplier_shop_base_write/);
 assert.match(shop,/supplier_shop_location_history/);
 assert.match(shop,/FROM PUBLIC,anon,authenticated/);
});
test('booking, pricing, subscriptions, dispatch, notifications and finance tables retain their existing data and policies during auth rollout',()=>{
 const sql=[auth,app,tech,shop].join('\n');
 assert.doesNotMatch(sql,/\b(?:DROP|TRUNCATE)\s+TABLE\b/i);
 for(const table of ['orders','subscriptions','pricing_versions','dispatch_work_queue','notifications','finance_ledger','supplier_stock']) {
   assert.doesNotMatch(sql,new RegExp('(?:ALTER TABLE|DELETE FROM|UPDATE|INSERT INTO|TRUNCATE TABLE)\\s+public\\.'+table+'\\b','i'));
 }
 assert.doesNotMatch(sql,/DROP POLICY[^;]+ON public\.(?:orders|subscriptions|notifications|supplier_stock)\b/i);
});
