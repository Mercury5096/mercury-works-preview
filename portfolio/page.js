import {mountLanguageControls,onSiteLanguage,preferredLanguage} from './site-language.js';
import {CasePageShell} from './shells.js';
import {parseRoute,baseURL,worksReturnURL,localizedCaseURL} from './model.js';
import {renderCaseSeqNav} from './case-seq-nav.js';

const WORKS_RETURN_KEY='mercury:works-return';
function readWorksReturn(){try{const raw=sessionStorage.getItem(WORKS_RETURN_KEY);return raw?JSON.parse(raw):null;}catch{return null;}}
function writeWorksReturn(data){try{if(data===null)sessionStorage.removeItem(WORKS_RETURN_KEY);else sessionStorage.setItem(WORKS_RETURN_KEY,JSON.stringify(data));}catch{}}

let initialized=false;
export async function initPage(){
  if(initialized)return;initialized=true;
  const base=baseURL(document.querySelector('meta[name="mercury-base"]')?.content||'/');
  let route=parseRoute(location.href,base);
  const saved=readWorksReturn();
  const hasMatchingSaved=Boolean(saved&&(saved.pendingReturn||route.units.length>0||route.from)&&(saved.focusCase===route.id||route.units.length>0));
  if(!hasMatchingSaved&&!route.units.length&&!route.from)writeWorksReturn(null);
  let returnUnits=route.units.length?route.units:(hasMatchingSaved?(saved?.selectedUnits||[]):[]);
  let fromCase=route.id||route.from||saved?.focusCase||null;
  const enPath=route.enPath||Boolean(hasMatchingSaved&&saved?.enPath);
  const indexCache={zh:null,en:null};

  async function ensureIndex(lang){
    const target=lang==='en'?'en':'zh';
    if(indexCache[target])return indexCache[target];
    const res=await fetch(`${base}data/case-index.${target}.json`);
    if(!res.ok)throw Error('index');
    indexCache[target]=(await res.json()).cases||[];
    return indexCache[target];
  }

  mountLanguageControls(document.querySelector('.pf-shell-toolbar'));
  const host=document.getElementById('pf-page-body');
  const back=document.querySelector('[data-return-works]');
  const brandLink=document.querySelector('.pf-shell-toolbar > a:first-child');
  let shell=null;
  const buildPageURL=(id,lens,lang)=>localizedCaseURL(id,lens,base,{locale:lang,selectedUnits:returnUnits,from:id,enPath:lang==='en'&&enPath})+location.hash;
  function scrollToAnchor(){
    if(!location.hash||!shell?.current)return;
    let anchor;
    try{anchor=document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return;}
    if(!anchor||!host.contains(anchor))return;
    const panel=anchor.closest('[role="tabpanel"]');
    if(panel?.hidden)shell.switchLens(panel.id==='pf-panel-behind'?'behind':'showcase');
    requestAnimationFrame(()=>{
      const toolbar=document.querySelector('.pf-shell-toolbar');
      const lensBar=host.querySelector('.pf-lens-bar');
      const offset=(toolbar?.getBoundingClientRect().height||0)+(lensBar?.getBoundingClientRect().height||0)+12;
      window.scrollTo({top:Math.max(0,scrollY+anchor.getBoundingClientRect().top-offset),behavior:'instant'});
    });
  }

  function applySeqNav(cases,currentId,lang){
    if(!host||!currentId||!cases?.length)return;
    const html=renderCaseSeqNav({cases,currentId,selectedUnits:returnUnits,locale:lang,base,enPath:lang==='en'&&enPath});
    if(!html)return;
    const existing=host.querySelector('[data-case-seq-nav]');
    if(existing)existing.outerHTML=html;
    else{
      const footer=host.querySelector('[data-presentation-footer]');
      if(footer)footer.insertAdjacentHTML('beforebegin',html);
      else host.querySelector('.pf-case')?.insertAdjacentHTML('beforeend',html);
    }
  }

  async function syncSeqNav(activeCase){
    const currentId=activeCase?.id||shell?.current?.id||route.id;
    if(!host||!currentId)return;
    const lang=(activeCase?.locale||shell?.current?.locale||preferredLanguage())==='en'?'en':'zh';
    if(indexCache[lang]){
      applySeqNav(indexCache[lang],currentId,lang);
      return;
    }
    try{
      const cases=await ensureIndex(lang);
      if((shell?.current?.id||route.id)!==currentId)return;
      const latestLang=(shell?.current?.locale||preferredLanguage())==='en'?'en':'zh';
      if(latestLang!==lang)return;
      applySeqNav(cases,currentId,lang);
    }catch(err){console.warn('[seq-nav]',err);}
  }

  const syncReturn=language=>{
    const lang=language==='en'?'en':'zh';
    const activeId=shell?.current?.id||route.id||fromCase;
    const href=worksReturnURL(base,{locale:lang,selectedUnits:returnUnits,enPath:lang==='en'&&enPath});
    if(back){
      back.textContent=lang==='en'?'Back to Works':'返回作品';
      back.href=href;
    }
    if(brandLink&&brandLink!==back)brandLink.href=href;
    const bottomBack=host?.querySelector('[data-seq-return-works]');
    if(bottomBack){
      bottomBack.textContent=lang==='en'?'Back to Works':'返回作品列表';
      bottomBack.href=href;
    }
    const currentSaved=readWorksReturn();
    if(currentSaved){
      const movedCase=Boolean(activeId&&currentSaved.focusCase&&currentSaved.focusCase!==activeId);
      const nextSaved={...currentSaved,locale:lang,selectedUnits:returnUnits,focusCase:activeId||fromCase,enPath:enPath||lang==='en'};
      if(movedCase){delete nextSaved.y;delete nextSaved.listScrollTop;if(nextSaved.activeCaseId)nextSaved.activeCaseId=activeId;}
      writeWorksReturn(nextSaved);
    }
  };

  syncReturn(preferredLanguage());
  const markPendingReturn=()=>{
    const lang=preferredLanguage()==='en'?'en':'zh';
    const activeId=shell?.current?.id||route.id||fromCase;
    const currentSaved=readWorksReturn();
    const movedCase=Boolean(activeId&&currentSaved?.focusCase&&currentSaved.focusCase!==activeId);
    const nextSaved={
      ...(currentSaved||{}),
      locale:lang,
      enPath:enPath||lang==='en',
      selectedUnits:returnUnits,
      focusCase:activeId,
      pendingReturn:true
    };
    if(movedCase){delete nextSaved.y;delete nextSaved.listScrollTop;if(nextSaved.activeCaseId)nextSaved.activeCaseId=activeId;}
    writeWorksReturn(nextSaved);
  };

  back?.addEventListener('click',markPendingReturn);
  brandLink?.addEventListener('click',markPendingReturn);
  host?.addEventListener('click',event=>{
    if(event.target.closest('[data-seq-return-works]')){markPendingReturn();return;}
    const seqLink=event.target.closest('[data-seq-case]');
    if(seqLink){
      const nextId=seqLink.dataset.seqCase;
      const linkUnits=parseRoute(seqLink.href,base).units;
      const lang=preferredLanguage()==='en'?'en':'zh';
      const currentSaved=readWorksReturn();
      const nextSaved={
        ...(currentSaved||{}),
        locale:lang,
        enPath:enPath||lang==='en',
        selectedUnits:linkUnits,
        focusCase:nextId,
        pendingReturn:false
      };
      delete nextSaved.y;delete nextSaved.listScrollTop;
      if(nextSaved.activeCaseId)nextSaved.activeCaseId=nextId;
      writeWorksReturn(nextSaved);
    }
  });

  shell=new CasePageShell(host,{
    base,
    onLens:lens=>history.replaceState({kind:'page'},'',buildPageURL(shell.current.id,lens,shell.current.locale||preferredLanguage())),
    onRender:c=>{fromCase=c?.id||fromCase;syncReturn(c?.locale||preferredLanguage());syncSeqNav(c);}
  });

  onSiteLanguage(nextLang=>{
    syncReturn(nextLang);
    const activeId=shell?.current?.id||route.id;
    if(activeId){
      ensureIndex(nextLang).catch(()=>{});
      history.replaceState({kind:'page'},'',buildPageURL(activeId,shell?.lens||route.lens,nextLang));
    }
  });

  if(route.id)history.replaceState({kind:'page'},'',buildPageURL(route.id,route.lens,preferredLanguage()));
  await ensureIndex(preferredLanguage()).catch(()=>{});
  await shell.open(route.id,route.lens,{hydrate:true});
  syncReturn(shell.current?.locale||preferredLanguage());
  await syncSeqNav(shell.current);
  scrollToAnchor();
  addEventListener('hashchange',scrollToAnchor);

  addEventListener('popstate',async()=>{
    const current=parseRoute(location.href,base);
    if(!current.id){markPendingReturn();location.replace(location.href);return;}
    route=current;
    if(current.units.length)returnUnits=current.units;
    fromCase=current.id;
    await shell.open(current.id,current.lens);
    scrollToAnchor();
  });
  addEventListener('pagehide',()=>shell.dispose());
  addEventListener('pageshow',event=>{if(event.persisted){const current=parseRoute(location.href,base);if(!current.id){markPendingReturn();location.replace(location.href);return;}route=current;if(current.units.length)returnUnits=current.units;fromCase=current.id;shell.open(current.id,current.lens,{hydrate:true});}});
}
if(document.getElementById('pf-page-body'))initPage();
