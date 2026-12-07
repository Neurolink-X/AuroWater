import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('both sign-in methods preserve explicit guest service intent without transferring private addresses',()=>{
 const helper=readFileSync('src/lib/auth/booking-handoff.ts','utf8');
 const fieldLine=helper.split('\n').find(s=>s.startsWith('const fields='));
 assert.match(fieldLine,/serviceKey/);
 assert.doesNotMatch(fieldLine,/address|phone|notes|lat|lng|payment|slot/i);
 for(const page of ['src/app/auth/login/page.tsx','src/app/auth/register/page.tsx','src/app/auth/google/complete/page.tsx'])assert.match(readFileSync(page,'utf8'),/resumeGuestBooking/);
 assert.match(readFileSync('src/components/auth/GoogleAuthButton.tsx','utf8'),/new URL\('\/auth\/google\/callback', origin\)/);
});
