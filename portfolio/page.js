import {CasePageShell} from './shells.js';
import {parseRoute,caseURL,baseURL} from './model.js';
let initialized=false;
export async function initPage(){
  if(initialized)return;initialized=true;
  const base=baseURL(document.querySelector('meta[name="mercury-base"]')?.content||'/'),route=parseRoute(location.href,base);
  const back=document.querySelector('[data-return-works]');
  if(route.unit&&back)back.href=`${base}?unit=${route.unit.slice(1).padStart(2,'0')}#works`;
  if(route.id)history.replaceState({kind:'page'},'',caseURL(route.id,route.lens,base));
  const shell=new CasePageShell(document.getElementById('pf-page-body'),{base,onLens:lens=>history.replaceState({kind:'page'},'',caseURL(shell.current.id,lens,base))});
  await shell.open(route.id,route.lens,{hydrate:true});
  addEventListener('pagehide',()=>shell.dispose());
  addEventListener('pageshow',event=>{if(event.persisted){const current=parseRoute(location.href,base);shell.open(current.id,current.lens,{hydrate:true});}});
}
if(document.getElementById('pf-page-body'))initPage();
