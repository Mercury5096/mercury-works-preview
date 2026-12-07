import {escapeHTML as e} from './model.js';
import {renderNarrative} from './case-narrative.js';

const acceptedFiles=[
  ['roles','個人權責','Role & Responsibility'],
  ['flow','製作流程','Production Workflow'],
  ['decision','營運決策','Strategic Decisions'],
  ['collaboration','團隊分工','Team & Collaboration'],
  ['resources','資源管理','Resource Management'],
  ['boundaries','成果實證','Delivery & Evidence']
];
const englishSubtitles=Object.fromEntries(acceptedFiles.map(([type,,en])=>[type,en]));

const labels={
  zh:{
    roles:'個人權責',
    collaboration:'團隊分工',
    deliverables:'核心交付物',
    completion:'成果與完成狀態',
    boundaries:'權責範圍',
    heading:'打開一份，看看作品如何完成。',
    instruction:'選一張索引，閱讀你感興趣的製作細節。',
    previous:'上一張檔案',
    next:'下一張檔案',
    expandAll:'展開全部檔案',
    collapseAll:'收合為索引抽屜',
    metricsTitle:'製作規模與交付',
    empty:'空置',
    footer:n=>`${n} 份檔案，同一個作品。`,
    aria:'專案檔案'
  },
  en:{
    roles:'Role & Responsibilities',
    collaboration:'Team & Collaboration',
    deliverables:'Key Deliverables',
    completion:'Outcomes & Completion',
    boundaries:'Scope & Attribution',
    heading:'Open a file to see how the work came together.',
    instruction:'Choose an index tab to explore the details that interest you.',
    previous:'Previous file',
    next:'Next file',
    expandAll:'Expand All Files',
    collapseAll:'Back to Drawer',
    metricsTitle:'Scale & Deliverables',
    empty:'Reserved',
    footer:n=>`${n} files. One body of work.`,
    aria:'Project archive'
  }
};

function renderMetricsStrip(c,locale){
  if(!Array.isArray(c.metrics)||!c.metrics.length)return '';
  const en=locale==='en',t=labels[en?'en':'zh'];
  return `<section class="pa-metrics-strip" aria-label="${e(t.metricsTitle)}">
    <p class="pf-kicker">KEY METRICS</p>
    <div class="pa-metrics-grid" role="list">${c.metrics.map(m=>`<article class="pa-metric-card" role="listitem">
      <div class="pa-metric-value">${e(m.value||'')}</div>
      <h3 class="pa-metric-label">${e(m.label||'')}</h3>
      ${m.detail?`<p class="pa-metric-detail">${e(m.detail)}</p>`:''}
    </article>`).join('')}</div>
  </section>`;
}

export function renderProjectArchive(c,{includeOverview=true,locale=c.locale||'zh'}={}){
  const en=locale==='en',t=labels[en?'en':'zh'];
  const blocks=Array.isArray(c.narrative?.blocks)?c.narrative.blocks:[];
  if(blocks.length){
    const accepted=c.id==='MW-001';
    const renderBlocks=list=>renderNarrative({blocks:list},locale).replaceAll('id="behind-',accepted?'id="archive-behind-':`id="archive-${c.id.toLowerCase()}-`);
    const overview=blocks.filter(b=>b.type==='outcomes');
    const files=accepted
      ?acceptedFiles.filter(([type])=>blocks.some(b=>b.type===type)).map(([type,zhTitle,enTitle])=>[type,en?enTitle:zhTitle,enTitle,blocks.filter(b=>b.type===type)])
      :blocks.filter(b=>b.type!=='outcomes'&&(b.intro||b.items?.length)).map(b=>[`${c.id.toLowerCase()}-${b.id}`,b.title||(b.type==='resources'?(en?'Resource Management':'資源管理'):(en?'Scope & Notes':'作品說明')),englishSubtitles[b.type]||'',[b]]);
    const overviewHTML=includeOverview&&overview.length?`<div class="pa-overview">${renderBlocks(overview)}</div>`:'';
    if(!files.length)return overviewHTML;
    const total=String(files.length).padStart(2,'0');
    const emptyTabs=Array.from({length:Math.max(0,6-files.length)},(_,i)=>{const slot=files.length+i;return `<div class="pa-index pa-index--empty" style="--file:${slot};--tab-stagger:${slot%3}" aria-hidden="true"><small>FILE ${String(slot+1).padStart(2,'0')}</small><span>${t.empty}</span></div>`;}).join('');
    return `${overviewHTML}<section class="pa-archive" aria-label="${e(c.id)} ${t.aria}" data-project-archive data-expanded="false" data-locale="${en?'en':'zh'}"${accepted?'':` style="--archive-files:${Math.max(6,files.length)}"`}>
      <header class="pa-heading">
        <div><p class="pf-kicker">PROJECT ARCHIVE</p><h2>${t.heading}</h2></div>
        <div class="pa-controls">
          <button type="button" class="pa-expand-btn" data-archive-expand aria-pressed="false">${e(t.expandAll)}</button>
          <div class="pa-nav-group">
            <button type="button" data-archive-prev aria-label="${t.previous}">←</button>
            <span data-archive-count aria-live="polite" aria-atomic="true">01 / ${total}</span>
            <button type="button" data-archive-next aria-label="${t.next}">→</button>
          </div>
        </div>
      </header>
      <p class="pa-instruction">${t.instruction}</p>
      <div class="pa-object"><div class="pa-backboard" aria-hidden="true"></div>
        <div class="pa-indexes" role="group" aria-label="${files.length} ${en?'project files':'張專案檔案索引'}">${files.map(([type,title],i)=>`<button type="button" class="pa-index" style="--file:${i};--tab-stagger:${i%3}" data-archive-index="${i}" aria-controls="pa-file-${e(type)}" aria-pressed="${i===0}"><small>FILE ${String(i+1).padStart(2,'0')}</small><span>${e(title)}</span></button>`).join('')}${emptyTabs}</div>
        <div class="pa-paper-slot">${files.map(([type,title,enSub,content],i)=>`<section class="pa-paper" id="pa-file-${e(type)}" role="region" aria-labelledby="pa-title-${e(type)}" data-archive-panel="${i}" ${i?'hidden':''}><header class="pa-file-heading"><span id="pa-title-${e(type)}">FILE ${String(i+1).padStart(2,'0')} ／ ${e(title)}</span><small>${e(enSub)}</small></header>${renderBlocks(content)}</section>`).join('')}</div>
        <div class="pa-side pa-side-left" aria-hidden="true"></div><div class="pa-side pa-side-right" aria-hidden="true"></div>
        <div class="pa-front" aria-hidden="true"><div class="pa-nameplate"><span>PROJECT ARCHIVE</span><small>${e(c.id)}</small></div><div class="pa-handle"></div><span class="pa-front-note">CREATIVE WORK, ON FILE.</span></div>
      </div><footer class="pa-footer"><span>${t.footer(files.length)}</span></footer>
    </section>`;
  }

  const candidates=[
    ['roles',t.roles,'Role & Responsibilities',c.role],
    ['collaboration',t.collaboration,'Team & Collaboration',c.credits],
    ['deliverables',t.deliverables,'Key Deliverables',c.deliverable],
    ['completion',t.completion,'Outcomes & Completion',c.status],
    ['boundaries',t.boundaries,'Scope & Attribution',c.boundaries]
  ];
  const files=candidates.filter(item=>typeof item[3]==='string'&&item[3].trim());
  const metricsHTML=includeOverview?renderMetricsStrip(c,locale):'';
  if(!files.length)return metricsHTML;
  const total=String(files.length).padStart(2,'0');
  const emptyTabs=Array.from({length:Math.max(0,6-files.length)},(_,i)=>{const slot=files.length+i;return `<div class="pa-index pa-index--empty" style="--file:${slot};--tab-stagger:${slot%3}" aria-hidden="true"><small>FILE ${String(slot+1).padStart(2,'0')}</small><span>${t.empty}</span></div>`;}).join('');
  return `${metricsHTML}<section class="pa-archive" aria-label="${e(c.id)} ${t.aria}" data-project-archive data-expanded="false" data-locale="${en?'en':'zh'}" style="--archive-files:${Math.max(6,files.length)}">
    <header class="pa-heading">
      <div><p class="pf-kicker">PROJECT ARCHIVE</p><h2>${t.heading}</h2></div>
      <div class="pa-controls">
        <button type="button" class="pa-expand-btn" data-archive-expand aria-pressed="false">${e(t.expandAll)}</button>
        <div class="pa-nav-group">
          <button type="button" data-archive-prev aria-label="${t.previous}">←</button>
          <span data-archive-count aria-live="polite" aria-atomic="true">01 / ${total}</span>
          <button type="button" data-archive-next aria-label="${t.next}">→</button>
        </div>
      </div>
    </header>
    <p class="pa-instruction">${t.instruction}</p>
    <div class="pa-object"><div class="pa-backboard" aria-hidden="true"></div>
      <div class="pa-indexes" role="group" aria-label="${files.length} ${en?'project files':'張專案檔案索引'}">${files.map(([type,title],i)=>`<button type="button" class="pa-index" style="--file:${i};--tab-stagger:${i%3}" data-archive-index="${i}" aria-controls="pa-file-${e(type)}" aria-pressed="${i===0}"><small>FILE ${String(i+1).padStart(2,'0')}</small><span>${e(title)}</span></button>`).join('')}${emptyTabs}</div>
      <div class="pa-paper-slot">${files.map(([type,title,enTitle,value],i)=>`<section class="pa-paper" id="pa-file-${e(type)}" role="region" aria-labelledby="pa-title-${e(type)}" data-archive-panel="${i}" ${i?'hidden':''}><header class="pa-file-heading"><span id="pa-title-${e(type)}">FILE ${String(i+1).padStart(2,'0')} / ${e(title)}</span><small>${e(en?enTitle:title)}</small></header><div class="pa-canonical-copy"><p>${e(value)}</p></div></section>`).join('')}</div>
      <div class="pa-side pa-side-left" aria-hidden="true"></div><div class="pa-side pa-side-right" aria-hidden="true"></div>
      <div class="pa-front" aria-hidden="true"><div class="pa-nameplate"><span>PROJECT ARCHIVE</span><small>${e(c.id)}</small></div><div class="pa-handle"></div><span class="pa-front-note">CREATIVE WORK, ON FILE.</span></div>
    </div><footer class="pa-footer"><span>${t.footer(files.length)}</span></footer>
  </section>`;
}

export function bindProjectArchive(host){
  const archive=host.querySelector('[data-project-archive]'),panels=[...host.querySelectorAll('[data-archive-panel]')],tabs=[...host.querySelectorAll('[data-archive-index]')],slot=host.querySelector('.pa-paper-slot');
  if(!archive||!panels.length)return {pause(){},dispose(){}};
  const total=panels.length,media=matchMedia('(prefers-reduced-motion: reduce)'),compact=matchMedia('(max-width: 767px), (pointer: coarse)'),animations=new Map();
  const locale=archive.dataset.locale==='en'?'en':'zh',t=labels[locale];
  const expandBtn=archive.querySelector('[data-archive-expand]'),prevBtn=archive.querySelector('[data-archive-prev]'),nextBtn=archive.querySelector('[data-archive-next]');
  let current=0,desired=0,sequence=0,disposed=false,entered=false,expanded=false;
  const reduced=()=>media.matches||document.documentElement.classList.contains('reduce-motion');
  function clear(){for(const finish of [...animations.values()])finish();archive.dataset.switching='false';}
  function animate(node,frames,options){return new Promise(resolve=>{const a=node.animate(frames,options);let done=false;const timer=setTimeout(finish,(options.duration||0)+(options.delay||0)+160);function finish(){if(done)return;done=true;clearTimeout(timer);animations.delete(a);a.cancel();resolve();}animations.set(a,finish);a.finished.then(finish,finish);});}
  function show(index){
    current=index;
    panels.forEach((p,i)=>{p.hidden=expanded?false:(i!==index);});
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const countEl=archive.querySelector('[data-archive-count]');
    if(countEl)countEl.textContent=expanded?`${String(total).padStart(2,'0')} / ${String(total).padStart(2,'0')}`:`${String(index+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}`;
    archive.dataset.current=String(index);
  }
  function setExpanded(next){
    expanded=Boolean(next);
    ++sequence;clear();
    archive.dataset.expanded=String(expanded);
    if(expandBtn){
      expandBtn.setAttribute('aria-pressed',String(expanded));
      expandBtn.textContent=expanded?t.collapseAll:t.expandAll;
    }
    if(prevBtn)prevBtn.disabled=expanded;
    if(nextBtn)nextBtn.disabled=expanded;
    show(desired);
  }
  async function select(index){
    if(expanded)setExpanded(false);
    desired=(index+total)%total;const target=desired,token=++sequence;clear();
    if(target===current){show(current);return;}
    if(reduced()||compact.matches){archive.dataset.compact=String(compact.matches);show(target);return;}
    archive.dataset.switching='true';archive.dataset.compact=String(compact.matches);const oldHeight=slot.getBoundingClientRect().height,narrow=compact.matches;
    await animate(panels[current],[{transform:'translateY(0) scale(1)',opacity:1},{transform:`translateY(${narrow?18:46}px) scale(.985)`,opacity:.25}],{duration:narrow?160:220,easing:'cubic-bezier(.55,0,.8,.3)',fill:'both'});
    if(disposed||token!==sequence)return;
    show(target);const newHeight=slot.getBoundingClientRect().height;
    await Promise.all([...(narrow?[]:[animate(slot,[{height:`${oldHeight}px`},{height:`${newHeight}px`}],{duration:460,easing:'cubic-bezier(.22,.75,.28,1)',fill:'both'})]),animate(panels[target],[{transform:`translateY(${narrow?24:54}px) scale(.985)`,opacity:.35},{transform:'translateY(-3px) scale(1)',opacity:1,offset:.82},{transform:'translateY(0) scale(1)',opacity:1}],{duration:narrow?340:460,easing:'cubic-bezier(.2,.7,.25,1)',fill:'both'})]);
    if(!disposed&&token===sequence)archive.dataset.switching='false';
  }
  function click(event){
    if(event.target.closest('[data-archive-expand]')){setExpanded(!expanded);return;}
    const tab=event.target.closest('[data-archive-index]');
    if(tab)select(Number(tab.dataset.archiveIndex));
    else if(event.target.closest('[data-archive-prev]'))select(desired-1);
    else if(event.target.closest('[data-archive-next]'))select(desired+1);
  }
  function key(event){const tab=event.target.closest('[data-archive-index]');if(!tab||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;event.preventDefault();event.stopPropagation();const index=Number(tab.dataset.archiveIndex),next=event.key==='Home'?0:event.key==='End'?total-1:(index+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)+total)%total;tabs[next].focus({preventScroll:true});select(next);}
  function preference(){archive.dataset.compact=String(compact.matches);if(reduced()||compact.matches){++sequence;clear();show(desired);}}
  const observer=new IntersectionObserver(entries=>{if(entered||!entries.some(x=>x.isIntersecting))return;entered=true;archive.dataset.entered='true';if(!reduced()&&!compact.matches&&!expanded){animate(archive,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'cubic-bezier(.2,.7,.25,1)'});tabs.forEach((tab,i)=>animate(tab,[{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:300,delay:i*70,fill:'both',easing:'ease-out'}));animate(panels[current],[{opacity:.4,transform:'translateY(40px)'},{opacity:1,transform:'translateY(0)'}],{duration:620,delay:140,fill:'both',easing:'cubic-bezier(.2,.75,.25,1)'});}observer.disconnect();});
  observer.observe(archive);archive.dataset.compact=String(compact.matches);archive.dataset.switching='false';
  archive.addEventListener('click',click);archive.addEventListener('keydown',key);media.addEventListener('change',preference);compact.addEventListener('change',preference);
  const classObserver=new MutationObserver(preference);classObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});show(0);
  return {restore(index){++sequence;clear();desired=(index+total)%total;show(desired);entered=true;observer.disconnect();},pause(){++sequence;clear();show(desired);},dispose(){disposed=true;++sequence;clear();observer.disconnect();classObserver.disconnect();media.removeEventListener('change',preference);compact.removeEventListener('change',preference);archive.removeEventListener('click',click);archive.removeEventListener('keydown',key);}};
}
