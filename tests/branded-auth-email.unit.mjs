import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
test('all configured auth templates use official branding and no raw provider confirmation URL',()=>{
 const subjects=JSON.parse(read('supabase/templates/subjects.json'));
 assert.equal(Object.keys(subjects).length,13);
 for(const [name,subject] of Object.entries(subjects)){
  const html=read('supabase/templates/'+name+'.html');
  assert.match(subject,/AuroTap/);assert.match(html,/AuroTap/);
  assert.doesNotMatch(html,/supabase\.co|localhost|ConfirmationURL/);
  assert.match(html,/https:\/\/aurotap\.in\//);
 }
 assert.match(read('supabase/templates/recovery.html'),/auth\/email\?token_hash=\{\{ .TokenHash \}\}&amp;type=recovery/);
 assert.match(read('supabase/templates/reauthentication.html'),/\{\{ .Token \}\}/);
});
test('branded email interstitial does not auto-consume one-time token',()=>{
 const action=read('src/app/auth/email/EmailAction.tsx');
 assert.match(action,/onClick=\{proceed\}/);
 assert.match(action,/window\.history\.replaceState/);
 assert.match(read('src/components/auth/AuthPkceBridge.tsx'),/pathname === '\/auth\/email'/);
 assert.match(read('src/app/auth/callback/route.ts'),/type === 'signup' && user\.email/);
});

test('password recovery keeps accessible fallback URL and explicit security guidance on the branded interstitial',()=>{
 const html=read('supabase/templates/recovery.html');
 const url='https://aurotap.in/auth/email?token_hash={{ .TokenHash }}&amp;type=recovery';
 assert.equal(html.split('href="'+url+'"').length-1,2);
 assert.match(html,/copy and paste this link/);
 assert.match(html,/Your password will not change unless you complete the reset/);
 assert.match(html,/name="color-scheme" content="light"/);
 assert.match(html,/If you did not request it, you can ignore this email/);
});
