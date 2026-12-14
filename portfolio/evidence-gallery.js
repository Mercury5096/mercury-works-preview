import {escapeHTML as e} from './model.js';
import {renderPhotoStack} from './photo-stack.js';
import {orderEvidence,layoutEvidence} from './evidence-layout.js';
const text={zh:{title:'原始作品檔案',more:'顯示更多',all:'已顯示全部',count:(shown,total)=>`已顯示 ${shown} / ${total} 張`},en:{title:'Original Work Archive',more:'Show More',all:'All images shown',count:(shown,total)=>`${shown} of ${total} images shown`}};
const natureLabels={zh:{'finished-work':'實際完成品','work-record':'真實工作紀錄',process:'創作過程',concept:'Concept Presentation'},en:{'finished-work':'Original Artwork','work-record':'Work Record',process:'Creative Process',concept:'Concept Presentation'}};
export {natureLabels as evidenceNatureLabels};
function localized(group,locale,key){
  if(locale==='en'){
    const val=group.locales?.en?.[key]||'';
    if(val)return val;
    if(key==='title')return group.placement==='awards'?'Award & Recognition Record':'Original Work Gallery';
    return '';
  }
  return group.locales?.zh?.[key]||'';
}
function tile(a,prefix){
  const candidates=[...new Map([[Math.min(a.width,420),a.thumb],[Math.min(a.width,1200),a.src]]).entries()];
  return `<figure class="ae-item" data-evidence-item="${e(a.id)}" style="--ae-ratio:${a.width/a.height}"><button type="button" data-evidence-lightbox="${e(a.id)}" data-evidence-group="${e(prefix)}" aria-label="${e(a.alt)}"><img src="${e(a.thumb)}" srcset="${candidates.map(([w,url])=>`${e(url)} ${w}w`).join(', ')}" sizes="(max-width:767px) 45vw, 240px" width="${a.width}" height="${a.height}" loading="lazy" decoding="async" alt="${e(a.alt)}" style="max-width:min(100%,${a.width}px);max-height:min(100%,${a.height}px)"></button>${a.caption?`<figcaption>${e(a.caption)}</figcaption>`:''}</figure>`;
}
export function renderEvidenceGalleries(c,{locale='zh',section='archive'}={}){
  const awards=section==='awards';
  const groups=c.evidenceGalleries?.filter(g=>g.assets?.length&&(g.placement==='awards')===awards)||[];if(!groups.length)return '';
  const ui=text[locale]||text.zh;
  const title=awards?(locale==='en'?'Achievements & Awards':'成果與獎項'):ui.title;
  return `<section class="ae-archive${awards?' ae-awards':''}" ${awards?'data-awards-archive':'data-original-work-archive'} aria-label="${e(title)}"><header class="ae-archive-heading"><p class="pf-kicker">${awards?'ACHIEVEMENTS & AWARDS':'ORIGINAL WORK ARCHIVE'}</p><h2>${e(title)}</h2></header>${groups.map(g=>{
    const prefix=`ae-${c.id.toLowerCase()}-${g.id}`,assets=orderEvidence(g.assets,g.mode),shown=Math.min(g.initialCount||12,assets.length),natures=[...new Set(assets.map(a=>a.nature).filter(Boolean))];
    if(g.presentation==='stack-grid')return renderPhotoStack(g,prefix,locale);
    return `<section class="ae-gallery" data-evidence-gallery="${e(prefix)}" data-evidence-mode="${e(g.mode)}" data-evidence-shown="${shown}" aria-labelledby="${e(prefix)}-title"><header class="ae-heading"><h3 id="${e(prefix)}-title">${e(localized(g,locale,'title'))}</h3>${localized(g,locale,'description')?`<p>${e(localized(g,locale,'description'))}</p>`:''}${natures.length?`<p class="ae-natures">${natures.map(n=>e(natureLabels[locale]?.[n]||natureLabels.zh[n])).join(' · ')}</p>`:''}</header><div class="ae-grid" data-evidence-grid>${assets.slice(0,shown).map(a=>tile(a,prefix)).join('')}</div><footer class="ae-gallery-footer"><span data-evidence-count role="status" aria-live="polite">${e(ui.count(shown,assets.length))}</span>${assets.length>shown?`<button type="button" data-evidence-more>${e(ui.more)}</button>`:''}</footer></section>`;
  }).join('')}</section>`;
}
export function bindEvidenceGalleries(root,c){
  if(!c.evidenceGalleries?.length)return ()=>{};
  const locale=document.documentElement.lang.startsWith('en')?'en':'zh',ui=text[locale],states=[],timers=new Set();let disposed=false;
  for(const group of c.evidenceGalleries){
    if(group.presentation==='stack-grid')continue;
    const prefix=`ae-${c.id.toLowerCase()}-${group.id}`,host=[...root.querySelectorAll('[data-evidence-gallery]')].find(n=>n.dataset.evidenceGallery===prefix);if(!host)continue;
    const grid=host.querySelector('[data-evidence-grid]'),ordered=orderEvidence(group.assets,group.mode);let frame=null;
    function layout(){
      if(disposed)return;const width=grid.getBoundingClientRect().width;if(width<=0)return;
      const shared=group.presentation==='shared-frame';host.dataset.evidencePresentation=shared?'shared-frame':'individual';
      const shown=Number(host.dataset.evidenceShown),plan=layoutEvidence(ordered.slice(0,shown),width,{gap:width<600?12:16,targetHeight:width<600?145:210,maxHeight:width<600?240:280,isolateExtremes:!shared,maxRowItems:shared?12:6});
      for(const cell of plan.cells){const item=[...grid.children].find(n=>n.dataset.evidenceItem===cell.id);if(!item)continue;item.style.cssText=`--ae-ratio:${cell.width/cell.imageHeight};left:${cell.x}px;top:${cell.y}px;width:${cell.width}px;height:${cell.height}px;--ae-image-height:${cell.imageHeight}px`;item.dataset.isolated=String(cell.isolated);item.querySelector('img').sizes=`${Math.ceil(cell.width)}px`;}
      grid.style.height=`${plan.height}px`;grid.dataset.evidenceReady='true';
    }
    function schedule(){if(frame!==null)return;frame=requestAnimationFrame(()=>{timers.delete(frame);frame=null;layout();});timers.add(frame);}
    const observer=new ResizeObserver(schedule);observer.observe(grid);layout();
    const click=event=>{const button=event.target.closest('[data-evidence-more]');if(!button||button.getAttribute('aria-disabled')==='true')return;
      const old=Number(host.dataset.evidenceShown),shown=Math.min(old+(group.initialCount||12),ordered.length);grid.insertAdjacentHTML('beforeend',ordered.slice(old,shown).map(a=>tile(a,prefix)).join(''));host.dataset.evidenceShown=String(shown);layout();host.querySelector('[data-evidence-count]').textContent=ui.count(shown,ordered.length);if(shown===ordered.length){button.textContent=ui.all;button.setAttribute('aria-disabled','true');}
    };
    host.addEventListener('click',click);states.push(()=>{observer.disconnect();host.removeEventListener('click',click);if(frame!==null)cancelAnimationFrame(frame);});
  }
  return ()=>{disposed=true;states.forEach(cleanup=>cleanup());timers.forEach(cancelAnimationFrame);timers.clear();};
}
