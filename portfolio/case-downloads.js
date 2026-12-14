import {escapeHTML as e} from './model.js';
import {canPresentEntry} from './publication-access.js';
const hasCJK=value=>/[\u3400-\u9fff]/.test(String(value||''));
export function renderCaseDownloads(c,locale='zh'){
  if(!c.downloads?.length)return '';
  const en=locale==='en';
  return c.downloads.filter(d=>canPresentEntry(c,'downloads',d.id)).map(d=>{
    const document=d.kind==='document';
    const label=en?(d.labelEn||(hasCJK(d.label)?(document?'Open proposal':'Download the Windows prototype'):d.label)):d.label;
    const instructions=en?(d.instructionsEn||(hasCJK(d.instructions)?'Open the linked file for access details.':d.instructions)):d.instructions;
    const platform=en?(d.platformEn||(hasCJK(d.platform)?'Windows (64-bit)':d.platform)):d.platform;
    return document
      ? `<section class="pf-download pf-download--document" aria-label="${en?'Read the complete proposal':'完整企劃書閱讀'}"><div><p class="pf-kicker">COMPLETE PROPOSAL</p><h3>${en?'Explore the Full Proposal':'深入閱讀完整企劃'}</h3><p>${e(platform)} · PDF ${(d.bytes/1e6).toFixed(1)} MB</p><p class="pf-download-help">${e(instructions)}</p></div><a href="${e(d.href)}" target="_blank" rel="noopener noreferrer" data-document-link>${e(label)} <span aria-hidden="true">↗</span></a></section>`
      : `<section class="pf-download" aria-label="${en?'Playable build download':'遊戲試玩下載'}"><div><p class="pf-kicker">PLAYABLE PROTOTYPE</p><h3>${en?'Download to Play on Your Computer':'下載到電腦試玩'}</h3><p>${e(platform)} · ZIP ${(d.bytes/1e6).toFixed(1)} MB</p><p class="pf-download-help">${e(instructions)}</p></div><a href="${e(d.href)}" download="${e(d.filename)}" data-game-download>${e(label)} <span aria-hidden="true">↓</span></a></section>`;
  }).join('');
}
