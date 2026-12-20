import {mountLanguageControls,preferredLanguage} from './site-language.js';
import {parseRoute,baseURL,worksReturnURL} from './model.js';
const base=baseURL(document.querySelector('meta[name="mercury-base"]')?.content||'/');
const route=parseRoute(location.href,base);
document.documentElement.lang=preferredLanguage()==='en'?'en':'zh-Hant';
if(route.id){
  // Legacy direct entry must not initialize/download the Hero and theatre scripts.
  document.body.className='pf-case-page';
  const en=preferredLanguage()==='en';
  const retHref=worksReturnURL(base,{locale:en?'en':'zh',selectedUnits:route.units,enPath:route.enPath});
  document.body.innerHTML=`<div class="pf-shell-toolbar"><a href="${retHref}">Mercury Works</a><a data-return-works href="${retHref}">${en?'Back to Works':'返回作品'}</a></div><main class="pf-case-body" id="pf-page-body"><p>${en?'Loading case…':'正在載入案例…'}</p></main>`;
  const {initPage}=await import('./page.js');await initPage();
}else{
  await import('../app.js');
  mountLanguageControls(document.querySelector('.masthead nav'));
  const {initEmailCopy}=await import('./email-copy.js');initEmailCopy();
  const {initHome}=await import('./home.js');
  await initHome();
  if(location.hash&&location.hash!=='#works'){
    try{
      const anchor=document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if(anchor)requestAnimationFrame(()=>anchor.scrollIntoView({block:'start',behavior:'instant'}));
    }catch{}
  }
}
