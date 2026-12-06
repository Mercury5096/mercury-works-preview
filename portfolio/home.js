import {units,capabilityState,unitCounts,orderCases,escapeHTML as e,caseURL,parseRoute,baseURL} from './model.js';
import {DrawerShell} from './shells.js';
let started=false;
export async function initHome(){
  if(started)return;started=true;
  const base=baseURL(document.querySelector('meta[name="mercury-base"]')?.content||'/'),mount=document.getElementById('works');
  const mode=document.querySelector('meta[name="mercury-mode"]')?.content||'public';
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let headingVisible=false;
  function syncHeadingMotion(){mount.classList.toggle('pf-type-motion-running',headingVisible&&!document.hidden&&!motionPreference.matches&&!document.documentElement.classList.contains('reduce-motion'));}
  const headingObserver=new IntersectionObserver(entries=>{headingVisible=entries.some(entry=>entry.isIntersecting);syncHeadingMotion();});
  motionPreference.addEventListener('change',syncHeadingMotion);document.addEventListener('visibilitychange',syncHeadingMotion);
  new MutationObserver(syncHeadingMotion).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  const session=crypto.randomUUID();let cases=[],unit=parseRoute(location.href,base).unit,background=null;
  const drawer=new DrawerShell({base,onClose:()=>{if(history.state?.session===session&&history.state?.kind==='drawer')history.back();else{drawer.hide();history.replaceState({kind:'home',unit},'',homeURL());}},onLens:lens=>{if(drawer.current)history.replaceState({...history.state,lens},'',caseURL(drawer.current.id,lens,base)+(drawer.current.locale==='en'?(lens==='behind'?'&':'?')+'lang=en':''));},onRelated:id=>openCase(id,true)});
  function homeURL(){return `${base}${unit?'?unit='+unit.slice(1).padStart(2,'0'):''}#works`;}
  function capture(trigger){const card=[...mount.querySelectorAll('.pf-card')].find(n=>n.getBoundingClientRect().bottom>0);return {unit,url:location.href,y:scrollY,anchor:card?.id,offset:card?.getBoundingClientRect().top,focus:trigger?.id||document.activeElement?.id||'pf-works-heading',title:document.title};}
  function restore(snapshot){
    if(!snapshot)return;unit=snapshot.unit;render();document.title=snapshot.title||'Mercury Works — The Art of Orchestration';
    requestAnimationFrame(()=>{const anchor=document.getElementById(snapshot.anchor);window.scrollTo({top:anchor?scrollY+anchor.getBoundingClientRect().top-snapshot.offset:snapshot.y,behavior:'instant'});const target=document.getElementById(snapshot.focus)||mount.querySelector(unit?`[data-unit="${unit}"]`:'#pf-works-heading');target?.focus({preventScroll:true});});
  }
  async function openCase(id,replace=false,trigger=null){
    if(!replace){background=capture(trigger);try{sessionStorage.setItem(`mercury:background:${session}`,JSON.stringify(background));}catch{}history.replaceState({kind:'home',unit,snapshot:background},'',location.href);history.pushState({kind:'drawer',session,id,lens:'showcase'},'',caseURL(id,'showcase',base));}
    else history.replaceState({kind:'drawer',session,id,lens:'showcase'},'',caseURL(id,'showcase',base));
    await drawer.open(id,'showcase');
  }
  function selectUnit(next){if(next===unit)next=null;unit=next;history.pushState({kind:'home',unit},'',homeURL());render();mount.querySelector(next?`[data-unit="${next}"]`:'[data-reset]')?.focus({preventScroll:true});}
  function highlight(id){const c=cases.find(c=>c.id===id);for(const b of mount.querySelectorAll('[data-unit]'))b.dataset.highlight=c?(capabilityState(c,b.dataset.unit)==='inactive'?'':capabilityState(c,b.dataset.unit)):'';}
  function render(){
    const counts=unitCounts(cases),active=units.find(u=>u.id===unit),visibleCases=orderCases(cases,unit);
    mount.innerHTML=`<div class="pf-heading"><div><p class="pf-kicker">CONNECTED WORKS</p><h2 id="pf-works-heading" tabindex="-1">Many ways.<br><em>Connected works.</em></h2></div><p>從六種能力出發，看看它們如何在作品中相遇。<br>選一個方向，也可以自由探索。</p></div><div class="pf-wall" aria-label="六大能力單元">${counts.map((u,i)=>`<button class="pf-unit" type="button" data-unit="${u.id}" aria-pressed="${unit===u.id}" aria-label="${e(u.zh)}，${u.count} 案，主歸屬 ${u.primary}、關聯 ${u.secondary}"><small>U${i+1}</small><span class="pf-unit-count">${u.count}<small> / ${cases.length}</small></span><strong>${e(u.zh)}</strong><span class="pf-unit-en">${e(u.en)}</span><span class="pf-unit-note">${e(u.note)}</span></button>`).join('')}</div><div class="pf-list-tools"><span class="pf-filter-label" role="status">${active?e(active.zh)+' · 主歸屬優先，次要關聯接續':'全部作品'} · ${visibleCases.length} 案</span><button class="pf-reset" type="button" data-reset>查看全部</button></div><div class="pf-list">${visibleCases.map(c=>`<a class="pf-card" id="pf-case-${c.id}" data-case-link="${c.id}" href="${caseURL(c.id,'showcase',base)}"><div class="pf-card-id">${c.id}<span class="pf-card-tier">${c.tier}</span></div><div class="pf-card-image">${c.cover?`<img src="${e(c.cover)}" width="420" height="300" loading="lazy" decoding="async" alt="${e(c.title)}，作品素材預覽">`:'<span>素材待補</span>'}</div><div class="pf-card-info"><h3>${e(c.title)}</h3><p>${e(c.status)}</p><div class="pf-chips">${c.units.map((id,i)=>`<span class="pf-chip ${capabilityState(c,id)==='primary'?'pf-chip-primary':''}">${e(units.find(u=>u.id===id).zh)}</span>`).join('')}</div></div><span class="pf-open-label">閱讀案例</span></a>`).join('')||'<p class="pf-empty">作品內容正在逐案策展，核准後將在這裡開放。</p>'}</div>`;
    headingObserver.disconnect();headingVisible=false;syncHeadingMotion();headingObserver.observe(mount.querySelector('.pf-heading'));
  }
  mount.addEventListener('click',event=>{
    const b=event.target.closest('[data-unit]');if(b){selectUnit(b.dataset.unit);return;}
    if(event.target.closest('[data-reset]')){if(unit)selectUnit(null);return;}
    const a=event.target.closest('[data-case-link]');if(a&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();openCase(a.dataset.caseLink,false,a);}
  });
  mount.addEventListener('pointerover',event=>{const a=document.activeElement?.closest('[data-case-link]')||event.target.closest('[data-case-link]');if(a)highlight(a.dataset.caseLink);});mount.addEventListener('pointerleave',()=>highlight(document.activeElement?.closest('[data-case-link]')?.dataset.caseLink));
  mount.addEventListener('focusin',event=>{const a=event.target.closest('[data-case-link]');highlight(a?.dataset.caseLink);});mount.addEventListener('focusout',event=>{if(!event.relatedTarget?.closest('[data-case-link]'))highlight(null);});
  addEventListener('popstate',async event=>{
    const route=parseRoute(location.href,base);
    if(route.id&&event.state?.kind==='drawer'&&event.state?.session===session){await drawer.open(route.id,route.lens);return;}
    if(route.id){location.reload();return;}
    const wasOpen=drawer.dialog.open;drawer.hide();unit=route.unit;render();if(wasOpen)restore(event.state?.snapshot||background);
  });
  try{const response=await fetch(`${base}data/case-index.zh.json`);if(!response.ok)throw Error('index');cases=(await response.json()).cases;render();history.replaceState({kind:'home',unit},'',location.href);}
  catch{started=false;mount.innerHTML='<p role="alert">作品索引暫時無法載入。</p><button type="button" data-index-retry>重新載入</button>';mount.querySelector('button').addEventListener('click',()=>location.reload());return;}
  const sceneLink=document.getElementById('pf-scene-works'),hero=document.getElementById('hero');
  const targets={idea:'U4',producer:'U4',game:'U6',world:'U2',builder:'U6'};
  function syncScene(){sceneLink.hidden=hero.dataset.mode!=='stage';sceneLink.href=`${base}?unit=${targets[hero.dataset.scene]?.slice(1).padStart(2,'0')||'04'}#works`;}
  sceneLink.addEventListener('click',event=>{event.preventDefault();const target=targets[hero.dataset.scene];if(unit!==target)selectUnit(target);mount.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
  new MutationObserver(syncScene).observe(hero,{attributes:true,attributeFilter:['data-scene','data-mode']});syncScene();
  addEventListener('pagehide',()=>drawer.hide());
}
