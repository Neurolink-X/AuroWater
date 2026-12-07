import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const login=readFileSync('src/app/auth/login/page.tsx','utf8');
const callback=readFileSync('src/app/auth/callback/route.ts','utf8');
test('mobile and touch login retains a full-width single-column form and native zoom',()=>{
 assert.match(login,/aw-login-shell relative min-h-dvh overflow-x-clip bg-white/);
 assert.match(login,/\.aw-login-card \{display:block;max-width:100%/);
 assert.match(login,/\.aw-login-decoration,\.aw-login-desktop-brand \{display:none/);
 assert.match(login,/aw-login-input h-\[52px\] w-full[^\n]+text-base/);
 assert.match(readFileSync('src/app/layout.tsx','utf8'),/width: 'device-width'/);
});
test('Google denial and cancellation have safe actionable messages; password and booking paths remain',()=>{
 assert.match(callback,/authError.includes\('Use your existing sign-in method\.'\)/);
 for(const code of ['google_existing_account','google_cancelled','google_signin_failed']){assert.ok(callback.includes(code));assert.ok(login.includes(code));}
 assert.match(callback,/googleClaims\(exchangedToken\)\.hook/);
 assert.match(login,/authLogin\(/);assert.match(login,/resumeGuestBooking/);assert.match(login,/Dismiss/);
 assert.doesNotMatch(login,/decodeURIComponent\(urlError\)/);
});
