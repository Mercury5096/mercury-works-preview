const subscribers=new Set(),controls=new Set();
const storage={get(){try{return localStorage.getItem('mercury:language');}catch{return null;}},set(value){try{localStorage.setItem('mercury:language',value);}catch{}}};
let language=new URL(location.href).searchParams.get('lang')||storage.get()||'zh';
if(!['zh','en'].includes(language))language='zh';
export const preferredLanguage=()=>language;
export function onSiteLanguage(callback){subscribers.add(callback);return()=>subscribers.delete(callback);}
export function showLanguageAvailability(available=true,partial=false){
  for(const control of controls){const status=control.querySelector('[data-language-status]');status.textContent=language==='en'&&partial?'英文摘要已切換；詳細內容待接通（保留中文）':language==='en'&&!available?'此內容英文整理中 · Showing Chinese':'';status.hidden=!status.textContent;}
}
function sync(){
  for(const control of controls)for(const button of control.querySelectorAll('[data-case-language]'))button.setAttribute('aria-pressed',String(button.dataset.caseLanguage===language));
  const intro=document.getElementById('intro-nav'),stage=document.getElementById('stage-nav');
  if(intro)intro.textContent=language==='en'?'Meet Mercury':'人物登場';if(stage)stage.textContent=language==='en'?'Explore the stage':'探索舞台';
  if(!document.body.classList.contains('pf-case-page'))document.documentElement.lang=language==='en'?'en':'zh-Hant';
}
export function mountLanguageControls(host){
  if(!host||host.querySelector(':scope > .site-language'))return;
  const control=document.createElement('div');control.className='site-language';control.setAttribute('role','group');control.setAttribute('aria-label','Language / 語言');
  control.innerHTML='<button type="button" data-case-language="zh" lang="zh-Hant">繁中</button><button type="button" data-case-language="en" lang="en">EN</button><span data-language-status role="status" hidden></span>';
  control.addEventListener('click',event=>{const button=event.target.closest('[data-case-language]');if(!button)return;const next=button.dataset.caseLanguage;if(next===language)return;language=next;storage.set(next);const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(history.state,'',url);sync();showLanguageAvailability(false);for(const callback of subscribers)Promise.resolve(callback(next)).catch(()=>showLanguageAvailability(false));});
  const close=host.querySelector('[data-close]');if(close)host.insertBefore(control,close);else host.append(control);controls.add(control);sync();showLanguageAvailability(false);
  if(host.matches('.pf-shell-toolbar')){const scope=host.closest('dialog')||document.documentElement;const measure=()=>{const height=host.getBoundingClientRect().height;if(height>0)scope.style.setProperty('--case-toolbar-height',height+'px');};new ResizeObserver(measure).observe(host);measure();}
}
