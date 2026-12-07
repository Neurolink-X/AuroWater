export type ProfessionalStep = 1 | 2 | 3;
export function professionalErrorStep(fields: readonly string[]): ProfessionalStep {
  if(fields.some(field=>['fullName','email','phone','city'].includes(field)))return 1;
  if(fields.some(field=>['businessName','skills','serviceCities'].includes(field)))return 2;
  return 3;
}
export function professionalScopeErrors(role:'supplier'|'technician', businessName:string, skills:readonly string[], cities:readonly string[]):Record<string,string>{
  const errors:Record<string,string>={};
  if(role==='supplier'&&!businessName.trim())errors.businessName='Enter your business name.';
  if(role==='technician'){
    if(!skills.length)errors.skills='Select at least one professional skill.';
    if(!cities.length)errors.serviceCities='Select at least one service city.';
  }
  return errors;
}
export function professionalPasswordErrors(password:string,confirmation:string):Record<string,string>{
  return password===confirmation?{}:{confirmPassword:'Passwords do not match.'};
}
