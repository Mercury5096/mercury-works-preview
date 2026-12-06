import {units,escapeHTML as e,capabilityState} from './model.js';

// Same six triangles and U1–U6 mapping as the current signature.
const triangles=[[[90,10],[90,80],[29,45]],[[90,10],[151,45],[90,80]],[[151,45],[151,115],[90,80]],[[151,115],[90,150],[90,80]],[[90,150],[29,115],[90,80]],[[29,115],[29,45],[90,80]]];
const state=capabilityState;
const stateName={primary:'主能力',secondary:'關聯能力',inactive:'本案未啟用'};
const points=vertices=>vertices.map(p=>p.join(',')).join(' ');

export function renderGemFingerprint(c){
  const prefix=`gf-${c.id.toLowerCase()}`;
  return `<section class="pf-signature pf-signature--golden" data-gem-signature="${e(c.id)}" data-gem-phase="static" aria-labelledby="${prefix}-title">
    <header class="gf-header"><div><p class="pf-kicker" id="${prefix}-title">CAPABILITY SIGNATURE</p><p class="gf-intro">每個作品，都是能力的組合。</p></div><span class="gf-key"><i></i>主能力<span>／</span>關聯能力</span></header>
    <div class="gf-layout"><div class="gf-gem-wrap"><svg class="gf-gem" viewBox="0 0 180 160" role="group" aria-label="六片寶石能力指紋">
      <defs>
        <linearGradient id="${prefix}-matte" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#edeae2"/><stop offset=".48" stop-color="#dedbd2"/><stop offset="1" stop-color="#d0cec4"/></linearGradient>
        <linearGradient id="${prefix}-green" x1=".05" y1=".02" x2=".9" y2="1"><stop stop-color="#d5ffe1"/><stop offset=".36" stop-color="#8aeeac"/><stop offset=".7" stop-color="#4bc477"/><stop offset="1" stop-color="#278651"/></linearGradient>
        <linearGradient id="${prefix}-glint" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".58" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
      </defs>
      ${units.map((u,i)=>{
        const vertices=triangles[i],center=[vertices.reduce((n,p)=>n+p[0],0)/3,vertices.reduce((n,p)=>n+p[1],0)/3],kind=state(c,u.id);
        return `<g class="gf-piece" data-gem-piece="${u.id}" data-gem-unit="${u.id}" data-kind="${kind}" data-lit="${kind!=='inactive'}" role="button" tabindex="${i===0?0:-1}" aria-label="${e(u.zh)}，${stateName[kind]}" aria-pressed="false">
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
    </svg><span class="gf-gem-note">六種能力，一份作品。</span></div>
    <div class="gf-labels" role="group" aria-label="六項能力與對應燈號">${units.map(u=>{
      const kind=state(c,u.id);
      return `<button type="button" class="gf-label-button" data-gem-label="${u.id}" data-gem-unit="${u.id}" data-kind="${kind}" data-lit="${kind!=='inactive'}" aria-label="${e(u.zh)}，${stateName[kind]}" aria-pressed="false"><i class="gf-led" aria-hidden="true"></i><span class="gf-label-name">${e(u.zh)}</span>${kind!=='inactive'?`<small class="gf-label-kind">${stateName[kind]}</small>`:''}</button>`;
    }).join('')}</div></div>
    <div class="gf-contribution" aria-live="polite" aria-atomic="true"><p class="gf-contribution-title">作品中的能力連結</p><div class="gf-contribution-body">選取切面或能力名稱，查看對應貢獻。</div></div>
  </section>`;
}

export function bindGemFingerprint(root,c){
  const section=root.querySelector('[data-gem-signature]');if(!section)return ()=>{};
  const controls=[...section.querySelectorAll('[data-gem-unit]')],pieces=[...section.querySelectorAll('[data-gem-piece]')],timers=new Set(),animations=new Set();
  const media=matchMedia('(prefers-reduced-motion: reduce)');let disposed=false,selected=null,hovered=null,focused=null,last=null;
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
  function update(){
    const id=hovered||focused||selected;
    for(const n of controls){n.dataset.emphasis=String(n.dataset.gemUnit===id);n.setAttribute('aria-pressed',String(n.dataset.gemUnit===selected));}
    if(id===last)return;last=id;
    const title=section.querySelector('.gf-contribution-title'),body=section.querySelector('.gf-contribution-body');
    if(!id){title.textContent='作品中的能力連結';body.textContent='選取切面或能力名稱，查看對應貢獻。';return;}
    const u=units.find(u=>u.id===id),kind=state(c,id);title.textContent=`${u.zh} · ${stateName[kind]}`;
    const words=kind==='inactive'?[]:(c.capabilityKeywords?.[id]||[]).filter(w=>typeof w==='string').slice(0,3);
    body.replaceChildren();
    if(words.length)for(const word of words){const span=document.createElement('span');span.className='gf-keyword';span.textContent=word;body.append(span);}
    else body.textContent=kind==='inactive'?'本案未啟用此能力。':'本案尚未設定貢獻關鍵詞。';
  }
  const target=event=>{const n=event.target.closest?.('[data-gem-unit]');return n&&section.contains(n)?n:null;};
  function over(event){const n=target(event);if(n){hovered=n.dataset.gemUnit;update();}}
  function out(event){const n=event.relatedTarget?.closest?.('[data-gem-unit]');hovered=n&&section.contains(n)?n.dataset.gemUnit:null;update();}
  function focus(event){const n=target(event);if(n){hovered=null;focused=n.dataset.gemUnit;update();}}
  function blur(event){const n=event.relatedTarget?.closest?.('[data-gem-unit]');focused=n&&section.contains(n)?n.dataset.gemUnit:null;update();}
  function click(event){const n=target(event);if(n){selected=n.dataset.gemUnit;update();}}
  function key(event){
    const n=target(event);if(!n)return;
    if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();selected=n.dataset.gemUnit;update();return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    event.preventDefault();event.stopPropagation();const family=n.hasAttribute('data-gem-piece')?'[data-gem-piece]':'[data-gem-label]',group=[...section.querySelectorAll(family)],index=group.indexOf(n),next=event.key==='Home'?0:event.key==='End'?5:(index+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)+6)%6;
    if(family==='[data-gem-piece]')group.forEach((item,i)=>item.setAttribute('tabindex',i===next?'0':'-1'));group[next].focus({preventScroll:true});
  }
  function preference(){const value=reduced();if(value===reducedState)return;reducedState=value;section.dataset.reducedMotion=String(value);if(value)settle();}
  const listeners={pointerover:over,pointerout:out,focusin:focus,focusout:blur,click,keydown:key};
  for(const [name,handler] of Object.entries(listeners))section.addEventListener(name,handler);
  media.addEventListener('change',preference);const observer=new MutationObserver(preference);observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  start();
  const dispose=()=>{disposed=true;clearMotion();observer.disconnect();media.removeEventListener('change',preference);for(const [name,handler] of Object.entries(listeners))section.removeEventListener(name,handler);};
  dispose.refresh=()=>{last=null;for(const u of units){const label=section.querySelector('[data-gem-label="'+u.id+'"] .gf-label-name');if(label)label.textContent=c.locale==='en'?u.en:u.zh;}update();};
  if(c.locale==='en')dispose.refresh();
  return dispose;
}
