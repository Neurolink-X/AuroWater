import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync('src/app/auth/google/complete/page.tsx','utf8');
const api=readFileSync('src/app/api/auth/google-complete/route.ts','utf8');
test('Google auth retries an expired read session once, never replays a profile write, and refreshes claims after completion',()=>{
 assert.match(page,/if \(!body && res.status===401\)/);
 assert.match(page,/refreshed.data.session\?\.user.id===session.user.id/);
 assert.equal((page.match(/res=await request\(refreshed.data.session.access_token\)/g)??[]).length,1);
 assert.match(page,/if\(result.complete\)\{await finish\(result.profile,true\)/);
 assert.match(api,/await requireSupabaseAuth\(req\)/);
 assert.match(api,/googleClaims\(accessToken\)\.hook/);
});
