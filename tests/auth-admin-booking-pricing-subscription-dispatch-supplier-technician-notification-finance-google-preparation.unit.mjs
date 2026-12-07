import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync(new URL('../supabase/migrations/20261207052709_prepare_google_customer_hook_and_unique_indexes.sql',import.meta.url),'utf8');
test('Google preparation preserves password claims and rejects unauthorized OAuth',()=>{
 assert.match(sql,/RETURN event;/);
 assert.match(sql,/p.role='customer' AND p.status='active'/);
 assert.match(sql,/approved IS DISTINCT FROM mail OR verified_email IS DISTINCT FROM mail/);
 assert.match(sql,/REVOKE ALL ON FUNCTION public.aurotap_google_access_token_hook\(jsonb\) FROM PUBLIC,anon,authenticated/);
 assert.match(sql,/GRANT EXECUTE ON FUNCTION public.aurotap_google_access_token_hook\(jsonb\) TO supabase_auth_admin/);
});
test('database preparation creates uniqueness indexes without changing existing booking, pricing, subscription, dispatch, supplier, technician, notification or finance policies',()=>{
 assert.match(sql,/CREATE UNIQUE INDEX IF NOT EXISTS profiles_normalized_phone_unique/);
 assert.match(sql,/CREATE UNIQUE INDEX IF NOT EXISTS profiles_normalized_email_unique/);
 assert.doesNotMatch(sql,/\b(?:CREATE POLICY|DROP POLICY|ALTER POLICY|DROP TABLE|TRUNCATE|DELETE FROM|UPDATE public\.)\b/i);
});
