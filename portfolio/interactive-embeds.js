import {escapeHTML as e} from './model.js';
import {canPresentEntry} from './publication-access.js';
const cleanText=(value,en,fallback='')=>en&&/[\u3400-\u9fff]/.test(String(value||''))?fallback:String(value||'');
function safeStudio(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='mercury5096.github.io'&&!u.port&&!u.username&&!u.password&&u.pathname==='/ai-novel-studio-showcase/'&&!u.search&&!u.hash?u.href:null;}catch{return null;}}
function safeGame(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='mercury5096.github.io'&&!u.port&&!u.username&&!u.password&&u.pathname==='/dating-sim-prototype/'&&!u.search&&!u.hash?u.href:null;}catch{return null;}}
function safeProduct(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='good-signal-alpha.mercury5096.chatgpt.site'&&!u.port&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash?u.href:null;}catch{return null;}}
function safeComic(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='mercury5096.github.io'&&!u.port&&!u.username&&!u.password&&u.pathname==='/interactive-comic-hongbao/'&&!u.search&&!u.hash?u.href:null;}catch{return null;}}
function safeSpline(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='my.spline.design'&&!u.port&&!u.username&&!u.password&&/^\/[a-z0-9-]+\/$/i.test(u.pathname)&&!u.search&&!u.hash?u.href:null;}catch{return null;}}
const copy={
  zh:{
    studio:{aria:'AI Novel Studio 互動展示',title:'讓故事，照你的方向生長。',description:'點擊載入公開瀏覽器展示版（與本機 V2 分開）：可試用章節規劃、固定範例候選段落生成，以及編輯後手動採納至正文。免填 API Key，亦請勿輸入金鑰或私人稿件。',action:'開始試用展示',note:'公開展示版 · 免 API Key · 固定示範回應',stop:'結束展示',open:'開啟原網站完整體驗 ↗'},
    game:{aria:'雨停之前遊戲原型',title:'在雨停之前，做出你的選擇。',description:'點擊後才載入可玩測試原型；可在頁內體驗，也可在新分頁開啟原網站。',action:'體驗遊戲',note:'可玩原型 · 點擊後於頁內載入',stop:'結束體驗',open:'開啟原網站遊玩 ↗'},
    site:{aria:'GOOD SIGNAL V1 試用',title:'試用 GOOD SIGNAL',description:'點擊後才載入 V1 Alpha；可在頁內閱讀，也可在新分頁開啟原網站。',action:'開始試用',note:'V1 Alpha · 點擊後於頁內載入',stop:'結束試用',open:'開啟原網站完整試用 ↗'},
    comic:{aria:'互動漫畫作品',title:'進入《紅包》的故事',description:'點擊後才載入互動漫畫；閱讀結束可關閉視窗，也可在新分頁開啟原網站。',action:'開始閱讀',note:'互動漫畫 · 點擊後於頁內載入',stop:'結束閱讀',open:'開啟原網站完整閱讀 ↗'},
    spline:{aria:'3D 互動作品',title:'探索 3D 互動作品',description:'點擊後才載入；切換作品時會結束前一個互動。也可在新分頁開啟原作品。',action:'啟動體驗',note:'Spline · 點擊後於頁內載入',stop:'結束互動',open:'開啟原作品 ↗'}
  },
  en:{
    studio:{aria:'AI Novel Studio interactive showcase',title:'Let Your Story Grow in Your Direction.',description:'Load the public browser demo (separate from Local V2) to try chapter planning, fixed sample passage suggestions, and editing before manual insertion into the manuscript. No API key is required—do not enter API keys or private manuscripts.',action:'Try the Demo',note:'Public browser demo · No API key required · Fixed demo responses',stop:'End Demo',open:'Open the Full Experience ↗'},
    game:{aria:'Before the Rain Stops game prototype',title:'Make Your Choices Before the Rain Stops.',description:'Load the playable test prototype on demand. Try it here or open the original site in a new tab.',action:'Play the Prototype',note:'Playable prototype · Loads inline on selection',stop:'End Session',open:'Play on the Original Site ↗'},
    site:{aria:'GOOD SIGNAL V1 preview',title:'Explore GOOD SIGNAL',description:'Load V1 Alpha on demand. Browse here or open the original site in a new tab.',action:'Try the Preview',note:'V1 Alpha · Loads inline on selection',stop:'End Preview',open:'Open the Original Site ↗'},
    comic:{aria:'Interactive comic',title:'Enter the Story of Red Envelope',description:'Load the interactive comic on demand. Close the reader when finished or open the original site in a new tab.',action:'Read the Comic',note:'Interactive comic · Loads inline on selection',stop:'Close Reader',open:'Read on the Original Site ↗'},
    spline:{aria:'3D interactive works',title:'Explore 3D Interactive Works',description:'Load an experience on demand. Starting another ends the current session; you can also open the original work in a new tab.',action:'Launch Experience',note:'Spline · Loads inline on selection',stop:'End Experience',open:'Open Original Work ↗'}
  }
};
function renderWork(c,v,kind,locale){
  const en=locale==='en',t=copy[en?'en':'zh'][kind],fallbacks={
    studio:'AI Novel Studio Preview',game:'Before the Rain Stops',site:'GOOD SIGNAL',comic:'Red Envelope Interactive Comic',spline:'3D Interactive Work'
  };
  const title=cleanText(v.title,en,fallbacks[kind]),description=cleanText(v.description,en,t.description),credit=cleanText(v.credit,en,'Project collaboration');
  return `<section class="ie-work" data-interactive-work="${e(v.id)}" aria-labelledby="ie-${e(c.id)}-${e(v.id)}"><h3 id="ie-${e(c.id)}-${e(v.id)}">${e(title)}</h3><p>${e(description)}</p><p class="ie-credit">${e(credit)}</p><div class="ie-stage" aria-busy="false"><button type="button" data-load-scene="${e(v.id)}" aria-label="${en?'Launch':'啟動'} ${e(title)}"><span class="ie-symbol" aria-hidden="true">◇</span><span>${t.action}<small>${t.note}</small></span></button></div><footer><p data-scene-status role="status" aria-live="polite">${en?'Not loaded':'互動尚未載入'}</p><button type="button" data-stop-scene="${e(v.id)}" hidden>${t.stop}</button><a href="${e(v.url)}" target="_blank" rel="noopener noreferrer">${t.open}</a></footer></section>`;
}
export function renderInteractiveEmbeds(c,locale='zh'){
  if(!c.interactives?.length)return '';
  const en=locale==='en';
  let kind='spline',header=copy[en?'en':'zh'].spline,valid;
  if(c.id==='MW-022'){kind='studio';header=copy[en?'en':'zh'].studio;valid=v=>v.kind==='studio'&&safeStudio(v.url);}
  else if(c.id==='MW-006'){kind='game';header=copy[en?'en':'zh'].game;valid=v=>v.kind==='game'&&safeGame(v.url);}
  else if(c.id==='MW-021'){kind='site';header=copy[en?'en':'zh'].site;valid=v=>v.kind==='site'&&safeProduct(v.url);}
  else if(c.id==='MW-020'){kind='comic';header=copy[en?'en':'zh'].comic;valid=v=>v.kind==='comic'&&safeComic(v.url);}
  else valid=v=>v.kind==='spline'&&safeSpline(v.url);
  const works=c.interactives.filter(v=>canPresentEntry(c,'interactives',v.id)&&valid(v));
  if(!works.length)return '';
  return `<section class="ie-gallery" aria-label="${header.aria}"><header><p class="pf-kicker">${kind==='studio'?'INTERACTIVE SHOWCASE':kind==='game'?'PLAYABLE PROTOTYPE':kind==='site'?'PRODUCT PROTOTYPE':kind==='comic'?'INTERACTIVE COMIC':'INTERACTIVE WORKS'}</p><h2>${header.title}</h2><p>${header.description}</p></header>${works.map(v=>renderWork(c,v,kind,locale)).join('')}</section>`;
}
export function bindInteractiveEmbeds(root,c){
  if(!c.interactives?.length)return()=>{};
  const states=new Map();let active=null,disposed=false;
  for(const v of c.interactives){
    if(!canPresentEntry(c,'interactives',v.id))continue;
    const url=v.kind==='spline'?safeSpline(v.url):c.id==='MW-020'&&v.kind==='comic'?safeComic(v.url):c.id==='MW-021'&&v.kind==='site'?safeProduct(v.url):c.id==='MW-006'&&v.kind==='game'?safeGame(v.url):c.id==='MW-022'&&v.kind==='studio'?safeStudio(v.url):null;
    const host=[...root.querySelectorAll('[data-interactive-work]')].find(n=>n.dataset.interactiveWork===v.id);
    if(!url||!host)continue;
    states.set(v.id,{host,stage:host.querySelector('.ie-stage'),button:host.querySelector('[data-load-scene]'),stop:host.querySelector('[data-stop-scene]'),status:host.querySelector('[data-scene-status]'),frame:null,v,url});
  }
  function stop(s,focus=false){
    const en=document.documentElement.lang.startsWith('en'),frame=s.frame;s.frame=null;
    if(frame){frame.src='about:blank';frame.replaceWith(s.button);}
    s.stage.setAttribute('aria-busy','false');s.stop.hidden=true;s.status.textContent=en?'Not loaded':'互動尚未載入';
    if(active===s)active=null;if(focus)s.button.focus({preventScroll:true});
  }
  function click(event){
    const start=event.target.closest('[data-load-scene]'),end=event.target.closest('[data-stop-scene]');
    if(end){const s=states.get(end.dataset.stopScene);if(s)stop(s,true);return;}
    if(!start)return;const s=states.get(start.dataset.loadScene);if(!s||s.frame)return;if(active)stop(active);
    const en=document.documentElement.lang.startsWith('en'),frame=document.createElement('iframe');frame.title=cleanText(s.v.title,en,'Interactive project preview');frame.allow='fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.tabIndex=0;s.frame=frame;active=s;
    s.stage.setAttribute('aria-busy','true');s.status.textContent=en?'Opening interactive experience…':'正在開啟互動視窗…';s.stop.hidden=false;
    frame.addEventListener('load',()=>{if(disposed||s.frame!==frame)return;s.stage.setAttribute('aria-busy','false');s.status.textContent=document.documentElement.lang.startsWith('en')?'Experience loaded. If it does not appear, open the original work.':'互動視窗已開啟；若未顯示，可開啟原作品。';},{once:true});
    frame.src=s.url;s.button.replaceWith(frame);frame.focus({preventScroll:true});
  }
  root.addEventListener('click',click);
  return()=>{disposed=true;for(const s of states.values())stop(s);root.removeEventListener('click',click);states.clear();};
}
