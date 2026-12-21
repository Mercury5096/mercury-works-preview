import {createWorldSession} from './world-state.js';
export const worldNames=['WW-01-open.webp','WW-02-guide.webp','WW-03-embrace.webp','WW-Book-closed.webp','WW-Book-open.webp','WW-Elem-01-world.webp','WW-Elem-02-hengdeng.webp','WW-Elem-03-relic.webp'];
export const worldAssets=worldNames.map(n=>'/mercury-works-preview/web-assets/characters/MercuryPic/World-Weaver/'+n);
const copy=[
  {zh:['世界與舞台','《獵影》・東方奇幻世界觀','先創造一個世界，讓故事有地方發生。'],en:['Worlds & stages','Inspired by Lieying','Build a world where stories can unfold.']},
  {zh:['人物與靈魂','《衡燈問世》・衡燈','賦予角色性格、信念，以及必須面對的矛盾。'],en:['Characters & souls','Hengdeng · Character design','Give characters beliefs, personalities, and conflicts to confront.']},
  {zh:['規則與道具','《衡燈問世》・衡杖','每一件道具，都可以藏著推動故事的規則。'],en:['Rules & artifacts','Hengdeng · The Balance Staff','Every artifact can carry a rule that shapes the story.']}
];
export function createWorldTheatre({hero,track,character,image,bounds,measure,stageArt,setPose,reduced,isStage,isActive,requestAction,announce,setAction,locale='zh'}){
  const root=document.createElement('div');root.className='ww-layer';root.id='world-theatre';root.hidden=true;
  root.innerHTML=`    <span class="ww-book" id="ww-book" role="button" tabindex="0" aria-label="喚醒故事書">
      <span class="ww-book-closed ww-book-image"><img decoding="async" data-src="${worldAssets[3]}" alt=""/></span>
      <span class="ww-book-open ww-book-image"><img decoding="async" data-src="${worldAssets[4]}" alt=""/></span>
      <span class="ww-book-spark" aria-hidden="true">✦</span><span class="ww-book-spark spark-two" aria-hidden="true">✧</span>
    </span>
    <div class="ww-elements" role="group" aria-label="探索三個故事元素">
      ${[0,1,2].map(i=>`<button type="button" class="ww-element" data-world-element="${i}" aria-label="${copy[i].zh[0]}" hidden><span class="ww-element-visual"><span class="ww-element-art"><img decoding="async" data-src="${worldAssets[5+i]}" alt=""/></span></span><span class="ww-viewed" aria-hidden="true">✶</span></button>`).join('')}
    </div>
    <div class="ww-dust" aria-hidden="true"></div>
    <section class="ww-card" id="ww-card" role="dialog" aria-modal="false" aria-labelledby="ww-card-title" hidden>
      <button type="button" class="ww-card-close" aria-label="關閉說明卡">×</button>
      <h3 id="ww-card-title"></h3><p class="ww-card-origin"></p><p class="ww-card-copy"></p>
    </section>
    <div class="ww-controls" hidden><button type="button" class="ww-finish">闔書，收藏世界</button></div>
    <div class="ww-ending" hidden><span>Every world begins with a story.</span><small>每一個世界，都始於一個故事。</small></div>`;
  hero.append(root);
  const book=root.querySelector('.ww-book'),closed=book.querySelector('.ww-book-closed'),open=book.querySelector('.ww-book-open');
  const elements=[...root.querySelectorAll('.ww-element')],card=root.querySelector('.ww-card'),controls=root.querySelector('.ww-controls'),ending=root.querySelector('.ww-ending'),dust=root.querySelector('.ww-dust');
  const ghost=document.createElement('img');ghost.className='ww-pose-ghost';ghost.alt='';ghost.hidden=true;ghost.setAttribute('aria-hidden','true');
  character.querySelector('.character-image-box').append(ghost);
  let ready=false,initialReady=false,arrived=false,epoch=0,language=locale==='en'?'en':'zh',lastElement=0;
  const animations=new Set();
  function anim(node,frames,ms,after,easing='cubic-bezier(.22,.61,.36,1)'){
    if(reduced()){Object.assign(node.style,Object.fromEntries(Object.entries(frames.at(-1)).filter(([k])=>k!=='offset')));after?.();return;}
    const token=epoch,a=node.animate(frames,{duration:ms,easing,fill:'both'});animations.add(a);
    a.finished.then(()=>{if(token!==epoch)return;Object.assign(node.style,Object.fromEntries(Object.entries(frames.at(-1)).filter(([k])=>k!=='offset')));a.cancel();animations.delete(a);after?.();}).catch(()=>{});
  }
  function clearAnimations(){++epoch;animations.forEach(a=>a.cancel());animations.clear();dust.replaceChildren();ghost.hidden=true;image.style.opacity='1';}
  function calibrate(wrapper,b){
    const w=b.x1-b.x0+1,h=b.y1-b.y0+1,img=wrapper.querySelector('img');
    wrapper.style.aspectRatio=`${w}/${h}`;img.style.width=`${b.width/w*100}%`;img.style.left=`${-b.x0/w*100}%`;img.style.top=`${-b.y0/w*100}%`;
  }
  function stageBook(){
    if(book.parentNode!==root)root.append(book);
    book.hidden=false;book.classList.remove('is-transit');book.style.opacity='1';book.style.transform='';
  }
  function geometry(){
    const phone=matchMedia('(max-width:700px)').matches,stage=hero.getBoundingClientRect(),actor=track.getBoundingClientRect();
    const floor=hero.clientHeight-(phone?120:106),space=hero.querySelector('.world-space').getBoundingClientRect();
    const busy=isActive()&&session.phase!=='idle',size=busy?(book.classList.contains('is-open')?(phone?128:140):100):88;
    const cx=busy?Math.min(hero.clientWidth-70,actor.left-stage.left+actor.width*.85):space.left-stage.left+space.width/2;
    const cy=busy?floor-78:space.top-stage.top+(phone?56:40);
    return {phone,stage,actor,floor,cx,cy,size};
  }
  function layout(){
    root.hidden=!initialReady||!isStage()||(matchMedia('(max-width:700px)').matches&&!isActive());
    if(root.hidden){controls.hidden=true;return;}
    if(ready&&arrived&&isActive()&&session.phase==='idle'&&!track.classList.contains('is-moving')&&image.dataset.pose!=='WW-01')setPose(16);
    const g=geometry();
    if(book.parentNode===root){book.style.left=`${g.cx-g.size/2}px`;book.style.top=`${g.cy-g.size/2}px`;book.style.width=`${g.size}px`;book.style.height=`${g.size}px`;}
    const xs=g.phone?[70,hero.clientWidth/2,hero.clientWidth-70]:[g.cx-106,g.cx,g.cx+106];
    elements.forEach((node,i)=>{const w=g.phone?72:80;node.style.width=`${w}px`;node.style.height='86px';node.style.left=`${Math.max(12,Math.min(hero.clientWidth-w-12,xs[i]-w/2))}px`;node.style.top=`${g.phone&&!card.hidden&&session.selected!==0&&i===2?g.floor-330:g.floor-(g.phone?(i===1?214:188):(i===1?240:212))-43}px`;});
    positionCard(g);
    controls.style.left=g.phone?'16px':`${Math.max(16,g.actor.left-g.stage.left-40)}px`;controls.style.top=`${g.floor+8}px`;controls.style.width=g.phone?`${hero.clientWidth-32}px`:'280px';
    const endingWidth=Math.min(260,hero.clientWidth-32),endingHeight=ending.getBoundingClientRect().height||48;
    ending.style.width=`${endingWidth}px`;
    ending.style.left=`${Math.max(16,Math.min(hero.clientWidth-endingWidth-16,g.actor.left-g.stage.left+g.actor.width/2-endingWidth/2))}px`;
    // WW-03 is alpha-normalized to 90% of the actor box, with its head at the 10% inset.
    ending.style.top=`${g.actor.top-g.stage.top+g.actor.height*.1-endingHeight-16}px`;
  }
  function positionCard(g=geometry()){
    if(card.hidden||!isActive())return;
    const width=g.phone?Math.min(160,hero.clientWidth*.37):220;
    card.style.width=width+'px';card.dataset.element=String(session.selected??0);
    const h=card.getBoundingClientRect().height;
    const left=g.phone?(session.selected===0?12:hero.clientWidth-width-12):Math.max(16,g.actor.left-g.stage.left-width-20);
    const desired=g.phone?(session.selected===0?g.floor-152:g.floor-252):g.floor-170;
    card.style.left=Math.max(12,Math.min(hero.clientWidth-width-12,left))+'px';
    card.style.top=Math.max(160,Math.min(g.floor-10-h,desired))+'px';
  }
  function bookCenter(){const r=book.getBoundingClientRect(),s=hero.getBoundingClientRect();return {x:r.left+r.width/2-s.left,y:r.top+r.height/2-s.top};}
  function particles(from,to){
    if(reduced())return;
    for(let i=0;i<4;i++){
      const star=document.createElement('i');star.textContent=i%2?'·':'✧';star.style.left=from.x+'px';star.style.top=from.y+'px';dust.append(star);
      anim(star,[{opacity:0,transform:'translate(0,0) scale(.4)'},{opacity:.55,transform:`translate(${(to.x-from.x)*.45+i*3}px,${(to.y-from.y)*.5-15}px) scale(1)`,offset:.5},{opacity:0,transform:`translate(${to.x-from.x+i*4-6}px,${to.y-from.y}px) scale(.2)`}],700,()=>star.remove());
    }
  }
  function fly(index,back=false){
    const node=elements[index];node.hidden=false;node.classList.remove('is-selected');
    const r=node.getBoundingClientRect(),s=hero.getBoundingClientRect(),from={x:r.left+r.width/2-s.left,y:r.top+r.height/2-s.top},center=bookCenter();
    const dx=center.x-from.x,dy=center.y-from.y;
    particles(back?from:center,back?center:from);
    const frames=Array.from({length:21},(_,step)=>{
      const t=step/20,p=back?t:1-t,arc=4*t*(1-t);
      return {transform:`translate(${dx*p+(index-1)*12*arc}px,${dy*p-26*arc}px) scale(${1-.88*p})`,opacity:1-p,offset:t};
    });
    anim(node,frames,back?620:700,()=>{if(back)node.hidden=true;});
  }
  function renderCard(){
    if(session.selected===null)return;
    const row=copy[session.selected][language];card.lang=language==='en'?'en':'zh-Hant';
    card.querySelector('h3').textContent=row[0];card.querySelector('.ww-card-origin').textContent=row[1];card.querySelector('.ww-card-copy').textContent=row[2];
    card.querySelector('.ww-card-close').setAttribute('aria-label',language==='en'?'Close story card':'關閉說明卡');positionCard();
  }
  function labels(){
    root.querySelector('.ww-finish').textContent=language==='en'?'Close & keep this world':'闔書，收藏世界';
    root.querySelector('.ww-elements').setAttribute('aria-label',language==='en'?'Explore three story elements':'探索三個故事元素');
    root.querySelector('.ww-controls').setAttribute('aria-label',language==='en'?'Story exploration controls':'故事探索操作');
    root.querySelector('.ww-ending').setAttribute('aria-label',language==='en'?'Every world begins with a story.':'每一個世界，都始於一個故事。');
    const endingNote=root.querySelector('.ww-ending small');if(endingNote){endingNote.hidden=language==='en';endingNote.style.display=language==='en'?'none':'';}
    const idle=['idle','embraced'].includes(session.phase),replay=session.phase==='embraced';
    book.setAttribute('aria-label',language==='en'?(replay?'Explore this story again':idle?'Awaken the storybook':'Close this storybook'):(replay?'再次開書探索':idle?'喚醒故事書':'闔書收藏世界'));
    if(isActive()&&replay)character.setAttribute('aria-label',language==='en'?'Mercury: explore this story again':'Mercury：再次開書探索');
    if(isActive())setAction(language==='en'?(replay?'Explore again':idle?'Awaken the story':'Close the story'):(replay?'再次探索這個世界':idle?'喚醒故事':'闔書，收藏世界'));
    elements.forEach((n,i)=>n.setAttribute('aria-label',copy[i][language][0]+(session.viewedElements.has(i)?(language==='en'?' · viewed':'・已閱'):'')));
    renderCard();
  }
  function setLanguage(value){language=value.startsWith('en')?'en':'zh';labels();}
  const observer=new MutationObserver(()=>setLanguage(document.documentElement.lang));observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  function chest(){
    const actor=character.getBoundingClientRect(),stage=hero.getBoundingClientRect(),b=bounds.get(27),h=b.y1-b.y0+1,size=.9;
    return {x:actor.left-stage.left+actor.width*(.5+(520-(b.x0+b.x1)/2)/h*size),y:actor.top-stage.top+actor.height*(1-size+(515-b.y0)/h*size),w:actor.width*260/h*size};
  }
  function crossPose(next){
    if(reduced()){ghost.hidden=true;setPose(next);image.style.opacity='1';return;}
    ghost.src=image.src;ghost.style.cssText=image.style.cssText;ghost.style.opacity='1';ghost.hidden=false;setPose(next);
    anim(image,[{opacity:0},{opacity:1}],260);anim(ghost,[{opacity:1},{opacity:0}],260,()=>{ghost.hidden=true;});
  }
  function moveBookToStage(){
    const from=chest();book.style.transition='none';stageBook();layout();const to=book.getBoundingClientRect(),stage=hero.getBoundingClientRect();
    const dx=from.x-(to.left-stage.left+to.width/2),dy=from.y-(to.top-stage.top+to.height/2);
    crossPose(16);
    const frames=Array.from({length:31},(_,i)=>{const t=i/30,p=t*t*(3-2*t);return {transform:`translate(${dx*(1-p)}px,${dy*(1-p)}px) scale(${1+(from.w/to.width-1)*(1-p)}) rotate(${14*(1-p)}deg)`,opacity:Math.min(1,t/.3),offset:t};});
    anim(book,frames,650,()=>{book.style.transition='';},'linear');
  }
  function embrace(){
    const from=book.getBoundingClientRect(),stage=hero.getBoundingClientRect(),to=chest();
    book.style.transition='none';book.classList.add('is-transit');
    book.style.left=`${to.x-to.w/2}px`;book.style.top=`${to.y-to.w/2}px`;book.style.width=`${to.w}px`;book.style.height=`${to.w}px`;
    const dx=from.left-stage.left+from.width/2-to.x,dy=from.top-stage.top+from.height/2-to.y;
    const frames=Array.from({length:39},(_,i)=>{const t=i/38,p=t*t*(3-2*t);return {transform:`translate(${dx*(1-p)}px,${dy*(1-p)}px) scale(${1+(from.width/to.w-1)*(1-p)}) rotate(${14*p}deg)`,opacity:t<=500/760?1:Math.max(0,(1-t)/(1-500/760)),offset:t};});
    anim(book,frames,760,()=>{book.hidden=true;},'linear');
  }
  const session=createWorldSession({reduced,emit(type,value){
    if(type==='phase'){
      hero.dataset.worldPhase=value;root.dataset.phase=value;
      controls.hidden=!isActive()||value!=='exploring';
      elements.forEach(n=>n.disabled=value!=='exploring');
      book.setAttribute('aria-disabled',String(!['idle','exploring','embraced'].includes(value)));labels();
    }else if(type==='clear'){
      ending.hidden=true;card.hidden=true;elements.forEach(n=>{n.hidden=true;n.dataset.viewed='false';n.classList.remove('is-selected');n.style.transform='';n.style.opacity='';});hero.dataset.worldViewed='0';delete hero.dataset.worldComplete;
    }else if(type==='open'){crossPose(17);book.classList.add('is-open');layout();announce(language==='en'?'Awakening a story.':'翻開書頁，讓世界浮現。');}
    else if(type==='reveal')fly(value);
    else if(type==='explore'){setPose(17);layout();labels();announce(language==='en'?'Choose any story element to explore.':'世界已浮現，選一個元素開始探索。');}
    else if(type==='select'){
      setPose(17);lastElement=value.index;
      elements.forEach((n,i)=>{n.classList.toggle('is-selected',i===value.index);n.dataset.viewed=String(session.viewedElements.has(i));});
      hero.dataset.worldViewed=String(value.count);hero.dataset.worldComplete=String(value.complete);card.hidden=false;renderCard();labels();layout();
      card.querySelector('.ww-card-close').focus({preventScroll:true});announce(copy[value.index][language][2]);
    }else if(type==='card-close'){
      card.hidden=true;elements.forEach(n=>n.classList.remove('is-selected'));layout();
      if(value!==undefined)elements[lastElement].focus({preventScroll:true});
    }else if(type==='return'){fly(value,true);}
    else if(type==='close-book'){book.classList.remove('is-open');layout();}
    else if(type==='embrace')embrace();
    else if(type==='embrace-pose')crossPose(18);
    else if(type==='complete'){
      book.hidden=true;ghost.hidden=true;setPose(18);image.style.opacity='1';ending.hidden=false;layout();labels();character.focus({preventScroll:true});announce(language==='en'?'Every world begins with a story.':'每一個世界，都始於一個故事。');
    }else if(type==='replay'){moveBookToStage();}
    else if(type==='reset'){
      arrived=false;delete hero.dataset.worldArrival;clearAnimations();book.style.transition='none';stageBook();book.classList.remove('is-open');book.style.transform='';card.hidden=true;controls.hidden=true;ending.hidden=true;
      elements.forEach(n=>{n.hidden=true;n.disabled=true;n.style.transform='';n.style.opacity='';n.dataset.viewed='false';n.classList.remove('is-selected');});
      hero.dataset.worldViewed='0';delete hero.dataset.worldComplete;layout();book.getBoundingClientRect();book.style.transition='';
    }
  }});
  book.addEventListener('click',e=>{e.stopPropagation();requestAction();});
  book.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();requestAction();}});
  elements.forEach((n,i)=>n.addEventListener('click',()=>session.select(i)));
  root.querySelector('.ww-card-close').addEventListener('click',()=>session.closeCard());
  card.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();session.closeCard();}else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))e.stopPropagation();});
  root.querySelector('.ww-finish').addEventListener('click',()=>session.finish());
  async function preloadInitial(){
    const img=closed.querySelector('img');await measure(stageArt(worldAssets[3]),28,img);delete img.dataset.src;
    calibrate(closed,bounds.get(28));initialReady=true;layout();
  }
  async function preload(){
    await preloadInitial();
    const art=[open.querySelector('img'),...elements.map(node=>node.querySelector('img'))];
    await Promise.all(worldAssets.map((src,i)=>measure(src,25+i,i>=4?art[i-4]:undefined)));
    art.forEach(img=>delete img.dataset.src);
    calibrate(open,bounds.get(29));ready=true;hero.dataset.worldReady='true';if(arrived&&isActive()&&session.phase==='idle'&&!track.classList.contains('is-moving'))setPose(16);layout();labels();
  }
  return {preloadInitial,preload,layout,setLanguage,reset:()=>session.reset(),arrive(){arrived=true;hero.dataset.worldArrival='true';if(session.phase==='idle')setPose(ready?16:1);layout();labels();},activate(){if(!ready)return false;if(session.phase==='exploring')return session.finish();return session.start();},get phase(){return session.phase;}};
}
