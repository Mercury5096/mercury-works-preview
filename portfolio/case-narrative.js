import {escapeHTML as e,renderInlineMarkdown as md} from './model.js';

// Optional editorial modules. No invented fallback text for absent sections.
export const renderParagraphs=text=>String(text||'').split(/\n+/).filter(Boolean).map(p=>`<p>${md(p)}</p>`).join('');
const names={zh:{roles:'個人角色與核心權責',decision:'營運決策',collaboration:'協作分工',flow:'製作流程',outcomes:'製作規模與交付',resources:'資源配置與成本控制',boundaries:'作品說明'},en:{roles:'My Role & Responsibilities',decision:'Operational Decisions',collaboration:'Team & Collaboration',flow:'Production Workflow',outcomes:'Scale & Deliverables',resources:'Resources & Cost Management',boundaries:'Scope & Notes'}};
function items(b){
  if(b.type==='collaboration'&&b.columns)return `<table class="pn-team-table"><thead><tr><th scope="col">${e(b.columns.member)}</th><th scope="col">${e(b.columns.responsibilities)}</th></tr></thead><tbody>${b.items.map(i=>`<tr><th scope="row">${md(i.label)}</th><td>${md(i.text)}</td></tr>`).join('')}</tbody></table>`;
  if(b.type==='collaboration')return `<dl class="pn-roster">${b.items.map(i=>`<div><dt>${md(i.label)}</dt><dd>${md(i.text)}</dd></div>`).join('')}</dl>`;
  if(b.type==='flow'||b.type==='decision')return `<ol class="pn-items">${b.items.map((i,index)=>`<li class="pn-item"><span class="pn-marker" aria-hidden="true">${b.type==='flow'?String(index+1).padStart(2,'0'):String.fromCharCode(65+index)}</span><div><h3>${md(i.label)}</h3>${renderParagraphs(i.text)}</div></li>`).join('')}</ol>`;
  return `<div class="pn-items">${b.items.map(i=>`<div class="pn-item">${i.value?`<strong class="pn-value">${e(i.value)}</strong>`:''}<h3>${md(i.label)}</h3>${renderParagraphs(i.text)}</div>`).join('')}</div>`;
}
export function renderNarrative(n,locale='zh'){
  const sectionNames=names[locale==='en'?'en':'zh'];
  return `<div class="pf-narrative">${n.blocks.map(b=>`<section class="pn-section pn-${e(b.type)}" id="behind-${e(b.id)}" data-narrative-block="${e(b.type)}"><header><p class="pf-kicker">${sectionNames[b.type]}</p>${b.title?`<h2>${md(b.title)}</h2>`:''}${renderParagraphs(b.intro)}</header>${items(b)}</section>`).join('')}</div>`;
}
