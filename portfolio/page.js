import {mountLanguageControls,onSiteLanguage,preferredLanguage} from './site-language.js';
import {CasePageShell} from './shells.js';
import {parseRoute,caseURL,baseURL} from './model.js';
let initialized=false;
function pageURL(id,lens,base){const raw=caseURL(id,lens,base),value=location.pathname.startsWith(base+'en/')?raw.replace(base,base+'en/'):raw;return value+(new URL(location.href).searchParams.get('lang')==='en'?(lens==='behind'?'&':'?')+'lang=en':'');}
export async function initPage(){
  if(initialized)return;initialized=true;
  const base=baseURL(document.querySelector('meta[name="mercury-base"]')?.content||'/'),route=parseRoute(location.href,base);
  mountLanguageControls(document.querySelector('.pf-shell-toolbar'));
  const back=document.querySelector('[data-return-works]');
  const syncBack=language=>{if(back)back.textContent=language==='en'?'Back to Works':'返回作品';};
  syncBack(preferredLanguage());
  onSiteLanguage(syncBack);
  if(route.unit&&back)back.href=`${base}?unit=${route.unit.slice(1).padStart(2,'0')}#works`;
  if(route.id)history.replaceState({kind:'page'},'',pageURL(route.id,route.lens,base));
  const shell=new CasePageShell(document.getElementById('pf-page-body'),{base,onLens:lens=>history.replaceState({kind:'page'},'',pageURL(shell.current.id,lens,base))});
  await shell.open(route.id,route.lens,{hydrate:true});
  addEventListener('pagehide',()=>shell.dispose());
  addEventListener('pageshow',event=>{if(event.persisted){const current=parseRoute(location.href,base);shell.open(current.id,current.lens,{hydrate:true});}});
}
if(document.getElementById('pf-page-body'))initPage();
