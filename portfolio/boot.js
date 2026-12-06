import {mountLanguageControls} from './site-language.js';
import {parseRoute,baseURL} from './model.js';
const base=baseURL(document.querySelector('meta[name="mercury-base"]')?.content||'/');
const route=parseRoute(location.href,base);
if(route.id){
  // Legacy direct entry must not initialize/download the Hero and theatre scripts.
  document.body.className='pf-case-page';
  document.body.innerHTML=`<div class="pf-shell-toolbar"><a href="${base}#works">Mercury Works</a><a data-return-works href="${base}#works">返回作品</a></div><main class="pf-case-body" id="pf-page-body"><p>正在載入案例…</p></main>`;
  const {initPage}=await import('./page.js');await initPage();
}else{
  await import('../app.js');
  mountLanguageControls(document.querySelector('.masthead nav'));
  let started=false;
  const start=async()=>{if(started)return;started=true;observer?.disconnect();const {initHome}=await import('./home.js');await initHome();};
  const mount=document.getElementById('works');
  const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();},{rootMargin:'180px'}):null;
  observer?.observe(mount);document.getElementById('pf-load')?.addEventListener('click',start);
  for(const link of document.querySelectorAll('a[href="#works"]'))link.addEventListener('click',start);
  if(location.hash==='#works'||route.unit||!observer)start();
}
