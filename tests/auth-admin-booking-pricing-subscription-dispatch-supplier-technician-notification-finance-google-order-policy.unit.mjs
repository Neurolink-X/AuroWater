import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync(new URL('../supabase/migrations/20261207054049_enforce_google_customer_profile_before_order.sql',import.meta.url),'utf8');
test('Google order protection is additive, restrictive, insert-only and owner-bound',()=>{
 assert.match(sql,/AS RESTRICTIVE FOR INSERT TO authenticated/);
 assert.match(sql,/customer_id=\(SELECT auth.uid\(\)\)/);
 assert.match(sql,/p\.role='customer'/);
 assert.match(sql,/aurotap_google_terms_version/);
 assert.match(sql,/NOT \(coalesce/);
 assert.doesNotMatch(sql.replace(/^\s*--.*$/gm,''),/\b(?:DROP TABLE|TRUNCATE|DELETE FROM|UPDATE public\.|GRANT)\b/i);
});
