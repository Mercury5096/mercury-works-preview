import {escapeHTML as e,renderInlineMarkdown as md,stripMarkdownInline,localizedCaseURL,worksReturnURL} from './model.js';
import {filterAndOrderCases} from './constellation.js';

export function computeCaseSequence(cases=[],currentId,selectedUnits=[]){
  const valid=cases.filter(c=>c&&c.id&&c.id!=='MW-019');
  const cleanUnits=[...new Set((selectedUnits||[]).filter(Boolean))];
  let effectiveUnits=cleanUnits;
  let ordered=filterAndOrderCases(valid,new Set(cleanUnits));
  let index=ordered.findIndex(c=>c.id===currentId);
  if(index===-1&&cleanUnits.length>0){
    effectiveUnits=[];
    ordered=filterAndOrderCases(valid,new Set());
    index=ordered.findIndex(c=>c.id===currentId);
  }
  const prev=index>0?ordered[index-1]:null;
  const next=index>=0&&index<ordered.length-1?ordered[index+1]:null;
  return {ordered,index,prev,next,effectiveUnits};
}

export function renderCaseSeqNav({cases=[],currentId,selectedUnits=[],locale='zh',base='/',enPath=false}={}){
  if(!cases.length||!currentId)return '';
  const en=locale==='en';
  const useEnPath=en&&enPath;
  const {prev,next,effectiveUnits}=computeCaseSequence(cases,currentId,selectedUnits);
  const navAria=en?'Case study navigation':'案例連續導覽';
  const prevLabel=en?'Previous Project':'上一個案例';
  const nextLabel=en?'Next Project':'下一個案例';
  const backLabel=en?'Back to Works':'返回作品列表';
  const backHref=worksReturnURL(base,{locale:en?'en':'zh',selectedUnits,enPath:useEnPath});
  const single=!prev&&!next;

  const prevSlot=prev
    ?`<a class="pf-seq-link pf-seq-link--prev" data-seq-prev="${e(prev.id)}" data-seq-case="${e(prev.id)}" href="${e(localizedCaseURL(prev.id,'showcase',base,{locale:en?'en':'zh',selectedUnits:effectiveUnits,from:prev.id,enPath:useEnPath}))}" aria-label="${e(prevLabel)}: ${e(prev.id)} ${e(stripMarkdownInline(prev.title))}"><span class="pf-seq-kicker"><span class="pf-seq-arrow" aria-hidden="true">←</span><span>${e(prevLabel)}</span></span><span class="pf-seq-meta"><span class="pf-seq-id">${e(prev.id)}</span><span class="pf-seq-title">${md(prev.title)}</span></span></a>`
    :(single?'':'<div class="pf-seq-spacer" aria-hidden="true"></div>');

  const nextSlot=next
    ?`<a class="pf-seq-link pf-seq-link--next" data-seq-next="${e(next.id)}" data-seq-case="${e(next.id)}" href="${e(localizedCaseURL(next.id,'showcase',base,{locale:en?'en':'zh',selectedUnits:effectiveUnits,from:next.id,enPath:useEnPath}))}" aria-label="${e(nextLabel)}: ${e(next.id)} ${e(stripMarkdownInline(next.title))}"><span class="pf-seq-kicker"><span>${e(nextLabel)}</span><span class="pf-seq-arrow" aria-hidden="true">→</span></span><span class="pf-seq-meta"><span class="pf-seq-id">${e(next.id)}</span><span class="pf-seq-title">${md(next.title)}</span></span></a>`
    :(single?'':'<div class="pf-seq-spacer" aria-hidden="true"></div>');

  return `<nav class="pf-seq-nav${single?' pf-seq-nav--single':''}" data-case-seq-nav data-seq-locale="${en?'en':'zh'}" aria-label="${e(navAria)}">${prevSlot}<a class="pf-seq-back" data-seq-return-works href="${e(backHref)}">${e(backLabel)}</a>${nextSlot}</nav>`;
}
