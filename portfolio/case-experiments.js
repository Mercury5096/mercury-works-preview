import {renderProjectArchive,bindProjectArchive} from './project-archive.js';
import {bindGemDock} from './gem-dock.js';
import {bindCaseStickers} from './case-stickers.js';
const initial=typeof location==='undefined'?new URLSearchParams():new URLSearchParams(location.search);
// Mercury approved both upgrades; explicit zero parameters retain the comparison path.
const defaults={archive:initial.get('archive')!=='0',gem:initial.get('gem')!=='0'},choices=new Map();
export function bindCaseExperiments(root,c){
  if(!c.review||!c.primaryUnits)return {dispose(){},onLens(){}};
  const dock=bindGemDock(root.querySelector('[data-gem-signature]')),stickers=bindCaseStickers(root,c);
  const panel=root.querySelector('#pf-panel-behind'),original=panel?.querySelector(':scope>.pf-narrative');
  if(!panel||!original)return {dispose(){stickers.dispose();dock.dispose();},onLens(){}};
  const choice=choices.get(c.id)||{...defaults};choices.set(c.id,choice);
  const en=c.locale==='en',tools=document.createElement('div');tools.className='mw-reading-tools';tools.innerHTML=en?'<button type="button" data-archive-read-all>Open All Files · Read in Full ↗</button><button type="button" data-reading-mode="archive" hidden>Back to Project Files ↗</button>':'<button type="button" data-archive-read-all>展開全部檔案 · 完整閱讀 ↗</button><button type="button" data-reading-mode="archive" hidden>返回專案檔案 ↗</button>';
  panel.prepend(tools);const host=document.createElement('div');host.dataset.archiveHost='';host.hidden=true;original.after(host);
  let archive=null;
  function syncURL(){const url=new URL(location.href);if(choice.archive)url.searchParams.delete('archive');else url.searchParams.set('archive','0');if(choice.gem)url.searchParams.delete('gem');else url.searchParams.set('gem','0');history.replaceState(history.state,'',url);}
  function render(){
    if(choice.archive&&!archive){host.innerHTML=renderProjectArchive(c,{includeOverview:false,locale:c.locale||'zh'});archive=bindProjectArchive(host);}
    original.hidden=choice.archive;host.hidden=!choice.archive;dock.enable(choice.gem);tools.querySelector('[data-archive-read-all]').hidden=!choice.archive;tools.querySelector('[data-reading-mode="archive"]').hidden=choice.archive;if(!choice.archive)archive?.pause();syncURL();
  }
  function click(event){if(event.target.closest('[data-reading-mode="archive"]')){choice.archive=true;render();tools.querySelector('[data-archive-read-all]').focus({preventScroll:true});}else if(event.target.closest('[data-archive-read-all]')){choice.archive=false;render();tools.querySelector('[data-reading-mode="archive"]').focus({preventScroll:true});}}
  panel.addEventListener('click',click);render();
  return {refresh(){if(archive){archive.dispose();archive=null;host.innerHTML='';}render();},onLens(){if(panel.hidden)archive?.pause();syncURL();},dispose(){stickers.dispose();archive?.dispose();dock.dispose();panel.removeEventListener('click',click);original.hidden=false;tools.remove();host.remove();}};
}
