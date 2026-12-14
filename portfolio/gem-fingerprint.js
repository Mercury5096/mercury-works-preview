import {units,escapeHTML as e,renderInlineMarkdown as md,capabilityState} from './model.js';

// Same six triangles and U1–U6 mapping as the approved signature.
const triangles=[[[90,10],[90,80],[29,45]],[[90,10],[151,45],[90,80]],[[151,45],[151,115],[90,80]],[[151,115],[90,150],[90,80]],[[90,150],[29,115],[90,80]],[[29,115],[29,45],[90,80]]];
const state=capabilityState;
const copy={
  zh:{
    kicker:'CAPABILITY SIGNATURE',
    intro:'每個作品，都是能力的組合。',
    keyPrimary:'主導核心',
    keySecondary:'關聯支援',
    keyInactive:'未涉及',
    gemAria:'六片寶石能力指紋',
    gemNote:'點選切面或右側能力，同步檢視實證',
    listAria:'六大專業能力清單',
    evidenceKicker:'EVIDENCE & IMPACT',
    jumpShowcase:'查看作品展示 ↓',
    contribLabel:'具體工作貢獻',
    roleLabel:'本案職責',
    delivLabel:'核心交付規模',
    outcomeLabel:'完成狀態與成果',
    inactiveNote:'本案未涉及此能力維度，聚焦呈現實際參與的主導核心與關聯支援範疇。',
    scopeLabel:'範疇說明',
    primary:'主導核心',
    secondary:'關聯支援',
    inactive:'未涉及',
    expandMobile:'展開能力詳解',
    collapseMobile:'收起能力詳解'
  },
  en:{
    kicker:'CAPABILITY SIGNATURE',
    intro:'Every work is a combination of capabilities.',
    keyPrimary:'Primary',
    keySecondary:'Supporting',
    keyInactive:'Not Involved',
    gemAria:'Six-facet capability gem',
    gemNote:'Select a facet or capability to inspect evidence',
    listAria:'Six capability dimensions',
    evidenceKicker:'EVIDENCE & IMPACT',
    jumpShowcase:'View Showcase ↓',
    contribLabel:'Key Contributions',
    roleLabel:'Role in Case',
    delivLabel:'Deliverable Scope',
    outcomeLabel:'Verified Outcome',
    inactiveNote:'This capability dimension was not involved in this case; scope focuses on verified primary and supporting work.',
    scopeLabel:'Scope Note',
    primary:'Primary',
    secondary:'Supporting',
    inactive:'Not Involved',
    expandMobile:'Show capability details',
    collapseMobile:'Hide capability details'
  }
};
const points=vertices=>vertices.map(p=>p.join(',')).join(' ');

function buildEvidenceHTML(c,id,lang='zh'){
  const t=copy[lang]||copy.zh;
  const u=units.find(x=>x.id===id)||units[0];
  const kind=state(c,u.id);
  const unitTitle=lang==='en'?u.en:u.zh;
  const words=kind==='inactive'?[]:(c.capabilityKeywords?.[u.id]||[]).filter(w=>typeof w==='string'&&w.trim());
  if(kind==='inactive'){
    return `<div class="gf-ev-top"><div><span class="gf-ev-kicker" data-kind="inactive">${e(t.evidenceKicker)} · ${e(t.inactive)}</span><h4 class="gf-ev-heading">${e(u.id)}｜${e(unitTitle)}</h4></div></div><p class="gf-ev-inactive">${e(t.inactiveNote)}</p>${c.boundaries?`<p class="gf-ev-scope"><strong>${e(t.scopeLabel)}：</strong>${md(c.boundaries)}</p>`:''}`;
  }
  const unitNote=lang==='en'?u.noteEn:u.note;
  return `<div class="gf-ev-top"><div><span class="gf-ev-kicker" data-kind="${kind}">${e(t.evidenceKicker)} · ${e(t[kind])}</span><h4 class="gf-ev-heading">${e(u.id)}｜${e(unitTitle)}</h4></div><button type="button" class="gf-ev-jump" data-gem-jump="showcase">${e(t.jumpShowcase)}</button></div>${words.length?`<div class="gf-ev-keywords" aria-label="${e(t.contribLabel)}">${words.map(w=>`<span class="gf-keyword">${e(w)}</span>`).join('')}</div>`:''}${unitNote?`<p class="gf-ev-unit-note">${e(unitNote)}</p>`:''}`;
}

export function renderGemFingerprint(c){
  const lang=c.locale==='en'?'en':'zh',t=copy[lang];
  const initialId=c.primaryUnits?.[0]||c.units?.[0]||'U1';
  const prefix=`gf-${c.id.toLowerCase()}`;
  const activeSummary=(c.units||[]).map(uid=>{
    const u=units.find(x=>x.id===uid);
    const kind=state(c,uid);
    const label=u?(lang==='en'?u.en:u.zh):uid;
    return `<span class="gf-summary-chip" data-kind="${kind}">${e(uid)} · ${e(label)}</span>`;
  }).join('');
  return `<section class="pf-signature pf-signature--golden" data-gem-signature="${e(c.id)}" data-gem-phase="static" data-mobile-collapsed="true" aria-labelledby="${prefix}-title">
    <header class="gf-header"><div><p class="pf-kicker" id="${prefix}-title">${e(t.kicker)}</p><p class="gf-intro">${e(t.intro)}</p></div><span class="gf-key"><i class="gf-dot-primary"></i><em data-gf-key="primary">${e(t.keyPrimary)}</em><span>／</span><i class="gf-dot-secondary"></i><em data-gf-key="secondary">${e(t.keySecondary)}</em><span>／</span><i class="gf-dot-inactive"></i><em data-gf-key="inactive">${e(t.keyInactive)}</em></span><div class="gf-mobile-summary"><div class="gf-summary-chips">${activeSummary}</div><button type="button" class="gf-mobile-toggle" data-gem-toggle aria-expanded="false" aria-controls="${prefix}-detail">${e(t.expandMobile)}</button></div></header>
    <div class="gf-detail-body" id="${prefix}-detail"><div class="gf-layout"><div class="gf-gem-wrap"><svg class="gf-gem" viewBox="0 0 180 160" role="group" aria-label="${e(t.gemAria)}">
      <defs>
        <linearGradient id="${prefix}-matte" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#edeae2"/><stop offset=".48" stop-color="#dedbd2"/><stop offset="1" stop-color="#d0cec4"/></linearGradient>
        <linearGradient id="${prefix}-green" x1=".05" y1=".02" x2=".9" y2="1"><stop stop-color="#d5ffe1"/><stop offset=".36" stop-color="#8aeeac"/><stop offset=".7" stop-color="#4bc477"/><stop offset="1" stop-color="#278651"/></linearGradient>
        <linearGradient id="${prefix}-glint" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".58" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
      </defs>
      ${units.map((u,i)=>{
        const vertices=triangles[i],center=[vertices.reduce((n,p)=>n+p[0],0)/3,vertices.reduce((n,p)=>n+p[1],0)/3],kind=state(c,u.id),isSel=u.id===initialId;
        const unitTitle=lang==='en'?u.en:u.zh;
        return `<g class="gf-piece" data-gem-piece="${u.id}" data-gem-unit="${u.id}" data-kind="${kind}" data-lit="${kind!=='inactive'}" data-selected="${isSel}" role="button" tabindex="${isSel?0:-1}" aria-label="${e(unitTitle)}，${e(t[kind])}" aria-pressed="${isSel}">
          <g transform="translate(${center.join(' ')}) scale(.95) translate(${-center[0]} ${-center[1]})">
            <polygon class="gf-matte" points="${points(vertices)}" fill="url(#${prefix}-matte)"/>
            <g class="gf-light"><polygon points="${points(vertices)}" fill="url(#${prefix}-green)"/></g>
            <polygon class="gf-cut gf-cut-bright" points="${points([vertices[0],vertices[1],center])}" fill="url(#${prefix}-glint)"/>
            <polygon class="gf-cut gf-cut-shade" points="${points([vertices[1],vertices[2],center])}"/>
            <path class="gf-cut-line" d="M${vertices[0].join(' ')} L${center.join(' ')} L${vertices[1].join(' ')} M${center.join(' ')} L${vertices[2].join(' ')}"/>
            <polygon class="gf-edge" points="${points(vertices)}"/>
          </g>
        </g>`;
      }).join('')}
    </svg><span class="gf-gem-note">${e(t.gemNote)}</span></div>
    <div class="gf-labels" role="group" aria-label="${e(t.listAria)}">${units.map(u=>{
      const kind=state(c,u.id),isSel=u.id===initialId,unitTitle=lang==='en'?u.en:u.zh;
      return `<button type="button" class="gf-label-button" data-gem-label="${u.id}" data-gem-unit="${u.id}" data-kind="${kind}" data-lit="${kind!=='inactive'}" data-selected="${isSel}" aria-label="${e(unitTitle)}，${e(t[kind])}" aria-pressed="${isSel}"><i class="gf-led" aria-hidden="true"></i><span class="gf-label-main"><span class="gf-label-code">${u.id}</span><span class="gf-label-name">${e(unitTitle)}</span></span><small class="gf-label-kind" data-kind="${kind}">${e(t[kind])}</small></button>`;
    }).join('')}</div></div>
    <div class="gf-contribution" aria-live="polite" aria-atomic="true">${buildEvidenceHTML(c,initialId,lang)}</div></div>
  </section>`;
}

export function bindGemFingerprint(root,c){
  const section=root.querySelector('[data-gem-signature]');if(!section)return ()=>{};
  const controls=[...section.querySelectorAll('[data-gem-unit]')],pieces=[...section.querySelectorAll('[data-gem-piece]')],timers=new Set(),animations=new Set();
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let disposed=false,selected=c.primaryUnits?.[0]||c.units?.[0]||'U1',hovered=null,focused=null,lastRendered=null;
  const reduced=()=>media.matches||document.documentElement.classList.contains('reduce-motion');let reducedState=reduced();
  const delay=(callback,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!disposed)callback();},ms);timers.add(id);};
  function clearMotion(){timers.forEach(clearTimeout);timers.clear();animations.forEach(a=>a.cancel());animations.clear();}
  function light(id,on){for(const n of controls.filter(n=>n.dataset.gemUnit===id))n.dataset.lit=String(on);}
  function settle(){clearMotion();units.forEach(u=>light(u.id,c.units.includes(u.id)));section.dataset.gemPhase='ready';}
  function start(){
    section.dataset.reducedMotion=String(reducedState);
    if(reducedState){settle();return;}
    section.dataset.gemPhase='assembling';units.forEach(u=>light(u.id,false));
    pieces.forEach((piece,i)=>{
      const vertices=triangles[i],cx=vertices.reduce((n,p)=>n+p[0],0)/3-90,cy=vertices.reduce((n,p)=>n+p[1],0)/3-80,length=Math.hypot(cx,cy);
      const a=piece.animate([{transform:`translate(${cx/length*18}px,${cy/length*18}px)`,opacity:.25},{transform:'translate(0,0)',opacity:1}],{duration:360,delay:i*24,easing:'cubic-bezier(.22,.61,.36,1)',fill:'both'});
      animations.add(a);a.finished.then(()=>{if(disposed)return;a.cancel();animations.delete(a);}).catch(()=>{});
    });
    const active=units.filter(u=>c.units.includes(u.id)),step=active.length>1?Math.min(120,240/(active.length-1)):0;
    delay(()=>{section.dataset.gemPhase='lighting';},500);
    active.forEach((u,i)=>delay(()=>light(u.id,true),500+i*step));
    delay(()=>{section.dataset.gemPhase='ready';},1000);
  }
  function update(force=false){
    const emphasisId=hovered||focused||selected;
    for(const n of controls){
      const isSel=n.dataset.gemUnit===selected;
      n.dataset.emphasis=String(n.dataset.gemUnit===emphasisId);
      n.dataset.selected=String(isSel);
      n.setAttribute('aria-pressed',String(isSel));
    }
    pieces.forEach(p=>p.setAttribute('tabindex',p.dataset.gemUnit===selected?'0':'-1'));
    const lang=c.locale==='en'?'en':'zh';
    const renderKey=`${selected}:${lang}`;
    if(!force&&renderKey===lastRendered)return;
    lastRendered=renderKey;
    const host=section.querySelector('.gf-contribution');
    if(host)host.innerHTML=buildEvidenceHTML(c,selected,lang);
  }
  const target=event=>{const n=event.target.closest?.('[data-gem-unit]');return n&&section.contains(n)?n:null;};
  function over(event){const n=target(event);if(n){hovered=n.dataset.gemUnit;update();}}
  function out(event){const n=event.relatedTarget?.closest?.('[data-gem-unit]');hovered=n&&section.contains(n)?n.dataset.gemUnit:null;update();}
  function focus(event){const n=target(event);if(n){hovered=null;focused=n.dataset.gemUnit;update();}}
  function blur(event){const n=event.relatedTarget?.closest?.('[data-gem-unit]');focused=n&&section.contains(n)?n.dataset.gemUnit:null;update();}
  function click(event){
    const toggleBtn=event.target.closest?.('[data-gem-toggle]');
    if(toggleBtn&&section.contains(toggleBtn)){
      const collapsed=section.dataset.mobileCollapsed!=='false';
      const nextCollapsed=!collapsed;
      const lang=c.locale==='en'?'en':'zh',t=copy[lang];
      section.dataset.mobileCollapsed=String(nextCollapsed);
      toggleBtn.setAttribute('aria-expanded',String(!nextCollapsed));
      toggleBtn.textContent=nextCollapsed?t.expandMobile:t.collapseMobile;
      return;
    }
    const jump=event.target.closest?.('[data-gem-jump="showcase"]');
    if(jump&&section.contains(jump)){
      const showcaseTab=root.querySelector('[data-lens="showcase"]');
      if(showcaseTab&&showcaseTab.getAttribute('aria-selected')!=='true')showcaseTab.click();
      const panel=root.querySelector('#pf-panel-showcase');
      panel?.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
      return;
    }
    const n=target(event);if(n){selected=n.dataset.gemUnit;update();}
  }
  function key(event){
    const n=target(event);if(!n)return;
    if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();selected=n.dataset.gemUnit;update();return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    event.preventDefault();event.stopPropagation();const family=n.hasAttribute('data-gem-piece')?'[data-gem-piece]':'[data-gem-label]',group=[...section.querySelectorAll(family)],index=group.indexOf(n),next=event.key==='Home'?0:event.key==='End'?5:(index+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)+6)%6;
    selected=group[next].dataset.gemUnit;update();
    group[next].focus({preventScroll:true});
  }
  function preference(){const value=reduced();if(value===reducedState)return;reducedState=value;section.dataset.reducedMotion=String(value);if(value)settle();}
  const listeners={pointerover:over,pointerout:out,focusin:focus,focusout:blur,click,keydown:key};
  for(const [name,handler] of Object.entries(listeners))section.addEventListener(name,handler);
  media.addEventListener('change',preference);const observer=new MutationObserver(preference);observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  start();update(true);
  const dispose=()=>{disposed=true;clearMotion();observer.disconnect();media.removeEventListener('change',preference);for(const [name,handler] of Object.entries(listeners))section.removeEventListener(name,handler);};
  dispose.refresh=()=>{
    const lang=c.locale==='en'?'en':'zh',t=copy[lang];
    const intro=section.querySelector('.gf-intro');if(intro)intro.textContent=t.intro;
    const note=section.querySelector('.gf-gem-note');if(note)note.textContent=t.gemNote;
    const toggleBtn=section.querySelector('[data-gem-toggle]');
    if(toggleBtn){
      const isCollapsed=section.dataset.mobileCollapsed!=='false';
      toggleBtn.textContent=isCollapsed?t.expandMobile:t.collapseMobile;
    }
    for(const k of ['primary','secondary','inactive']){const el=section.querySelector(`[data-gf-key="${k}"]`);if(el)el.textContent=t[`key${k[0].toUpperCase()}${k.slice(1)}`];}
    for(const u of units){
      const kind=state(c,u.id),unitTitle=lang==='en'?u.en:u.zh;
      const btn=section.querySelector(`[data-gem-label="${u.id}"]`);
      if(btn){
        btn.setAttribute('aria-label',`${unitTitle}，${t[kind]}`);
        const nameEl=btn.querySelector('.gf-label-name');if(nameEl)nameEl.textContent=unitTitle;
        const kindEl=btn.querySelector('.gf-label-kind');if(kindEl)kindEl.textContent=t[kind];
      }
      const piece=section.querySelector(`[data-gem-piece="${u.id}"]`);
      if(piece)piece.setAttribute('aria-label',`${unitTitle}，${t[kind]}`);
    }
    update(true);
  };
  return dispose;
}
