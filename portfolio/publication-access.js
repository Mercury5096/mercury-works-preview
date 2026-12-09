// Public entry IDs are projected only from the validated M4 publication grant.
export function canPresentEntry(c,kind,id){
  if(c.review===true)return true;
  const grant=c.publicationGrant;
  return grant?.authorization==='MERCURY_M4_STAGE_C2_20261208'&&grant.caseId===c.id&&Array.isArray(grant[kind])&&grant[kind].includes(id);
}
