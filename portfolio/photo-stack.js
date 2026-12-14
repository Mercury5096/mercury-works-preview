import {renderPhotoCollections} from './photo-collections.js';
import {escapeHTML as e} from './model.js';
const angles=[-9,6,-4,10,-7,3];
const ui={zh:{open:'展開照片',close:'收回照片',prev:'上一疊',next:'下一疊',hint:'點擊照片堆展開；展開後點圖可放大。'},en:{open:'Expand photos',close:'Stack photos',prev:'Previous stack',next:'Next stack',hint:'Click the stack to expand; click a photo to enlarge.'}};
function cards(assets,prefix){return assets.map((a,i)=>`<figure class="ps-card" data-ps-card style="--ps-angle:${angles[i]}deg"><button type="button" data-evidence-lightbox="${e(a.id)}" data-evidence-group="${e(prefix)}" aria-label="${e(a.alt)}"><img src="${e(a.thumb)}" width="${a.width}" height="${a.height}" loading="lazy" decoding="async" alt="${e(a.alt)}"></button><figcaption>${e(a.caption||a.alt)}${a.credit?`<span>${e(a.credit)}</span>`:''}</figcaption></figure>`).join('');}
const enStackTitles={
  portraits:'Portraits & On-Site Records',
  planning:'Planning & Design Development',
  interaction:'Interactive Sketches, UI & Props',
  characters:'Characters & NPC Design',
  world:'Story, Scenes & Level Concepts',
  'food-illustrations':'Food Illustrations',
  'awards-2022':'2022 | Awards & Co-Authors',
  'awards-2023':'2023 | Awards & Co-Authors',
  'awards-2024':'2024 | Awards & Co-Authors'
};
export function renderPhotoStack(g,prefix,locale){
  if(g.collections?.length&&g.collectionDisplay!=='stack')return renderPhotoCollections(g,prefix,locale);
  const en=locale==='en',t=ui[en?'en':'zh'];
  const l=en?(g.locales?.en||{title:enStackTitles[g.id]||'Original Work Stack',description:''}):(g.locales?.zh||{title:'原始作品檔案',description:''});
  return `<section class="ae-gallery ps-gallery" data-photo-stack="${e(prefix)}" data-ps-page="0" data-ps-open="false" aria-labelledby="${prefix}-title"><header class="ae-heading"><h3 id="${prefix}-title">${e(l.title)}</h3>${l.description?`<p>${e(l.description)}</p>`:''}<p>${e(t.hint)}</p></header><div class="ps-controls"><button type="button" data-ps-toggle aria-expanded="false" aria-controls="${prefix}-grid">${t.open}</button><div><button type="button" data-ps-prev>${t.prev}</button><span data-ps-count role="status" aria-live="polite"></span><button type="button" data-ps-next>${t.next}</button></div></div><div class="ps-stage" id="${prefix}-grid">${cards(g.assets.slice(0,6),prefix)}</div></section>`;
}
export function bindPhotoStacks(root,c){const cleanups=[],isEn=c?.locale==='en'||root.dataset?.caseLocale==='en'||document.documentElement.lang.startsWith('en'),t=ui[isEn?'en':'zh'];
 for(const g of c.evidenceGalleries||[]){if(g.presentation!=='stack-grid'||(g.collections?.length&&g.collectionDisplay!=='stack'))continue;const prefix=`ae-${c.id.toLowerCase()}-${g.id}`,host=[...root.querySelectorAll('[data-photo-stack]')].find(n=>n.dataset.photoStack===prefix);if(!host)continue;
  const stage=host.querySelector('.ps-stage'),toggle=host.querySelector('[data-ps-toggle]'),reduce=matchMedia('(prefers-reduced-motion:reduce)');let animations=[],disposed=false,raf=null;
  const stop=()=>{animations.forEach(a=>a.cancel());animations=[];};
  function position(){if(disposed||!stage.getBoundingClientRect().width)return;stop();const rect=stage.getBoundingClientRect(),open=host.dataset.psOpen==='true';for(const [i,card] of [...stage.children].entries()){const dx=(rect.width-card.offsetWidth)/2-card.offsetLeft+(i-2.5)*3,dy=(stage.clientHeight-card.offsetHeight)/2-card.offsetTop+(i-2.5)*2;card.style.transform=open?'none':`translate(${dx}px,${dy}px) rotate(${angles[i]}deg)`;card.style.zIndex=open?'auto':String(i+1);card.querySelector('button').tabIndex=open?0:-1;}
   toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?t.close:t.open;
  }
  function setOpen(open,animate=true){const was=host.dataset.psOpen==='true',before=[...stage.children].map(n=>getComputedStyle(n).transform);stop();host.dataset.psOpen=String(open);position();if(animate&&!reduce.matches&&was!==open){for(const [i,card] of [...stage.children].entries()){animations.push(card.animate([{transform:before[i]},{transform:card.style.transform}],{duration:700,delay:i*40,easing:'cubic-bezier(.45,0,.25,1)',fill:'backwards'}));}}
  }
  function page(index){stop();host.dataset.psPage=String(index);stage.innerHTML=cards(g.assets.slice(index*6,index*6+6),prefix);const count=Math.ceil(g.assets.length/6);host.querySelector('[data-ps-count]').textContent=`${index+1} / ${count} · ${g.assets.length} ${isEn?'images':'張'}`;host.querySelector('[data-ps-prev]').disabled=index===0;host.querySelector('[data-ps-next]').disabled=index===count-1;position();}
  const click=event=>{if(event.target.closest('[data-ps-toggle]'))setOpen(host.dataset.psOpen!=='true');else if(event.target.closest('[data-ps-prev]'))page(Number(host.dataset.psPage)-1);else if(event.target.closest('[data-ps-next]'))page(Number(host.dataset.psPage)+1);else if(event.target.closest('.ps-stage')&&host.dataset.psOpen!=='true'){event.preventDefault();event.stopPropagation();setOpen(true);}};
  const key=event=>{if(event.key==='Escape'&&host.dataset.psOpen==='true'){event.preventDefault();event.stopPropagation();setOpen(false);toggle.focus({preventScroll:true});}};
  const resize=new ResizeObserver(()=>{if(raf!==null)cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{raf=null;position();});});resize.observe(stage);host.addEventListener('click',click);host.addEventListener('keydown',key);const motion=()=>position();reduce.addEventListener('change',motion);page(Number(host.dataset.psPage)||0);
  cleanups.push(()=>{disposed=true;stop();resize.disconnect();if(raf!==null)cancelAnimationFrame(raf);host.removeEventListener('click',click);host.removeEventListener('keydown',key);reduce.removeEventListener('change',motion);});
 }return ()=>cleanups.forEach(fn=>fn());
}
