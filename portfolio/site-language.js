import {syncHomeSEO} from './seo.js';
const subscribers=new Set(),controls=new Set();
const storage={get(){try{return localStorage.getItem('mercury:language');}catch{return null;}},set(value){try{localStorage.setItem('mercury:language',value);}catch{}}};
let language=new URL(location.href).searchParams.get('lang')||document.querySelector('meta[name="mercury-locale"]')?.content||storage.get()||'zh';
if(!['zh','en'].includes(language))language='zh';
export const preferredLanguage=()=>language;
export function onSiteLanguage(callback){subscribers.add(callback);return()=>subscribers.delete(callback);}
export function showLanguageAvailability(available=true,partial=false){
  for(const control of controls){const status=control.querySelector('[data-language-status]');status.textContent=language==='en'&&partial?'Some detailed case content is still being translated.':'';status.hidden=!status.textContent;}
}
function sync(){
  for(const control of controls){
    control.setAttribute('aria-label',language==='en'?'Language':'語言');
    for(const button of control.querySelectorAll('[data-case-language]')){
      const target=button.dataset.caseLanguage;
      button.textContent=target==='zh'?(language==='en'?'ZH':'繁中'):'EN';
      button.setAttribute('aria-pressed',String(target===language));
      button.setAttribute('aria-label',language==='en'?(target==='zh'?'Switch to Traditional Chinese':'Switch to English'):(target==='zh'?'切換至繁中':'切換至英文'));
    }
  }
  const locale=language==='en'?'en':'zh';

  document.querySelectorAll('[data-i18n-zh][data-i18n-en]').forEach(node=>{node.textContent=node.dataset['i18n'+(locale==='en'?'En':'Zh')];});
  document.querySelectorAll('[data-i18n-html-zh][data-i18n-html-en]').forEach(node=>{node.innerHTML=node.dataset['i18nHtml'+(locale==='en'?'En':'Zh')];});
  document.querySelectorAll('[data-i18n-aria-label-zh][data-i18n-aria-label-en]').forEach(node=>{node.setAttribute('aria-label',node.dataset['i18nAriaLabel'+(locale==='en'?'En':'Zh')]);});
  document.querySelectorAll('[data-i18n-content-zh][data-i18n-content-en]').forEach(node=>{node.setAttribute('content',node.dataset['i18nContent'+(locale==='en'?'En':'Zh')]);});
  document.querySelectorAll('[data-i18n-alt-zh][data-i18n-alt-en]').forEach(node=>{node.setAttribute('alt',node.dataset['i18nAlt'+(locale==='en'?'En':'Zh')]);});
  document.querySelectorAll('.sf-i18n-zh,.pf-presentation-zh').forEach(node=>{node.hidden=locale==='en';});
  document.querySelectorAll('.sf-i18n-en,.pf-presentation-en').forEach(node=>{node.hidden=locale!=='en';});
  document.documentElement.lang=language==='en'?'en':'zh-Hant';
  syncHomeSEO(locale);
}
export function mountLanguageControls(host){
  if(!host||host.querySelector(':scope > .site-language'))return;
  const control=document.createElement('div');control.className='site-language';control.setAttribute('role','group');control.setAttribute('aria-label',language==='en'?'Language':'語言');
  control.innerHTML='<button type="button" data-case-language="zh" lang="zh-Hant">'+(language==='en'?'ZH':'繁中')+'</button><button type="button" data-case-language="en" lang="en">EN</button><span data-language-status role="status" hidden></span>';
  control.addEventListener('click',event=>{const button=event.target.closest('[data-case-language]');if(!button)return;const next=button.dataset.caseLanguage;if(next===language)return;language=next;storage.set(next);const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(history.state,'',url);sync();showLanguageAvailability(true,false);for(const callback of subscribers)Promise.resolve(callback(next)).catch(()=>{});});
  const close=host.querySelector('[data-close]');if(close)host.insertBefore(control,close);else host.append(control);controls.add(control);sync();showLanguageAvailability(true,false);
  if(host.matches('.pf-shell-toolbar')){const scope=host.closest('dialog')||document.documentElement;const measure=()=>{const height=host.getBoundingClientRect().height;if(height>0)scope.style.setProperty('--case-toolbar-height',height+'px');};new ResizeObserver(measure).observe(host);measure();}
}
