import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {professionalErrorStep,professionalScopeErrors,professionalPasswordErrors} from '../src/lib/auth/professional-registration.ts';
test('professional signup validates required details at their own step',()=>{
 assert.equal(professionalErrorStep(['password','phone']),1);
 assert.equal(professionalErrorStep(['skills','terms']),2);
 assert.equal(professionalErrorStep(['confirmPassword']),3);
 assert.deepEqual(Object.keys(professionalScopeErrors('technician','',[],[])),['skills','serviceCities']);
 assert.deepEqual(professionalScopeErrors('technician','',['Plumbing'],['Kanpur']),{});
 assert.ok(professionalScopeErrors('supplier',' ',[],[]).businessName);
 assert.deepEqual(professionalScopeErrors('supplier','Water company',[],[]),{});
 assert.ok(professionalPasswordErrors('Password1','Password2').confirmPassword);
 assert.deepEqual(professionalPasswordErrors('Password1','Password1'),{});
});
test('all professional registration data still maps to existing APIs',()=>{
 const source=readFileSync('src/app/auth/register/page.tsx','utf8');
 for(const role of ['supplier','technician'])for(const step of [1,2,3])assert.ok(source.includes("role === '"+role+"' && professionalStep === "+step));
 for(const field of ['requested_skills: selectedSkills','requested_service_cities: selectedTechCities','business_name: supplierBusinessName.trim()','gst_number: supplierGst.trim() || undefined','vehicle_type: supplierFleetType'])assert.ok(source.includes(field),field);
 assert.match(source,/professionalStep !== 3.*advanceProfessionalStep/);
 assert.match(source,/submitting\.current = true/);
 assert.match(source,/role === 'customer' && <GoogleAuthButton/);
});
