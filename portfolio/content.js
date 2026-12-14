import {escapeHTML as e,renderInlineMarkdown as md,units,caseURL} from './model.js';
import {getLocale} from './i18n.js';
import {renderGemFingerprint} from './gem-fingerprint.js';
import {renderNarrative,renderParagraphs} from './case-narrative.js';
import {renderStackFanGroups} from './stack-fan.js';
import {renderEvidenceGalleries} from './evidence-gallery.js';
import {renderInteractiveEmbeds} from './interactive-embeds.js';
import {renderCaseDownloads} from './case-downloads.js';
import {renderPresentationFooter} from './presentation-footer.js';
import {renderProjectArchive} from './project-archive.js';
export function renderSignature(c,locale){
  if(c.primaryUnits?.length||c.units?.length)return renderGemFingerprint({...c,locale});
  const ui=getLocale(locale);
  const points=['90,10 90,80 29,45','90,10 151,45 90,80','151,45 151,115 90,80','151,115 90,150 90,80','90,150 29,115 90,80','29,115 29,45 90,80'];
  return `<section class="pf-signature" aria-label="${locale==='en'?'Capability Signature':'能力指紋'}"><div><p class="pf-kicker">CAPABILITY SIGNATURE</p><p>${e(ui.facetLead)}</p><small>${e(ui.facetHint)}</small></div><div class="pf-gem"><svg viewBox="0 0 180 160" aria-hidden="true">${units.map((u,i)=>`<polygon points="${points[i]}" class="${c.units[0]===u.id?'primary':c.units.includes(u.id)?'secondary':'unmarked'}"/>`).join('')}</svg><div class="pf-facets">${units.map((u,i)=>`<button type="button" data-facet="${u.id}" style="--facet:${i}" aria-label="${e(locale==='en'?u.en:u.zh)}${locale==='en'?', ':'，'}${e(c.units[0]===u.id?ui.primary:c.units.includes(u.id)?ui.secondary:ui.inactive)}" aria-pressed="false">${i+1}</button>`).join('')}</div></div><p class="pf-facet-description" aria-live="polite">${e(ui.facetNote)}</p></section>`;
}
function figure(a,locale='zh'){const ui=getLocale(locale),concept=a.nature==='concept'?'<span class="pf-concept-badge">Concept Presentation</span>':'';return `<figure class="pf-figure" id="asset-${e(a.id)}"><button class="pf-image-button" type="button" data-lightbox="${e(a.id)}" aria-label="${e(ui.zoomImage)} ${e(a.alt)}"><img src="${e(a.src)}" width="${a.width}" height="${a.height}" loading="lazy" decoding="async" alt="${e(a.alt)}" style="max-width:${a.width*1.25}px"></button>${a.caption||a.credit||concept?`<figcaption>${concept}${e(a.caption)}${a.credit?`<span>${e(a.credit)}</span>`:''}</figcaption>`:''}</figure>`;}
export function renderShowcase(c,locale='zh'){
  const ui=getLocale(locale);
  const groups=c.groups?.filter(g=>g.assetIds.length)||[];
  const assigned=new Set(groups.flatMap(g=>g.assetIds));
  const groupHTML=c.showcase?.type==='stack-fan'?renderStackFanGroups(c,groups,locale):groups.map(g=>`${g.title?`<h3 class="pf-media-group-title">${e(g.title)}</h3>`:''}<div class="pf-media-group pf-module-${e(g.module)}" data-group="${e(g.id)}" data-ratio="${e(g.ratio)}">${g.assetIds.map(id=>c.assets.find(a=>a.id===id)).filter(Boolean).map(a=>figure(a,locale)).join('')}</div>`).join('');
  const images=c.assets.filter(a=>!assigned.has(a.id));
  const hero=c.assets.find(a=>a.id===c.hero);
  const videos=(c.videos||[]).map(v=>v.screening?`<section class="pf-screening" aria-labelledby="video-${e(v.id)}-title"><h3 id="video-${e(v.id)}-title">${e(v.title)}</h3><div class="pf-video pf-video--screening" data-video="${e(v.id)}"><button type="button" data-play="${e(v.id)}" aria-label="${e(ui.play)} ${e(v.title)}"><span class="pf-screening-play" aria-hidden="true">▷</span><span class="pf-screening-label">${e(ui.play)} ${e(v.title)}<small>${e(ui.youtubeNote)}</small></span></button></div><a class="pf-screening-fallback" href="https://www.youtube.com/watch?v=${e(v.youtubeId)}" target="_blank" rel="noopener noreferrer">${e(ui.youtubeFallback)}</a></section>`:`<div class="pf-video" data-video="${e(v.id)}"><button type="button" data-play="${e(v.id)}">${v.poster?`<img src="${e(v.poster)}" alt="" loading="lazy">`:''}<span>${e(ui.play)} ${e(v.title)}</span></button></div>`).join('');
  return `<div class="pf-showcase pf-module-${e(c.primaryModule)}" data-module="${e(c.primaryModule)}">${c.narrative?`<div class="pn-showcase-intro">${renderParagraphs(c.showcaseIntro ?? c.narrative.intro)}</div>`:''}${hero?figure(hero,locale):''}${groupHTML}${groups.length&&!images.length?'':`<div class="pf-media-group">${images.filter(a=>a!==hero).map(a=>figure(a,locale)).join('')}</div>`}${renderCaseDownloads(c,locale)}${renderInteractiveEmbeds(c,locale)}${videos}${!c.assets.length&&!videos?`<div class="pf-placeholder"><span>${e(ui.gallery)}</span><p>${e(ui.galleryPending)}</p><small>${e(ui.galleryNote)}</small></div>`:''}${c.links?.length?`<div class="pf-external-links">${c.links.map(l=>`<a href="${e(l.url)}" target="_blank" rel="noopener noreferrer">${e(ui.openPrefix)}${locale==='en'?' ':''}${e(l.label)}<span>${e(l.note||ui.externalNote)}</span></a>`).join('')}</div>`:''}<div data-extension-host></div></div>`;
}
function renderBehind(c,locale='zh'){
  const blocks=c.narrative?.blocks||[];
  const overview=blocks.filter(b=>b.type==='outcomes');
  const overviewHTML=overview.length?`<div class="pa-overview pf-delivery" data-case-delivery>${renderNarrative({blocks:overview},locale)}</div>`:'';
  const archiveIntro=Object.prototype.hasOwnProperty.call(c,'showcaseIntro')?`<div class="pf-narrative"><div class="pn-section">${renderParagraphs(c.narrative?.intro)}${renderParagraphs(c.narrative?.evidenceNote)}</div></div>`:'';
  return `<div class="pf-behind">${archiveIntro}${overviewHTML}${renderEvidenceGalleries(c,{locale,section:'awards'})}${renderProjectArchive(c,{includeOverview:false,locale})}</div>`;
}
function renderHeaderCharacter(c,base){
  const unit=c.stickerUnit||c.primaryUnits?.[0]||c.units?.[0]||'';
  if(c.heroCharacter)return `<img class="pf-unit-sticker" src="${base}assets/characters/${e(c.heroCharacter)}" width="1254" height="1254" alt="" aria-hidden="true" decoding="async">`;
  if(unit)return `<img class="pf-unit-sticker" src="${base}assets/unit-stickers/${e(unit)}.webp" width="1254" height="1254" alt="" aria-hidden="true" decoding="async">`;
  return '';
}
function renderCaseTitle(c){
  const main=`<span class="pf-case-title-main">${md(c.title)}</span>`;
  return c.subtitle?`<span class="pf-case-title-subtitle">${md(c.subtitle)}</span>${main}`:main;
}
export function renderCaseContent(c,{lens='showcase',locale='zh',base='/',seqNavHTML=''}={}){
  const ui=getLocale(locale),english=locale==='en';
  return `<article class="pf-case" data-case-id="${e(c.id)}"${c.review?' data-review="true"':''} data-spacing="${e(c.layout.spacing)}" data-arrangement="${e(c.layout.arrangement)}" data-reading-ratio="${e(c.layout.ratio)}" style="--case-accent:${e(c.layout.accent)}"><header class="pf-case-header">${renderHeaderCharacter(c,base)}<p class="pf-kicker">${e(c.id)} · ${e(c.tier)}</p><h1 tabindex="-1" class="pf-case-title">${renderCaseTitle(c)}</h1>${c.summary?`<p class="pf-summary">${md(c.summary)}</p>`:''}</header><dl class="pf-meta"><div><dt>${ui.role}</dt><dd>${md(c.role)}</dd></div><div><dt>${ui.deliverables}</dt><dd>${md(c.deliverable)}</dd></div><div><dt>${ui.status}</dt><dd>${md(c.status)}</dd></div></dl>${renderSignature(c,locale)}<div class="${c.narrative?'pf-lens-bar pn-lens':'pf-lens-bar'}" role="tablist" aria-label="${e(ui.casePerspective)}">${['showcase','behind'].map(l=>`<button type="button" role="tab" id="pf-tab-${l}" aria-controls="pf-panel-${l}" aria-selected="${l===lens}" tabindex="${l===lens?0:-1}" data-lens="${l}">${c.narrative?`<span>${l==='showcase'?'Showcase':'Behind the Work'}</span>${english?'':`<span class="pn-tab-subtitle">${l==='showcase'?'作品展示':'幕後拆解'}</span>`}`:l==='showcase'?ui.showcase:ui.behind}</button>`).join('')}</div><section role="tabpanel" tabindex="0" aria-labelledby="pf-tab-showcase" id="pf-panel-showcase" ${lens==='showcase'?'':'hidden'}>${renderShowcase(c,locale)}</section><section role="tabpanel" tabindex="0" aria-labelledby="pf-tab-behind" id="pf-panel-behind" ${lens==='behind'?'':'hidden'}>${renderBehind(c,locale)}${renderEvidenceGalleries(c,{locale})}</section>${c.mercurySays?`<aside class="pf-mercury-says"><span>Mercury Says</span><p>${md(c.mercurySays)}</p></aside>`:''}${c.related?.length?`<section class="pf-related"><h3>${e(ui.continueExploring)}</h3>${c.related.map(id=>`<a href="${e(caseURL(id,'showcase',base))}" data-case-link="${e(id)}">${e(id)}</a>`).join('')}</section>`:''}${seqNavHTML}${renderPresentationFooter(locale)}</article>`;
}
