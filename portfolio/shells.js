import {renderCaseContent} from './content.js';
import {units,escapeHTML as e,caseURL} from './model.js';
import {bindMedia} from './modules.js';
import {bindGemFingerprint} from './gem-fingerprint.js';
import {bindCaseExperiments} from './case-experiments.js';
const cache=new Map();
export class CasePageShell{
  constructor(root,{base='/',onLens=()=>{},onRelated=null}={}){this.root=root;this.base=base;this.onLens=onLens;this.onRelated=onRelated;this.positions=new Map();this.sequence=0;this.root.addEventListener('click',this.click=e=>this.handleClick(e));this.root.addEventListener('keydown',this.key=e=>this.handleKey(e));}
  scroller(){return this.root.closest('dialog')||document.scrollingElement;}
  savePosition(){if(this.current)this.positions.set(`${this.current.id}:${this.lens}`,this.scroller().scrollTop);}
  async open(id,lens='showcase',{hydrate=false}={}){
    cancelAnimationFrame(this.lensScrollFrame);
    this.savePosition();this.abort?.abort();this.cleanup?.();this.cleanupSignature?.();this.experiments?.dispose();const seq=++this.sequence;this.abort=new AbortController();this.lens=lens;this.current=null;
    if(!hydrate||!this.root.querySelector(`[data-case-id="${CSS.escape(id||'')}"]`))this.root.innerHTML='<p class="pf-loading" role="status">正在載入案例…</p>';
    try{
      if(!/^MW-\d{3}$/.test(id||''))throw Error('missing');
      const locale=id==='MW-001'&&new URL(location.href).searchParams.get('lang')==='en'?'en':'zh';
      const url=`${this.base}data/cases/${id}.${locale}.json`;
      let c=cache.get(url);if(!c){const response=await fetch(url,{signal:this.abort.signal});if(!response.ok)throw Error('missing');c=await response.json();if(seq!==this.sequence)return;cache.set(url,c);if(cache.size>6)cache.delete(cache.keys().next().value);}
      if(seq!==this.sequence)return;this.current=c;this.root.innerHTML=renderCaseContent(c,{lens,base:this.base,locale:c.locale||'zh'});this.cleanup=bindMedia(this.root,c);this.cleanupSignature=bindGemFingerprint(this.root,c);this.experiments=bindCaseExperiments(this.root,c);
      this.scroller().scrollTop=this.positions.get(`${id}:${lens}`)||0;
      document.title=`${c.title} · Mercury Works`;
      if(!this.root.closest('dialog'))document.documentElement.lang=c.locale==='en'?'en':'zh-Hant';
      this.root.querySelector('.pf-case-title')?.focus({preventScroll:true});
    }catch(error){if(seq!==this.sequence||error.name==='AbortError')return;this.root.innerHTML=`<div class="pf-load-error" role="alert"><h1 class="pf-case-title" tabindex="-1">案例暫時無法載入</h1><p>可能尚未開放，或目前連線失敗。</p><button type="button" data-retry>重新載入</button><a href="${e(this.base)}#works">返回作品</a></div>`;this.root.querySelector('[data-retry]').addEventListener('click',()=>this.open(id,lens));this.root.querySelector('h1').focus({preventScroll:true});}
  }
  handleClick(event){
    const language=event.target.closest('[data-case-language]');if(language&&this.current?.availableLocales?.includes(language.dataset.caseLanguage)){const url=new URL(location.href);if(language.dataset.caseLanguage==='en')url.searchParams.set('lang','en');else url.searchParams.delete('lang');history.replaceState(history.state,'',url);this.open(this.current.id,this.lens);return;}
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
  dispose(){cancelAnimationFrame(this.lensScrollFrame);this.savePosition();++this.sequence;this.abort?.abort();this.cleanup?.();this.cleanupSignature?.();this.experiments?.dispose();}
}
export class DrawerShell extends CasePageShell{
  constructor({base='/',onClose,onLens,onRelated}={}){
    const dialog=document.createElement('dialog');dialog.className='pf-dialog';dialog.setAttribute('aria-label','案例閱讀抽屜');dialog.innerHTML=`<div class="pf-shell-toolbar"><a data-full-page href="${base}">開啟完整案例頁</a><button type="button" data-close>關閉案例 ×</button></div><div class="pf-case-body"></div>`;document.body.append(dialog);
    super(dialog.querySelector('.pf-case-body'),{base,onLens,onRelated});this.dialog=dialog;
    dialog.querySelector('[data-close]').addEventListener('click',onClose);dialog.addEventListener('cancel',event=>{event.preventDefault();onClose();});
    dialog.addEventListener('click',event=>{if(event.target===dialog&&event.clientX<dialog.getBoundingClientRect().left)onClose();});
  }
  async open(id,lens='showcase'){
    if(!this.dialog.open){this.inert=[];for(const child of document.body.children)if(child!==this.dialog&&child.tagName!=='SCRIPT'){this.inert.push([child,child.inert]);child.inert=true;}document.documentElement.classList.add('pf-modal-open');document.dispatchEvent(new CustomEvent('mercury:reading',{detail:{open:true}}));this.dialog.showModal();}
    this.dialog.querySelector('[data-full-page]').href=caseURL(id,lens,this.base)+(id==='MW-001'&&new URL(location.href).searchParams.get('lang')==='en'?(lens==='behind'?'&':'?')+'lang=en':'');
    await super.open(id,lens);
  }
  switchLens(lens){super.switchLens(lens);if(this.current)this.dialog.querySelector('[data-full-page]').href=caseURL(this.current.id,lens,this.base)+(this.current.locale==='en'?(lens==='behind'?'&':'?')+'lang=en':'');}
  hide(){this.dispose();if(!this.dialog.open)return;this.dialog.close();this.root.innerHTML='';this.inert?.forEach(([child,value])=>child.inert=value);document.documentElement.classList.remove('pf-modal-open');document.dispatchEvent(new CustomEvent('mercury:reading',{detail:{open:false}}));}
}
