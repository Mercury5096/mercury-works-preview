import {escapeHTML as e} from './model.js';
import {orderEvidence} from './evidence-layout.js';
import {evidenceNatureLabels} from './evidence-gallery.js';
const copy={zh:{close:'關閉',previous:'上一張',next:'下一張',fit:'適合視窗',loading:'正在載入圖片…',error:'圖片暫時無法載入',label:'原始作品圖片檢視'},en:{close:'Close',previous:'Previous',next:'Next',fit:'Fit',loading:'Loading image…',error:'Image could not be loaded',label:'Original work image viewer'}};
export function bindEvidenceLightbox(root,c){
  if(!c.evidenceGalleries?.length)return ()=>{};
  const locale=document.documentElement.lang.startsWith('en')?'en':'zh',ui=copy[locale];let viewer=null,disposed=false;
  function close(restore=true){
    const v=viewer;if(!v)return;viewer=null;v.token++;v.observer.disconnect();v.img.removeAttribute('src');v.dialog.close();v.dialog.remove();
    if(restore&&v.trigger.isConnected){v.scroller.scrollTop=v.position;v.trigger.focus({preventScroll:true});}
  }
  function zoom(v,scale,fitMode=false){
    if(!v.img.naturalWidth)return;const viewport=v.viewport,w=v.img.naturalWidth,h=v.img.naturalHeight;
    const oldW=parseFloat(v.img.style.width)||w*v.scale,oldH=parseFloat(v.img.style.height)||h*v.scale;
    const cx=(viewport.scrollLeft+viewport.clientWidth/2-Math.max(0,(viewport.clientWidth-oldW)/2))/oldW,cy=(viewport.scrollTop+viewport.clientHeight/2-Math.max(0,(viewport.clientHeight-oldH)/2))/oldH;
    v.scale=Math.max(v.fit,Math.min(4,scale));v.fitMode=fitMode;v.img.style.width=`${w*v.scale}px`;v.img.style.height=`${h*v.scale}px`;v.stage.style.width=`${w*v.scale}px`;v.stage.style.height=`${h*v.scale}px`;
    viewport.scrollLeft=fitMode?0:cx*w*v.scale-viewport.clientWidth/2;viewport.scrollTop=fitMode?0:cy*h*v.scale-viewport.clientHeight/2;v.dialog.querySelector('[data-zoom-value]').textContent=`${Math.round(v.scale*100)}%`;
  }
  async function show(v,index){
    v.index=(index+v.assets.length)%v.assets.length;const a=v.assets[v.index],token=++v.token;
    v.status.hidden=false;v.status.textContent=ui.loading;v.img.hidden=true;v.viewport.setAttribute('aria-busy','true');v.img.alt=a.alt;v.img.src=a.full;
    v.dialog.querySelector('[data-image-count]').textContent=`${v.index+1} / ${v.assets.length}`;
    const nature=evidenceNatureLabels[locale]?.[a.nature]||'';v.dialog.querySelector('[data-image-caption]').textContent=[a.caption||a.alt,nature].filter(Boolean).join(' · ');
    try{await v.img.decode();if(disposed||viewer!==v||token!==v.token)return;v.img.hidden=false;v.status.hidden=true;v.viewport.setAttribute('aria-busy','false');v.fit=Math.min(1,v.viewport.clientWidth/v.img.naturalWidth,v.viewport.clientHeight/v.img.naturalHeight);v.scale=v.fit;zoom(v,v.fit,true);}
    catch{if(viewer===v&&token===v.token){v.status.textContent=ui.error;v.viewport.setAttribute('aria-busy','false');}}
  }
  function click(event){
    const trigger=event.target.closest('[data-evidence-lightbox]');if(!trigger)return;
    const group=c.evidenceGalleries.find(g=>`ae-${c.id.toLowerCase()}-${g.id}`===trigger.dataset.evidenceGroup);if(!group)return;
    event.preventDefault();close(false);const collection=group.collections?.find(v=>v.id===trigger.dataset.evidenceCollection),assets=orderEvidence(collection?group.assets.filter(a=>collection.assetIds.includes(a.id)):group.assets,group.mode),index=assets.findIndex(a=>a.id===trigger.dataset.evidenceLightbox);if(index<0)return;
    const dialog=document.createElement('dialog');dialog.className='pf-lightbox ae-lightbox';dialog.setAttribute('aria-label',ui.label);
    dialog.innerHTML=`<header class="ae-lb-toolbar"><div class="ae-lb-navigation"><button type="button" data-image-prev aria-label="${e(ui.previous)}">←</button><span data-image-count role="status" aria-live="polite"></span><button type="button" data-image-next aria-label="${e(ui.next)}">→</button></div><div class="ae-lb-zoom"><button type="button" data-zoom-out aria-label="Zoom out">−</button><span data-zoom-value></span><button type="button" data-zoom-in aria-label="Zoom in">＋</button><button type="button" data-zoom-fit>${e(ui.fit)}</button><button type="button" data-zoom-native aria-label="100%">100%</button></div><button type="button" data-image-close>${e(ui.close)} ×</button></header><p class="ae-lb-caption" data-image-caption></p><div class="ae-lb-viewport" tabindex="0" aria-label="${e(ui.label)}"><p class="ae-lb-status" role="status">${e(ui.loading)}</p><div class="ae-lb-stage"><img class="ae-zoom-image" alt="" draggable="false"></div></div>`;
    document.body.append(dialog);const scroller=root.closest('dialog')||document.scrollingElement;
    const v={dialog,assets,index,trigger,scroller,position:scroller.scrollTop,viewport:dialog.querySelector('.ae-lb-viewport'),stage:dialog.querySelector('.ae-lb-stage'),img:dialog.querySelector('img'),status:dialog.querySelector('.ae-lb-status'),token:0,scale:1,fit:1,fitMode:true,observer:null};viewer=v;
    v.observer=new ResizeObserver(()=>{if(viewer!==v||v.img.hidden||!v.img.naturalWidth)return;v.fit=Math.min(1,v.viewport.clientWidth/v.img.naturalWidth,v.viewport.clientHeight/v.img.naturalHeight);zoom(v,v.fitMode?v.fit:v.scale,v.fitMode);});v.observer.observe(v.viewport);
    dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
    dialog.addEventListener('click',event=>{const target=event.target.closest('button');if(!target)return;
      if(target.hasAttribute('data-image-close'))close();else if(target.hasAttribute('data-image-prev'))show(v,v.index-1);else if(target.hasAttribute('data-image-next'))show(v,v.index+1);else if(target.hasAttribute('data-zoom-in'))zoom(v,v.scale*1.5);else if(target.hasAttribute('data-zoom-out'))zoom(v,v.scale/1.5);else if(target.hasAttribute('data-zoom-fit'))zoom(v,v.fit,true);else if(target.hasAttribute('data-zoom-native'))zoom(v,1);
    });
    dialog.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey)return;
      if(event.key==='ArrowLeft'){event.preventDefault();show(v,v.index-1);}else if(event.key==='ArrowRight'){event.preventDefault();show(v,v.index+1);}else if(event.key==='Home'){event.preventDefault();show(v,0);}else if(event.key==='End'){event.preventDefault();show(v,v.assets.length-1);}else if(['+','='].includes(event.key)){event.preventDefault();zoom(v,v.scale*1.5);}else if(event.key==='-'){event.preventDefault();zoom(v,v.scale/1.5);}else if(event.key==='0'){event.preventDefault();zoom(v,v.fit,true);}else if(event.key==='1'){event.preventDefault();zoom(v,1);}
    });
    for(const button of dialog.querySelectorAll('[data-image-prev],[data-image-next]'))button.disabled=assets.length<2;
    dialog.showModal();dialog.querySelector('[data-image-close]').focus();show(v,index);
  }
  root.addEventListener('click',click);return ()=>{disposed=true;close(false);root.removeEventListener('click',click);};
}
