import {escapeHTML as e} from './model.js';
const ui={zh:{expand:'展開作品',collapse:'收起作品',pointer:'移到卡片上，展開作品；點選圖像可放大。',touch:'點「展開作品」，再點選圖像看大圖。',previous:'← 上一疊',next:'下一疊 →',pager:'圖像分頁',enlarge:'放大'},en:{expand:'Expand works',collapse:'Collapse works',pointer:'Hover over a card to explore; select an image to enlarge.',touch:'Select “Expand works”, then choose an image to enlarge.',previous:'← Previous stack',next:'Next stack →',pager:'Image pagination',enlarge:'Enlarge'}};
export function renderStackFanGroups(c,groups,locale='zh'){
  const en=locale==='en',t=ui[en?'en':'zh'];
  return groups.map(group=>{
    const assets=group.assetIds.map(id=>c.assets.find(a=>a.id===id)).filter(Boolean),prefix=`sf-${c.id.toLowerCase()}-${group.id}`,pages=[];
    for(let start=0;start<assets.length;start+=5)pages.push(assets.slice(start,start+5));
    return `<section class="sf-group" data-stack-fan="${e(group.id)}" aria-labelledby="${e(prefix)}-title">
      <header class="sf-heading"><div><p class="pf-kicker">${group.id==='independent'?'INDEPENDENT PUBLISHING':'COMMERCIAL PUBLISHING'}</p><h3 id="${e(prefix)}-title">${e(group.title)}</h3></div><button type="button" class="sf-toggle" data-fan-toggle aria-expanded="false" aria-controls="${e(prefix)}-deck">${t.expand} <span aria-hidden="true">↗</span></button></header>
      <p class="sf-hint"><span class="sf-hint-pointer">${t.pointer}</span><span class="sf-hint-touch">${t.touch}</span></p>
      <div class="sf-deck" id="${e(prefix)}-deck" data-fan-deck data-expanded="false">
        ${pages.map((page,p)=>`<ul class="sf-page" data-fan-page="${p}" ${p?'hidden':''} aria-label="${en?`Stack ${p+1} of ${pages.length}`:`${e(group.title)}第 ${p+1} 疊`}">${page.map((a,i)=>`<li class="sf-card pf-figure" id="${e(prefix)}-${e(a.id)}" style="--i:${i-(page.length-1)/2};--layer:${page.length-Math.round(Math.abs(i-(page.length-1)/2))}"><button type="button" class="sf-image-button" data-lightbox="${e(a.id)}" aria-label="${t.enlarge} ${e(a.alt)}"><span class="sf-cover"><img src="${e(a.thumb)}" width="${a.width}" height="${a.height}" alt="${e(a.alt)}" loading="lazy" decoding="async" draggable="false" style="max-width:min(100%,${a.width*1.25}px);max-height:min(100%,${a.height*1.25}px)"></span><span class="sf-card-title">${e(a.caption||a.alt)}</span></button></li>`).join('')}</ul>`).join('')}
      </div>
      <footer class="sf-footer"><span class="sf-range" data-fan-range role="status" aria-live="polite">01–${String(pages[0]?.length||0).padStart(2,'0')} / ${String(assets.length).padStart(2,'0')}</span>${pages.length>1?`<div class="sf-pager" aria-label="${en?t.pager:`${e(group.title)}圖像分頁`}"><button type="button" data-fan-prev aria-controls="${e(prefix)}-deck">${t.previous}</button><button type="button" data-fan-next aria-controls="${e(prefix)}-deck">${t.next}</button></div>`:''}</footer>
    </section>`;
  }).join('');
}
export function bindStackFans(root,c){
  if(c.id!=='MW-004'||!c.review||c.showcase?.type!=='stack-fan')return ()=>{};
  const fine=matchMedia('(hover:hover) and (pointer:fine)'),states=new Map(),cleanup=[];
  for(const group of root.querySelectorAll('[data-stack-fan]')){
    const state={group,deck:group.querySelector('[data-fan-deck]'),toggle:group.querySelector('[data-fan-toggle]'),pages:[...group.querySelectorAll('[data-fan-page]')],index:0,pinned:false,hovered:false,keyboard:false};
    state.index=Math.max(0,state.pages.findIndex(p=>!p.hidden));state.pinned=state.deck.dataset.pinned==='true';sync(state);states.set(group,state);
    const enter=event=>{if(fine.matches&&event.pointerType!=='touch'){state.hovered=true;sync(state);}},leave=()=>{state.hovered=false;sync(state);};
    state.deck.addEventListener('pointerenter',enter);state.deck.addEventListener('pointerleave',leave);cleanup.push(()=>{state.deck.removeEventListener('pointerenter',enter);state.deck.removeEventListener('pointerleave',leave);});
  }
  function sync(s){const en=document.documentElement.lang.startsWith('en'),t=ui[en?'en':'zh'],open=s.pinned||s.hovered||s.keyboard;s.deck.dataset.expanded=String(open);s.deck.dataset.pinned=String(s.pinned);s.toggle.setAttribute('aria-expanded',String(open));s.toggle.innerHTML=`${open?t.collapse:t.expand} <span aria-hidden="true">${open?'↙':'↗'}</span>`;}
  function page(s,index,focusIndex=null){s.index=(index+s.pages.length)%s.pages.length;s.pages.forEach((p,i)=>p.hidden=i!==s.index);const current=s.pages[s.index],start=s.index*5+1,total=s.pages.reduce((n,p)=>n+p.children.length,0),end=start+current.children.length-1;s.group.querySelector('[data-fan-range]').textContent=`${String(start).padStart(2,'0')}–${String(end).padStart(2,'0')} / ${String(total).padStart(2,'0')}`;if(focusIndex!==null){s.keyboard=true;sync(s);const buttons=current.querySelectorAll('[data-lightbox]');buttons[Math.min(focusIndex,buttons.length-1)].focus({preventScroll:true});}}
  const stateFor=event=>states.get(event.target.closest?.('[data-stack-fan]'));
  function click(event){const s=stateFor(event);if(!s)return;if(event.target.closest('[data-fan-toggle]')){s.pinned=s.deck.dataset.expanded!=='true';s.keyboard=false;s.hovered=false;sync(s);}else if(event.target.closest('[data-fan-prev]'))page(s,s.index-1);else if(event.target.closest('[data-fan-next]'))page(s,s.index+1);else if(event.target.closest('[data-lightbox]')&&!fine.matches&&s.deck.dataset.expanded!=='true'){event.preventDefault();event.stopImmediatePropagation();s.pinned=true;sync(s);}}
  function focus(event){const s=stateFor(event);if(s&&event.target.closest('[data-lightbox]')&&event.target.matches(':focus-visible')){s.keyboard=true;sync(s);}}
  function blur(event){const s=stateFor(event);if(s&&!s.deck.contains(event.relatedTarget)){s.keyboard=false;sync(s);}}
  function key(event){const s=stateFor(event),button=event.target.closest?.('[data-lightbox]');if(!s)return;if(event.key==='Escape'&&s.deck.dataset.expanded==='true'){event.preventDefault();event.stopPropagation();s.pinned=false;s.keyboard=false;s.hovered=false;sync(s);s.toggle.focus({preventScroll:true});return;}if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();event.stopPropagation();const buttons=[...s.pages[s.index].querySelectorAll('[data-lightbox]')],index=buttons.indexOf(button);if(event.key==='Home'){page(s,0,0);return;}if(event.key==='End'){page(s,s.pages.length-1,4);return;}const next=index+(event.key==='ArrowLeft'?-1:1);if(next<0)page(s,s.index-1,4);else if(next>=buttons.length)page(s,s.index+1,0);else{s.keyboard=true;sync(s);buttons[next].focus({preventScroll:true});}}
  function preference(){for(const s of states.values()){s.hovered=false;sync(s);}}
  root.addEventListener('click',click,true);root.addEventListener('focusin',focus);root.addEventListener('focusout',blur);root.addEventListener('keydown',key);fine.addEventListener('change',preference);
  return()=>{for(const s of states.values()){s.hovered=false;s.keyboard=false;sync(s);}cleanup.forEach(fn=>fn());root.removeEventListener('click',click,true);root.removeEventListener('focusin',focus);root.removeEventListener('focusout',blur);root.removeEventListener('keydown',key);fine.removeEventListener('change',preference);};
}
