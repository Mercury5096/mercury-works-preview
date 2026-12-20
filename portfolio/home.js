import {units,escapeHTML as e,caseURL,parseRoute,baseURL,worksReturnURL,localizedCaseURL} from './model.js';
import {DrawerShell} from './shells.js';
import {preferredLanguage,onSiteLanguage} from './site-language.js';
import {cwCopy,filterAndOrderCases,renderAstrolabeInterior,renderWorksCards} from './constellation.js';

const WORKS_RETURN_KEY='mercury:works-return';
function readWorksReturn(){try{const raw=sessionStorage.getItem(WORKS_RETURN_KEY);return raw?JSON.parse(raw):null;}catch{return null;}}
function writeWorksReturn(data){try{if(data===null)sessionStorage.removeItem(WORKS_RETURN_KEY);else sessionStorage.setItem(WORKS_RETURN_KEY,JSON.stringify(data));}catch{}}

let started=false;
export async function initHome(){
  if(started)return;started=true;
  const base=baseURL(document.querySelector('meta[name="mercury-base"]')?.content||'/'),mount=document.getElementById('works');
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let headingVisible=false;
  function syncHeadingMotion(){mount.classList.toggle('pf-type-motion-running',headingVisible&&!document.hidden&&!motionPreference.matches&&!document.documentElement.classList.contains('reduce-motion'));}
  const headingObserver=new IntersectionObserver(entries=>{headingVisible=entries.some(entry=>entry.isIntersecting);syncHeadingMotion();});
  motionPreference.addEventListener('change',syncHeadingMotion);document.addEventListener('visibilitychange',syncHeadingMotion);
  new MutationObserver(syncHeadingMotion).observe(document.documentElement,{attributes:true,attributeFilter:['class']});

  const session=crypto.randomUUID();
  const indexCache={zh:null,en:null};
  const initialRoute=parseRoute(location.href,base);
  const savedReturn=readWorksReturn();
  const sameUnits=(a=[],b=[])=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  const shouldRestoreSaved=Boolean(savedReturn&&(savedReturn.pendingReturn||(initialRoute.units.length>0&&sameUnits(savedReturn.selectedUnits||[],initialRoute.units))||(initialRoute.from&&savedReturn.focusCase===initialRoute.from)));
  const initialUnits=initialRoute.units.length?initialRoute.units:(shouldRestoreSaved?(savedReturn.selectedUnits||[]):[]);
  const enPath=initialRoute.enPath||Boolean(shouldRestoreSaved&&savedReturn?.enPath);
  const state={
    selectedUnits:new Set(initialUnits),
    activeCaseId:shouldRestoreSaved?(savedReturn.activeCaseId||null):null,
    hoveredCaseId:null,
    locale:preferredLanguage()==='en'?'en':'zh'
  };
  let background=shouldRestoreSaved?savedReturn:null;
  let pendingFullNav=null;

  function activeCases(){return indexCache[state.locale]||indexCache.zh||[];}
  function homeURL(){
    return worksReturnURL(base,{locale:state.locale,selectedUnits:[...state.selectedUnits],enPath:state.locale==='en'&&enPath});
  }

  const drawer=new DrawerShell({
    base,
    getSequenceContext:locale=>({cases:indexCache[locale]||[],selectedUnits:[...state.selectedUnits],enPath:locale==='en'&&enPath}),
    buildFullURL:(id,lens,loc)=>localizedCaseURL(id,lens,base,{locale:loc||state.locale,selectedUnits:[...state.selectedUnits],from:background?.focusCase||id,enPath:(loc||state.locale)==='en'&&enPath}),
    onOpenFull:(targetHref,id)=>{
      const snap={...(background||capture()),locale:drawer.current?.locale||state.locale,enPath,selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId,focusCase:background?.focusCase||id,pendingReturn:true};
      writeWorksReturn(snap);
      drawer.hide();
      if(history.state?.session===session&&history.state?.kind==='drawer'){
        pendingFullNav=targetHref;
        history.back();
      }else{
        location.assign(targetHref);
      }
      return true;
    },
    onClose:()=>{
      if(history.state?.session===session&&history.state?.kind==='drawer')history.back();
      else{drawer.hide();history.replaceState({kind:'home',selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId},'',homeURL());}
    },
    onLens:lens=>{
      if(drawer.current){
        const loc=drawer.current.locale||state.locale;
        history.replaceState({...history.state,lens},'',localizedCaseURL(drawer.current.id,lens,base,{locale:loc,selectedUnits:[...state.selectedUnits],from:background?.focusCase||drawer.current.id,enPath:loc==='en'&&enPath}));
      }
    },
    onRelated:id=>openCase(id,true)
  });

  function capture(trigger){
    const scroller=mount.querySelector('.cw-list');
    return {
      locale:state.locale,
      enPath,
      selectedUnits:[...state.selectedUnits],
      activeCaseId:state.activeCaseId,
      y:scrollY,
      listScrollTop:scroller?scroller.scrollTop:0,
      focusId:trigger?.id||document.activeElement?.id||null,
      focusCase:trigger?.dataset?.openCase||trigger?.closest?.('[data-cw-card]')?.dataset?.cwCard||null,
      title:document.title
    };
  }

  function restore(snapshot){
    if(!snapshot)return;
    // Preserve constellation selection state without re-initializing DOM
    state.selectedUnits=new Set(snapshot.selectedUnits||[]);
    state.activeCaseId=snapshot.activeCaseId||null;
    state.hoveredCaseId=null;
    syncUI();
    document.title=snapshot.title||'Mercury Works — The Art of Orchestration';
    requestAnimationFrame(()=>{
      const scroller=mount.querySelector('.cw-list');
      if(scroller&&typeof snapshot.listScrollTop==='number')scroller.scrollTop=snapshot.listScrollTop;
      window.scrollTo({top:snapshot.y||0,behavior:'instant'});
      const cardEl=snapshot.focusCase&&mount.querySelector(`[data-cw-card="${CSS.escape(snapshot.focusCase)}"]`);
      if(cardEl){
        if(scroller&&window.innerWidth>=1024){
          const sr=scroller.getBoundingClientRect(),cr=cardEl.getBoundingClientRect();
          if(typeof snapshot.listScrollTop!=='number'||cr.top<sr.top+8||cr.bottom>sr.bottom-8){
            const top=cardEl.offsetTop-scroller.offsetTop-8;
            scroller.scrollTo({top:Math.max(0,top),behavior:'instant'});
          }
        }
        const r=cardEl.getBoundingClientRect();
        if(r.bottom<80||r.top>window.innerHeight-60)cardEl.scrollIntoView({block:'center',behavior:'instant'});
      }
      const focusTarget=(snapshot.focusCase&&mount.querySelector(`[data-open-case="${CSS.escape(snapshot.focusCase)}"]`))||(snapshot.focusId&&document.getElementById(snapshot.focusId));
      focusTarget?.focus({preventScroll:true});
    });
  }

  async function openCase(id,replace=false,trigger=null){
    const targetUrl=localizedCaseURL(id,'showcase',base,{locale:state.locale,selectedUnits:[...state.selectedUnits],from:id,enPath:state.locale==='en'&&enPath});
    if(!replace){
      background=capture(trigger);
      if(!background.focusCase)background.focusCase=id;
      try{sessionStorage.setItem(`mercury:background:${session}`,JSON.stringify(background));}catch{}
      writeWorksReturn({...background,pendingReturn:false});
      history.replaceState({kind:'home',selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId,snapshot:background},'',homeURL());
      history.pushState({kind:'drawer',session,id,lens:'showcase'},'',targetUrl);
    }else{
      if(background){background.focusCase=id;writeWorksReturn({...background,pendingReturn:false});}
      history.replaceState({kind:'drawer',session,id,lens:'showcase'},'',targetUrl);
    }
    await drawer.open(id,'showcase');
  }

  function mountSkeleton(){
    const t=cwCopy[state.locale]||cwCopy.zh;
    mount.innerHTML=`
      <div class="pf-heading">
        <div><p class="pf-kicker" data-cw-kicker>${e(t.kicker)}</p><h2 id="pf-works-heading" tabindex="-1">${t.headingHtml}</h2></div>
        <p data-cw-lead>${e(t.lead)}</p>
      </div>
      <div class="cw-stage">
        <div class="cw-astrolabe-panel">
          <div class="cw-astro-head">
            <span class="cw-panel-kicker" data-cw-astro-kicker>${e(t.astroKicker)}</span>
            <div class="cw-astro-legend">
              <span class="cw-legend-item"><i class="cw-legend-dot cw-legend-dot--primary"></i><span data-cw-leg-primary>${e(t.legendPrimary)}</span></span>
              <span class="cw-legend-item"><i class="cw-legend-dot cw-legend-dot--secondary"></i><span data-cw-leg-secondary>${e(t.legendSecondary)}</span></span>
              <span class="cw-legend-item"><i class="cw-legend-dot cw-legend-dot--idle"></i><span data-cw-leg-idle>${e(t.legendIdle)}</span></span>
            </div>
          </div>
          <p class="cw-guide-banner" data-cw-guide><span class="cw-guide-mark" aria-hidden="true">✦</span><span class="cw-guide-copy"><strong class="cw-guide-primary" data-cw-guide-text>${e(t.astroGuide)}</strong><span class="cw-guide-sub" data-cw-guide-sub>${e(t.astroGuideSub)}</span></span></p>
          <div class="cw-svg-wrap">
            <svg class="cw-svg" viewBox="100 16 500 478" role="group" aria-label="Connected Works Constellation" data-cw-constellation>
              <defs>
                <filter id="cwNodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#C85A32" flood-opacity="0.34"/>
                </filter>
                <filter id="cwCenterShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="5" stdDeviation="9" flood-color="#1A1A1A" flood-opacity="0.07"/>
                </filter>
              </defs>
              <g aria-hidden="true">
                <circle cx="350" cy="255" r="208" fill="none" stroke="#E2DDD5" stroke-width="0.8"/>
                <circle cx="350" cy="255" r="134" fill="none" stroke="#E2DDD5" stroke-width="0.75" stroke-dasharray="2 6"/>
                <line x1="122" y1="255" x2="578" y2="255" stroke="#E2DDD5" stroke-width="0.6"/>
                <line x1="350" y1="35" x2="350" y2="475" stroke="#E2DDD5" stroke-width="0.6"/>
                <circle cx="350" cy="255" r="174" fill="none" stroke="#1A1A1A" stroke-opacity="0.22" stroke-width="1.15" stroke-dasharray="4 6" class="cw-orbit-spin"/>
              </g>
              <g data-cw-beziers></g>
              <g data-cw-arcs></g>
              <g data-cw-nodes></g>
              <g filter="url(#cwCenterShadow)" aria-hidden="true">
                <circle cx="350" cy="255" r="92" fill="#F6F4EF" stroke="#1A1A1A" stroke-width="1.15"/>
                <circle cx="350" cy="255" r="85" fill="none" stroke="#C85A32" stroke-width="0.85" stroke-opacity="0.55"/>
              </g>
            </svg>
            <div class="cw-center-overlay"><div class="cw-center-dial" data-cw-dial></div></div>
          </div>
        </div>
        <div class="cw-works-panel" id="cw-works-panel">
          <div class="cw-toolbar">
            <div class="cw-toolbar-meta">
              <span class="cw-panel-kicker" data-cw-works-kicker>${e(t.worksKicker)}</span>
              <span class="cw-status-text" role="status" aria-live="polite" data-cw-status></span>
            </div>
            <button type="button" class="cw-reset-btn" data-cw-reset></button>
          </div>
          <div class="cw-list" data-cw-list></div>
        </div>
      </div>
    `;
    headingObserver.disconnect();headingVisible=false;syncHeadingMotion();
    const h=mount.querySelector('.pf-heading');if(h)headingObserver.observe(h);
  }

  function syncAstrolabeOnly(){
    const cases=activeCases();
    const {beziers,arcs,nodesSvg,dialHtml}=renderAstrolabeInterior(cases,state,base);
    const bEl=mount.querySelector('[data-cw-beziers]');if(bEl)bEl.innerHTML=beziers;
    const aEl=mount.querySelector('[data-cw-arcs]');if(aEl)aEl.innerHTML=arcs;
    const nEl=mount.querySelector('[data-cw-nodes]');if(nEl)nEl.innerHTML=nodesSvg;
    const dEl=mount.querySelector('[data-cw-dial]');if(dEl)dEl.innerHTML=dialHtml;
  }

  function syncUI({resetListScroll=false}={}){
    if(!mount.querySelector('.cw-stage'))mountSkeleton();
    const cases=activeCases();
    const lang=state.locale==='en'?'en':'zh',t=cwCopy[lang];

    const lead=mount.querySelector('[data-cw-lead]');if(lead)lead.textContent=t.lead;
    const lp=mount.querySelector('[data-cw-leg-primary]');if(lp)lp.textContent=t.legendPrimary;
    const ls=mount.querySelector('[data-cw-leg-secondary]');if(ls)ls.textContent=t.legendSecondary;
    const li=mount.querySelector('[data-cw-leg-idle]');if(li)li.textContent=t.legendIdle;
    const guide=mount.querySelector('[data-cw-guide-text]');if(guide)guide.textContent=t.astroGuide;
    const guideSub=mount.querySelector('[data-cw-guide-sub]');if(guideSub)guideSub.textContent=t.astroGuideSub;
    const constellation=mount.querySelector('[data-cw-constellation]');if(constellation)constellation.setAttribute('aria-label',t.constellationAria);

    const visible=filterAndOrderCases(cases,state.selectedUnits);
    const statusEl=mount.querySelector('[data-cw-status]');
    if(statusEl){
      if(state.selectedUnits.size>0){
        const labels=[...state.selectedUnits].map(id=>{const u=units.find(x=>x.id===id);return `${id} ${lang==='en'?u.en:u.zh}`;}).join(' ＋ ');
        statusEl.innerHTML=t.statusFilter(e(labels),visible.length);
      }else if(state.activeCaseId){
        const proj=cases.find(x=>x.id===state.activeCaseId);
        statusEl.innerHTML=proj?t.statusCase(proj.id,proj.title,(proj.units||[]).length):t.statusAll(cases.length);
      }else{
        statusEl.innerHTML=t.statusAll(cases.length);
      }
    }

    const resetBtn=mount.querySelector('[data-cw-reset]');
    if(resetBtn){
      resetBtn.textContent=t.showAll(cases.length);
      const isAll=state.selectedUnits.size===0&&!state.activeCaseId;
      resetBtn.dataset.isAll=String(isAll);
    }

    const listEl=mount.querySelector('[data-cw-list]');
    if(listEl){
      listEl.innerHTML=renderWorksCards(visible,state,base);
      if(resetListScroll)listEl.scrollTop=0;
    }

    syncAstrolabeOnly();
  }

  function revealResultsOnMobileIfNeeded(){
    if(window.innerWidth>=1024)return;
    const panel=mount.querySelector('#cw-works-panel');
    if(!panel)return;
    const rect=panel.getBoundingClientRect();
    const mastheadH=document.querySelector('.masthead')?.getBoundingClientRect().height||76;
    if(rect.top>window.innerHeight-280||rect.top<mastheadH){
      const targetTop=Math.max(0,window.scrollY+rect.top-mastheadH-12);
      window.scrollTo({top:targetTop,behavior:motionPreference.matches?'instant':'smooth'});
    }
  }

  function toggleNode(unitId){
    state.hoveredCaseId=null;
    if(state.selectedUnits.has(unitId))state.selectedUnits.delete(unitId);
    else state.selectedUnits.add(unitId);
    if(state.activeCaseId){
      const nextVisible=filterAndOrderCases(activeCases(),state.selectedUnits);
      if(!nextVisible.some(c=>c.id===state.activeCaseId))state.activeCaseId=null;
    }
    writeWorksReturn(null);
    history.replaceState({kind:'home',selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId},'',homeURL());
    syncUI({resetListScroll:true});
    revealResultsOnMobileIfNeeded();
  }

  function selectCaseCard(caseId){
    // UX-02: Separate card focus from capability filtering; never clear selectedUnits on card click.
    state.hoveredCaseId=null;
    state.activeCaseId=state.activeCaseId===caseId?null:caseId;
    history.replaceState({kind:'home',selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId},'',homeURL());
    syncUI({resetListScroll:false});
  }

  function resetAll(){
    state.selectedUnits.clear();
    state.activeCaseId=null;
    state.hoveredCaseId=null;
    writeWorksReturn(null);
    history.replaceState({kind:'home',selectedUnits:[],activeCaseId:null},'',homeURL());
    syncUI({resetListScroll:true});
  }

  mount.addEventListener('click',event=>{
    const openBtn=event.target.closest('[data-open-case]');
    if(openBtn){
      if(event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
        event.preventDefault();
        event.stopPropagation();
        openCase(openBtn.dataset.openCase,false,openBtn);
      }
      return;
    }
    const node=event.target.closest('[data-cw-node]');
    if(node){toggleNode(node.dataset.cwNode);return;}
    if(event.target.closest('[data-cw-reset]')){resetAll();return;}
    const card=event.target.closest('[data-cw-card]');
    if(card){selectCaseCard(card.dataset.cwCard);}
  });

  mount.addEventListener('keydown',event=>{
    if(event.key!=='Enter'&&event.key!==' ')return;
    if(event.target.closest('[data-open-case]'))return;
    const node=event.target.closest('[data-cw-node]');
    if(node){event.preventDefault();toggleNode(node.dataset.cwNode);return;}
    const card=event.target.closest('[data-cw-card]');
    if(card){
      event.preventDefault();
      const id=card.dataset.cwCard;
      selectCaseCard(id);
      mount.querySelector(`[data-cw-card="${CSS.escape(id)}"] .cw-card-head`)?.focus({preventScroll:true});
    }
  });

  // Hover only previews when neither selectedUnits nor activeCaseId is locked
  mount.addEventListener('pointerover',event=>{
    if(state.selectedUnits.size>0||state.activeCaseId)return;
    const card=event.target.closest('[data-cw-card]');
    const next=card?card.dataset.cwCard:null;
    if(next!==state.hoveredCaseId){state.hoveredCaseId=next;syncAstrolabeOnly();}
  });
  mount.addEventListener('pointerleave',()=>{
    if(state.hoveredCaseId){state.hoveredCaseId=null;syncAstrolabeOnly();}
  });

  async function ensureLocaleIndex(lang){
    const target=lang==='en'?'en':'zh';
    if(indexCache[target])return indexCache[target];
    const response=await fetch(`${base}data/case-index.${target}.json`);
    if(!response.ok)throw Error('index');
    indexCache[target]=(await response.json()).cases;
    return indexCache[target];
  }

  onSiteLanguage(async nextLang=>{
    const target=nextLang==='en'?'en':'zh';
    try{
      await ensureLocaleIndex(target);
      state.locale=target;
      if(background){background.locale=target;writeWorksReturn(background);}
      syncUI();
      if(drawer.dialog.open)drawer.syncSequence(target);
      if(!drawer.dialog.open&&(location.hash==='#works'||state.selectedUnits.size>0||state.activeCaseId)){
        history.replaceState({kind:'home',selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId},'',homeURL());
      }
    }catch{
      if(target==='en'){
        state.locale='en';
        const list=mount.querySelector('[data-cw-list]'),status=mount.querySelector('[data-cw-status]');
        if(list)list.innerHTML='<p class="cw-empty">The English case index is not available yet.</p>';
        if(status)status.textContent='English content could not be loaded. Please try again later.';
      }
    }
  });

  addEventListener('popstate',async event=>{
    if(pendingFullNav){
      const href=pendingFullNav;
      pendingFullNav=null;
      location.assign(href);
      return;
    }
    const route=parseRoute(location.href,base);
    if(route.id&&event.state?.kind==='drawer'&&event.state?.session===session){
      await drawer.open(route.id,route.lens);
      return;
    }
    if(route.id){location.reload();return;}
    const wasOpen=drawer.dialog.open;
    drawer.hide();
    if(wasOpen&& (event.state?.snapshot||background)){
      restore(event.state?.snapshot||background);
    }else if(event.state?.selectedUnits||event.state?.activeCaseId!==undefined){
      state.selectedUnits=new Set(event.state.selectedUnits||[]);
      state.activeCaseId=event.state.activeCaseId||null;
      syncUI();
    }
  });

  try{
    await ensureLocaleIndex(state.locale);
    mountSkeleton();
    syncUI();
    const preserveHash=location.hash==='#works'||shouldRestoreSaved||initialRoute.units.length>0||Boolean(initialRoute.from);
    if(savedReturn?.pendingReturn)writeWorksReturn({...savedReturn,pendingReturn:false});
    if(preserveHash){
      history.replaceState({kind:'home',selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId,snapshot:shouldRestoreSaved?savedReturn:undefined},'',homeURL());
      const focusId=(shouldRestoreSaved&&savedReturn?.focusCase)||initialRoute.from||null;
      requestAnimationFrame(()=>{
        const scroller=mount.querySelector('.cw-list');
        if(shouldRestoreSaved&&scroller&&typeof savedReturn?.listScrollTop==='number')scroller.scrollTop=savedReturn.listScrollTop;
        if(shouldRestoreSaved&&typeof savedReturn?.y==='number')window.scrollTo({top:savedReturn.y,behavior:'instant'});
        const cardEl=focusId&&mount.querySelector(`[data-cw-card="${CSS.escape(focusId)}"]`);
        if(cardEl){
          if(scroller&&window.innerWidth>=1024){
            const sr=scroller.getBoundingClientRect(),cr=cardEl.getBoundingClientRect();
            if(!shouldRestoreSaved||typeof savedReturn?.listScrollTop!=='number'||cr.top<sr.top+8||cr.bottom>sr.bottom-8){
              const top=cardEl.offsetTop-scroller.offsetTop-8;
              scroller.scrollTo({top:Math.max(0,top),behavior:'instant'});
            }
          }
          const r=cardEl.getBoundingClientRect();
          if(r.bottom<80||r.top>window.innerHeight-60)cardEl.scrollIntoView({block:'center',behavior:'instant'});
        }else if(!shouldRestoreSaved){
          mount.scrollIntoView({block:'start',behavior:'instant'});
        }
      });
    }else{
      history.replaceState({kind:'home',selectedUnits:[...state.selectedUnits],activeCaseId:state.activeCaseId},'',location.href);
    }
  }catch{
    started=false;
    mount.innerHTML=state.locale==='en'?'<p role="alert">The works index could not be loaded.</p><button type="button" data-index-retry>Try again</button>':'<p role="alert">作品索引暫時無法載入。</p><button type="button" data-index-retry>重新載入</button>';
    mount.querySelector('button').addEventListener('click',()=>location.reload());
    return;
  }

  const sceneLink=document.getElementById('pf-scene-works'),hero=document.getElementById('hero');
  const sceneWorkConfigs={
    idea:{units:['U4','U5'],zh:'看靈感轉化與 AI 方法作品 →',en:'See concept & AI workflow projects →'},
    producer:{units:['U4','U3'],zh:'看跨媒介製作與專案統籌作品 →',en:'See cross-media production & coordination work →'},
    game:{units:['U6','U3'],zh:'看遊戲企劃與互動體驗作品 →',en:'See games & interactive experiences →'},
    world:{units:['U2','U1'],zh:'看原創故事、世界觀與出版作品 →',en:'See original stories, IP & publishing work →'},
    builder:{units:['U6','U5'],zh:'看數位產品與創作工具實作 →',en:'See digital products & workflow tools →'}
  };
  function syncScene(){
    if(!sceneLink||!hero)return;
    sceneLink.hidden=hero.dataset.mode!=='stage';
    const cfg=sceneWorkConfigs[hero.dataset.scene]||sceneWorkConfigs.idea;
    const lang=preferredLanguage()==='en'?'en':'zh';
    sceneLink.dataset.i18nZh=cfg.zh;
    sceneLink.dataset.i18nEn=cfg.en;
    sceneLink.textContent=cfg[lang];
    sceneLink.href=worksReturnURL(base,{locale:lang,selectedUnits:cfg.units,enPath:lang==='en'&&enPath});
  }
  if(sceneLink&&hero){
    sceneLink.addEventListener('click',event=>{
      event.preventDefault();
      const cfg=sceneWorkConfigs[hero.dataset.scene]||sceneWorkConfigs.idea;
      state.activeCaseId=null;state.hoveredCaseId=null;state.selectedUnits=new Set(cfg.units);
      history.pushState({kind:'home',selectedUnits:[...cfg.units],activeCaseId:null},'',homeURL());
      syncUI({resetListScroll:true});
      mount.scrollIntoView({behavior:motionPreference.matches?'instant':'smooth'});
    });
    new MutationObserver(syncScene).observe(hero,{attributes:true,attributeFilter:['data-scene','data-mode']});
    onSiteLanguage(()=>syncScene());
    syncScene();
  }
  addEventListener('pagehide',()=>drawer.hide());
  addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    drawer.hide();
    const latest=readWorksReturn();
    if(latest?.pendingReturn){
      writeWorksReturn({...latest,pendingReturn:false});
      restore(latest);
    }
  });
}
