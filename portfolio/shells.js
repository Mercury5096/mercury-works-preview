import {syncCaseSEO} from './seo.js';
import {mountLanguageControls,preferredLanguage,onSiteLanguage,showLanguageAvailability} from './site-language.js';
import {renderCaseContent} from './content.js';
import {units,escapeHTML as e,caseURL} from './model.js';
import {bindMedia} from './modules.js';
import {bindGemFingerprint} from './gem-fingerprint.js';
import {bindCaseExperiments} from './case-experiments.js';
import {renderCaseSeqNav} from './case-seq-nav.js';
const cache=new Map();
function recordHasCJKVisibleText(record){
  const visible=[record.title,record.subtitle,record.summary,record.role,record.deliverable,record.status,record.credits,record.boundaries,record.mercurySays,record.narrative?.intro];
  for(const block of record.narrative?.blocks||[]){visible.push(block.title,block.intro);for(const item of block.items||[])visible.push(item.label,item.text);}
  for(const asset of record.assets||[])visible.push(asset.alt,asset.caption,asset.credit);
  for(const group of record.groups||[])visible.push(group.title);
  for(const gallery of record.evidenceGalleries||[]){visible.push(gallery.locales?.en?.title,gallery.locales?.en?.description);for(const col of gallery.collections||[])visible.push(col.title);for(const asset of gallery.assets||[])visible.push(asset.alt,asset.caption,asset.credit);}
  for(const video of record.videos||[])visible.push(video.title);
  for(const link of record.links||[])visible.push(link.label,link.note);
  for(const item of record.interactives||[])visible.push(item.title,item.description,item.credit);
  return visible.some(value=>typeof value==='string'&&/[\u3400-\u9fff]/.test(value));
}

export class CasePageShell{
  constructor(root,{base='/',onLens=()=>{},onRelated=null,onRender=null}={}){this.root=root;this.base=base;this.onLens=onLens;this.onRelated=onRelated;this.onRender=onRender;this.positions=new Map();this.sequence=0;this.languageSequence=0;this.unsubscribeLanguage=onSiteLanguage(()=>{if(this.current&&(!this.dialog||this.dialog.open))return this.changeLanguage();});this.root.addEventListener('click',this.click=e=>this.handleClick(e));this.root.addEventListener('keydown',this.key=e=>this.handleKey(e));}
  scroller(){return this.root.closest('dialog')||document.scrollingElement;}
  savePosition(){if(this.current)this.positions.set(`${this.current.id}:${this.lens}`,this.scroller().scrollTop);}
  async open(id,lens='showcase',{hydrate=false}={}){
    ++this.languageSequence;cancelAnimationFrame(this.lensScrollFrame);
    const staticNav=hydrate?this.root.querySelector(`[data-case-id="${CSS.escape(id||'')}"] [data-case-seq-nav]`):null;
    this.savePosition();this.abort?.abort();this.cleanup?.();this.cleanupSignature?.();this.experiments?.dispose();const seq=++this.sequence;this.abort=new AbortController();this.lens=lens;this.current=null;
    if(!hydrate||!this.root.querySelector(`[data-case-id="${CSS.escape(id||'')}"]`))this.root.innerHTML=preferredLanguage()==='en'?'<p class="pf-loading" role="status">Loading case…</p>':'<p class="pf-loading" role="status">正在載入案例…</p>';
    try{
      if(!/^MW-\d{3}$/.test(id||''))throw Error('missing');
      const requested=preferredLanguage();
      let locale='zh';
      const url=`${this.base}data/cases/${id}.${locale}.json`;
      let c=cache.get(url);if(!c){const response=await fetch(url,{signal:this.abort.signal});if(!response.ok)throw Error('missing');c=await response.json();if(seq!==this.sequence)return;cache.set(url,c);if(cache.size>6)cache.delete(cache.keys().next().value);}
      if(requested==='en'&&c.availableLocales?.includes('en')){const enUrl=`${this.base}data/cases/${id}.en.json`;let en=cache.get(enUrl);if(!en){const response=await fetch(enUrl,{signal:this.abort.signal});if(response.ok){en=await response.json();cache.set(enUrl,en);}}if(en)c={...en,...(c.narrative&&!en.narrative?{narrative:c.narrative,partialTranslation:true}:{partialTranslation:false})};}
      if(seq!==this.sequence)return;
      if(requested==='en'&&(c.locale!=='en'||recordHasCJKVisibleText(c))){this.current={...c,locale:'zh'};this.root.dataset.caseLocale='en-pending';this.root.innerHTML='<section class="pf-load-error" role="status"><h1>English version is not ready for this case.</h1><p>Some case content is still being translated. Switch back to Traditional Chinese or return later.</p></section>';document.title='English version pending · Mercury Works';if(!this.dialog)document.documentElement.lang='en';showLanguageAvailability(false);return;}
      c=structuredClone(c);this.current=c;this.root.dataset.caseLocale=c.locale||'zh';showLanguageAvailability(c.locale===requested,c.partialTranslation);if(c.locale==='en'&&!location.pathname.includes('/en/')){const route=new URL(location.href);route.searchParams.set('lang','en');history.replaceState(history.state,'',route);}const seqNavHTML=staticNav?.dataset.seqLocale===c.locale?staticNav.outerHTML:'';this.root.innerHTML=renderCaseContent(c,{lens,base:this.base,locale:c.locale||'zh',seqNavHTML});this.cleanup=bindMedia(this.root,c);this.cleanupSignature=bindGemFingerprint(this.root,c);this.experiments=bindCaseExperiments(this.root,c);
      if(this.dialog)this.syncToolbar?.(c.locale||'zh');
      else this.onRender?.(c);
      this.scroller().scrollTop=this.positions.get(`${id}:${lens}`)||0;
      document.title=`${c.title} · Mercury Works`;
      if(!this.dialog)syncCaseSEO(c);
      if(!this.root.closest('dialog'))document.documentElement.lang=c.locale==='en'?'en':'zh-Hant';
      if(c.partialTranslation)for(const n of this.root.querySelectorAll('.pn-showcase-intro,#pf-panel-behind'))n.lang='zh-Hant';
      this.root.querySelector('.pf-case-title')?.focus({preventScroll:true});
    }catch(error){if(seq!==this.sequence||error.name==='AbortError')return;this.root.innerHTML=`<div class="pf-load-error" role="alert"><h1 class="pf-case-title" tabindex="-1">${preferredLanguage()==='en'?'This case is temporarily unavailable.':'案例暫時無法載入'}</h1><p>${preferredLanguage()==='en'?'The case may not be available yet, or the connection may have failed.':'可能尚未開放，或目前連線失敗。'}</p><button type="button" data-retry>${preferredLanguage()==='en'?'Try again':'重新載入'}</button><a href="${e(this.base)}#works">${preferredLanguage()==='en'?'Back to Works':'返回作品'}</a></div>`;this.root.querySelector('[data-retry]').addEventListener('click',()=>this.open(id,lens));this.root.querySelector('h1').focus({preventScroll:true});}
  }
  async changeLanguage(){
    if(!this.current)return;cancelAnimationFrame(this.lensScrollFrame);
    const requested=preferredLanguage(),id=this.current.id,token=++this.languageSequence;
    const scroll=this.scroller(),origin=scroll===document.scrollingElement?0:scroll.getBoundingClientRect().top;
    const candidates=[...this.root.querySelectorAll('.pa-paper:not([hidden]),[data-narrative-block],.pf-figure,.pn-showcase-intro,.pf-signature')].filter(n=>{const r=n.getBoundingClientRect();return r.width&&r.height&&r.bottom>origin+90;});
    candidates.sort((a,b)=>Math.abs(a.getBoundingClientRect().top-origin-110)-Math.abs(b.getBoundingClientRect().top-origin-110));
    const anchor=candidates[0],selector=anchor?.id?'#'+CSS.escape(anchor.id):anchor?.matches('.pn-showcase-intro')?'.pn-showcase-intro':anchor?.matches('.pf-signature')?'.pf-signature':null;
    const offset=anchor?.getBoundingClientRect().top,y=scroll.scrollTop;
    if(requested===this.current.locale){
      const template=document.createElement('template');template.innerHTML=renderCaseContent(this.current,{lens:this.lens,base:this.base,locale:requested});
      this.cleanup?.();this.cleanupSignature?.();this.experiments?.dispose();
      this.root.innerHTML=template.innerHTML;
      this.cleanup=bindMedia(this.root,this.current);this.cleanupSignature=bindGemFingerprint(this.root,this.current);this.experiments=bindCaseExperiments(this.root,this.current);
      if(this.dialog)this.syncToolbar?.(requested);
      else this.onRender?.(this.current);
      showLanguageAvailability(true,false);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const same=selector&&this.root.querySelector(selector);scroll.scrollTo({top:same&&offset!==undefined?scroll.scrollTop+same.getBoundingClientRect().top-offset:y,behavior:'instant'});
      return;
    }
    if(!this.current.availableLocales?.includes(requested)){showLanguageAvailability(false);return;}
    const url=this.base+'data/cases/'+id+'.'+requested+'.json';
    let record=cache.get(url);if(!record){const response=await fetch(url);if(!response.ok){showLanguageAvailability(false);return;}record=await response.json();cache.set(url,record);}
    if(token!==this.languageSequence||this.current?.id!==id)return;
    const visible=[record.title,record.subtitle,record.summary,record.role,record.deliverable,record.status,record.credits,record.boundaries,record.mercurySays,record.narrative?.intro];
    for(const block of record.narrative?.blocks||[]){visible.push(block.title,block.intro);for(const item of block.items||[])visible.push(item.label,item.text);}
    for(const asset of record.assets||[])visible.push(asset.alt,asset.caption,asset.credit);
    for(const group of record.groups||[])visible.push(group.title);
    for(const gallery of record.evidenceGalleries||[]){visible.push(gallery.locales?.en?.title,gallery.locales?.en?.description);for(const col of gallery.collections||[])visible.push(col.title);for(const asset of gallery.assets||[])visible.push(asset.alt,asset.caption,asset.credit);}
    for(const video of record.videos||[])visible.push(video.title);
    for(const link of record.links||[])visible.push(link.label,link.note);
    for(const item of record.interactives||[])visible.push(item.title,item.description,item.credit);
    const hasCJK=visible.some(value=>typeof value==='string'&&/[\u3400-\u9fff]/.test(value));
    if(requested==='en'&&(hasCJK||(this.current.narrative&&!record.narrative))){
      this.root.innerHTML='<section class="pf-load-error" role="status"><h2>English version is not ready for this case.</h2><p>Some case content is still being translated. Switch back to Traditional Chinese or return later.</p></section>';
      this.root.dataset.caseLocale='en-pending';showLanguageAvailability(false);
      return;
    }
    const next=structuredClone(record);next.partialTranslation=false;
    const template=document.createElement('template');template.innerHTML=renderCaseContent(next,{lens:this.lens,base:this.base,locale:requested});
    this.cleanup?.();this.cleanupSignature?.();this.experiments?.dispose();
    this.current=next;this.root.innerHTML=template.innerHTML;
    this.cleanup=bindMedia(this.root,this.current);this.cleanupSignature=bindGemFingerprint(this.root,this.current);this.experiments=bindCaseExperiments(this.root,this.current);
    this.root.dataset.caseLocale=requested;document.title=next.title+' · Mercury Works';
    if(!this.dialog)syncCaseSEO(next);
    if(!this.dialog)document.documentElement.lang=requested==='en'?'en':'zh-Hant';
    if(this.dialog)this.syncToolbar?.(requested);
    else this.onRender?.(this.current);
    showLanguageAvailability(true,false);
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    if(token!==this.languageSequence)return;
    const nextAnchor=selector&&this.root.querySelector(selector);
    scroll.scrollTo({top:nextAnchor&&offset!==undefined?scroll.scrollTop+nextAnchor.getBoundingClientRect().top-offset:y,behavior:'instant'});
  }
  handleClick(event){
    const tab=event.target.closest('[data-lens]');if(tab){this.switchLens(tab.dataset.lens);return;}
    const facet=event.target.closest('[data-facet]');if(facet&&this.current){const id=facet.dataset.facet,u=units.find(u=>u.id===id),type=this.current.units[0]===id?'主歸屬':this.current.units.includes(id)?'次要關聯':'未標記';this.root.querySelectorAll('[data-facet]').forEach(b=>b.setAttribute('aria-pressed',String(b===facet)));this.root.querySelector('.pf-facet-description').textContent=`${u.zh} · ${type}${this.current.capabilityKeywords[id]?.length?' · '+this.current.capabilityKeywords[id].join('、'):''}`;}
    const link=event.target.closest('[data-case-link]');if(link&&this.onRelated&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&event.button===0){event.preventDefault();this.onRelated(link.dataset.caseLink);}
  }
  handleKey(event){const tab=event.target.closest('[role="tab"]');if(!tab)return;if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const target=event.key==='Home'?'showcase':event.key==='End'?'behind':tab.dataset.lens==='showcase'?'behind':'showcase';this.switchLens(target);this.root.querySelector(`[data-lens="${target}"]`).focus({preventScroll:true});}}
  switchLens(lens){
    if(!this.current||lens===this.lens)return;cancelAnimationFrame(this.lensScrollFrame);this.savePosition();this.cleanup?.();this.lens=lens;
    for(const tab of this.root.querySelectorAll('[data-lens]')){const active=tab.dataset.lens===lens;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;}
    for(const panel of this.root.querySelectorAll('[role="tabpanel"]'))panel.hidden=panel.id!==`pf-panel-${lens}`;
    this.cleanup=bindMedia(this.root,this.current);this.onLens(lens);this.experiments?.onLens();
    // Measure the new panel, not the sticky bar's former position at the bottom.
    // Switching lenses always begins at that panel; saved positions only serve reopening.
    const align=()=>{
      const bar=this.root.querySelector('.pf-lens-bar'),panel=this.root.querySelector(`#pf-panel-${lens}`),scroll=this.scroller();
      if(!bar||!panel||panel.hidden||this.lens!==lens)return;
      const style=getComputedStyle(bar),origin=scroll===document.scrollingElement?0:scroll.getBoundingClientRect().top+scroll.clientTop;
      const offset=(parseFloat(style.top)||0)+bar.getBoundingClientRect().height+(parseFloat(style.marginBottom)||0);
      scroll.scrollTo({top:Math.max(0,scroll.scrollTop+panel.getBoundingClientRect().top-origin-offset),behavior:'instant'});
    };
    align();this.lensScrollFrame=requestAnimationFrame(align);
  }
  dispose(){++this.languageSequence;cancelAnimationFrame(this.lensScrollFrame);this.savePosition();++this.sequence;this.abort?.abort();this.cleanup?.();this.cleanupSignature?.();this.experiments?.dispose();}
}
export class DrawerShell extends CasePageShell{
  constructor({base='/',onClose,onLens,onRelated,buildFullURL=null,onOpenFull=null,getSequenceContext=null}={}){
    const dialog=document.createElement('dialog');dialog.className='pf-dialog';dialog.setAttribute('aria-label',preferredLanguage()==='en'?'Case study reader':'案例閱讀抽屜');dialog.innerHTML=`<div class="pf-shell-toolbar"><a data-full-page href="${base}" >${preferredLanguage()==='en'?'Open Full Case':'開啟完整案例頁'}</a><button type="button" data-close >${preferredLanguage()==='en'?'Close Case':'關閉案例'} ×</button></div><div class="pf-case-body"></div>`;document.body.append(dialog);
    super(dialog.querySelector('.pf-case-body'),{base,onLens,onRelated});this.dialog=dialog;this.buildFullURL=buildFullURL;this.onOpenFull=onOpenFull;this.getSequenceContext=getSequenceContext;mountLanguageControls(dialog.querySelector('.pf-shell-toolbar'));
    this.unsubscribeToolbarLanguage=onSiteLanguage(nextLang=>this.syncToolbar(nextLang));
    dialog.querySelector('[data-close]').addEventListener('click',onClose);dialog.addEventListener('cancel',event=>{event.preventDefault();onClose();});
    dialog.addEventListener('click',event=>{if(event.target===dialog&&event.clientX<dialog.getBoundingClientRect().left)onClose();});
    this.root.addEventListener('click',event=>{
      const link=event.target.closest('[data-seq-case], [data-seq-return-works]');
      if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      if(link.hasAttribute('data-seq-return-works'))onClose();
      else this.onRelated?.(link.dataset.seqCase);
    });
    dialog.querySelector('[data-full-page]').addEventListener('click',event=>{
      if(this.onOpenFull&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
        const targetHref=dialog.querySelector('[data-full-page]').href;
        if(this.onOpenFull(targetHref,this.current?.id||this.pendingId,this.lens)===true)event.preventDefault();
      }
    });
  }
  fullHref(id,lens,locale){
    if(this.buildFullURL)return this.buildFullURL(id,lens,locale);
    return caseURL(id,lens,this.base)+(locale==='en'?(lens==='behind'?'&':'?')+'lang=en':'');
  }
  syncToolbar(locale=preferredLanguage()){
    const en=locale==='en';
    this.dialog.setAttribute('aria-label',en?'Case study reader':'案例閱讀抽屜');
    const full=this.dialog.querySelector('[data-full-page]'),close=this.dialog.querySelector('[data-close]');
    if(full){
      full.textContent=en?'Open Full Case':'開啟完整案例頁';
      const id=this.current?.id||this.pendingId;
      if(id)full.href=this.fullHref(id,this.lens,locale);
    }
    if(close)close.textContent=en?'Close Case ×':'關閉案例 ×';
    this.syncSequence(locale);
  }
  syncSequence(locale=this.current?.locale||preferredLanguage()){
    if(!this.current||!this.getSequenceContext||this.current.locale!==locale)return;
    const article=this.root.querySelector('[data-case-id]');
    if(!article)return;
    const context=this.getSequenceContext(locale);
    const html=renderCaseSeqNav({...context,currentId:this.current.id,locale,base:this.base});
    const existing=article.querySelector('[data-case-seq-nav]');
    if(existing)existing.outerHTML=html;
    else if(html){
      const footer=article.querySelector('[data-presentation-footer]');
      if(footer)footer.insertAdjacentHTML('beforebegin',html);
      else article.insertAdjacentHTML('beforeend',html);
    }
  }
  async open(id,lens='showcase'){
    this.pendingId=id;
    this.syncToolbar(preferredLanguage());
    if(!this.dialog.open){this.inert=[];for(const child of document.body.children)if(child!==this.dialog&&child.tagName!=='SCRIPT'){this.inert.push([child,child.inert]);child.inert=true;}document.documentElement.classList.add('pf-modal-open');document.dispatchEvent(new CustomEvent('mercury:reading',{detail:{open:true}}));this.dialog.showModal();}
    await super.open(id,lens);
    this.syncToolbar(this.current?.locale||preferredLanguage());
  }
  switchLens(lens){super.switchLens(lens);if(this.current)this.syncToolbar(this.current.locale||preferredLanguage());}
  hide(){this.dispose();if(!this.dialog.open)return;this.dialog.close();this.root.innerHTML='';this.inert?.forEach(([child,value])=>child.inert=value);document.documentElement.classList.remove('pf-modal-open');document.dispatchEvent(new CustomEvent('mercury:reading',{detail:{open:false}}));}
}
