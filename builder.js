import {builderAssets,builderForms,builderMeanings,formOrder} from './builder-config.js';
import {createBuilderSession} from './builder-state.js';
export {builderAssets};
const icons={heart:'<path d="M12 20 3.6 11.6C-2 6 6-1 12 5c6-6 14 1 8.4 6.6Z"/>',house:'<path d="m2 11 10-9 10 9M5 9v13h14V9M10 22v-7h4v7"/>',rocket:'<path d="M8 16C5 9 9 4 17 2c3 8-2 13-9 14ZM8 11l-5 2-1 6 6-3m5-3-2 7 6-1 2-6M6 18l-3 4"/><circle cx="13" cy="7" r="2"/>'};
export function createBuilderTheatre({hero,track,character,image,bounds,measure,stageArt,setPose,reduced,isStage,isActive,requestAction,announce,setAction,line,locale='zh'}){
  const root=document.createElement('div');root.id='builder-theatre';root.className='builder-layer';root.hidden=true;
  root.innerHTML=`<button type="button" class="builder-pile" aria-label="點積木，選擇要組裝的構想" aria-expanded="false" aria-controls="builder-picker">${builderAssets.slice(5,11).map((s,i)=>`<span class="builder-loose" data-kind="${i}"><img decoding="async" data-src="${s}" alt=""></span>`).join('')}</button>
  <div class="builder-picker" id="builder-picker" role="group" aria-label="選擇組裝目標" hidden>${formOrder.map(f=>`<button type="button" class="builder-target" data-form="${f}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[f]}</svg><span></span><i aria-hidden="true"></i></button>`).join('')}<button type="button" class="builder-disassemble" hidden></button></div>
  <div class="builder-workspace" aria-hidden="true"><img class="builder-outline" alt="" hidden><div class="builder-pieces"></div><span class="builder-house-scan" hidden></span><div class="builder-exhaust" hidden><i class="builder-flame"></i></div></div>
  <button type="button" class="builder-launch" hidden></button><div class="builder-effects" aria-hidden="true"></div><section class="builder-feedback builder-caption" role="note" aria-labelledby="builder-caption-title" hidden><h4 id="builder-caption-title"></h4><p class="builder-caption-copy"></p></section><p class="builder-ending" hidden></p>`;
  hero.append(root);
  const pile=root.querySelector('.builder-pile'),loose=[...pile.children],workspace=root.querySelector('.builder-workspace'),outline=root.querySelector('.builder-outline'),parts=root.querySelector('.builder-pieces'),feedback=root.querySelector('.builder-feedback'),effects=root.querySelector('.builder-effects'),scan=root.querySelector('.builder-house-scan'),exhaust=root.querySelector('.builder-exhaust'),launchButton=root.querySelector('.builder-launch'),dismantleButton=root.querySelector('.builder-disassemble');
  const picker=root.querySelector('.builder-picker'),ending=root.querySelector('.builder-ending');
  const handOverlay=document.createElement('img');handOverlay.alt='';handOverlay.className='builder-hand-overlay';handOverlay.hidden=true;handOverlay.setAttribute('aria-hidden','true');character.querySelector('.character-image-box').append(handOverlay);
  let ready=false,initialReady=false,arrived=false,epoch=0,language=locale==='en'?'en':'zh',pieces=[],held=null,carryOffset=0,launched=false,revealed=false;
  const animations=new Set(),nodeVersions=new WeakMap();
  function cancelNode(node){nodeVersions.set(node,(nodeVersions.get(node)||0)+1);node.getAnimations().forEach(a=>{a.cancel();animations.delete(a);});}
  const text=(zh,en)=>language==='en'?en:zh;
  function animate(node,frames,ms,easing='cubic-bezier(.22,.61,.36,1)',finish){
    cancelNode(node);const nodeVersion=nodeVersions.get(node);
    const end=frames.at(-1),apply=()=>Object.entries(end).forEach(([k,v])=>{if(k!=='offset')node.style[k]=v;});
    if(reduced()){apply();finish?.();return;}
    const version=epoch,a=node.animate(frames,{duration:ms,easing,fill:'both'});animations.add(a);
    a.finished.then(()=>{if(version!==epoch||nodeVersions.get(node)!==nodeVersion)return;apply();a.cancel();animations.delete(a);finish?.();}).catch(()=>{});
  }
  function clearMotion(){++epoch;animations.forEach(a=>a.cancel());animations.clear();effects.replaceChildren();exhaust.hidden=true;scan.hidden=true;workspace.style.transform='';}
  function geometry(){
    const phone=matchMedia('(max-width:700px)').matches,w=hero.clientWidth,floor=hero.clientHeight-(phone?120:106),panel=Math.min(phone?w-24:350,w-32),left=w-panel-(phone?12:20),size=phone?Math.min(153,w*.41):156;
    const previousActor=phone?Math.max(91,w*.29):left+panel*.28;
    const formX=Math.max(12,previousActor-size/2),actorX=Math.min(w-(phone?85:95)-12,w-(phone?15:24)-size/2);
    return {phone,w,floor,left,panel,size,formX,formY:floor-size-5,actorX};
  }
  function layout(){
    root.hidden=!initialReady||!isStage()||(matchMedia('(max-width:700px)').matches&&!isActive());
    if(root.hidden){picker.hidden=true;feedback.hidden=true;ending.hidden=true;delete hero.dataset.builderCard;return;}
    const g=geometry();
    picker.hidden=!isActive()||!arrived||!revealed;
    workspace.style.left=g.formX+'px';workspace.style.top=g.formY+'px';workspace.style.width=g.size+'px';workspace.style.height=g.size+'px';
    const source=pileOrigin(),pileScale=1.22;pile.style.left=source.x+'px';pile.style.top=source.y+'px';pile.style.width=112*pileScale+'px';
    const compact=!g.phone&&g.w<=1280;
    picker.style.left=(compact?g.w-52:Math.max(12,source.x-(g.phone?76:80)))+'px';picker.style.top=(source.y-(g.phone?80:52))+'px';
    loose.forEach((n,i)=>{n.style.left=(i%3*32+(i>2?8:0))*pileScale+'px';n.style.top=(i<3?0:19)*pileScale+'px';n.style.width=(i===0?36:i===1?43:36)*pileScale+'px';n.style.rotate=([-9,6,-3,8,-8,12][i])+'deg';});
    // While Mercury is travelling, the shared track owns her position and facing.
    if(!isActive()||!arrived)return;
    const tr=track.getBoundingClientRect(),hr=hero.getBoundingClientRect();
    const dx=g.actorX-(tr.left-hr.left+tr.width/2)+carryOffset;
    character.style.transform=`translateX(${dx}px)`;
    const pickerRight=parseFloat(picker.style.left)+(g.phone||g.w>1280?64:44),captionLeft=g.phone?pickerRight+10:compact?Math.max(16,g.formX-248):Math.min(g.w-236,g.actorX-150);
    feedback.style.left=captionLeft+'px';feedback.style.width=(compact?232:Math.min(260,g.w-captionLeft-12))+'px';feedback.style.top=(compact?g.floor-174:source.y-16)+'px';
    ending.style.left=g.left+'px';ending.style.width=g.panel+'px';ending.style.top=g.floor+7+'px';
    launchButton.style.left=g.formX+'px';launchButton.style.top=g.formY+'px';launchButton.style.width=g.size+'px';launchButton.style.height=g.size+'px';
    if(ready&&arrived&&session.phase==='idle'&&!launched&&!track.classList.contains('is-moving'))setPose(19);
  }
  function pileOrigin(){
    const stage=hero.getBoundingClientRect(),space=hero.querySelector('.builder-space').getBoundingClientRect();
    // Same original-art slot and vertical anchor as the neighbouring storybook.
    return {x:space.left-stage.left+space.width/2-112*1.22/2,y:space.top-stage.top+(geometry().phone?38:40)-29};
  }
  function trayPoint(i){const source=pileOrigin();return {x:source.x+16+(i%4)*25,y:source.y+20+Math.floor(i/4)*14};}
  function handPoint(){
    const actor=character.getBoundingClientRect(),stage=hero.getBoundingClientRect(),b=bounds.get(34),h=b.y1-b.y0+1,size=1;
    // The gap between palms in BU-02-carry, in original 1199 × 1312 pixels.
    return {x:actor.left-stage.left+actor.width*(.5-(708-(b.x0+b.x1)/2)/h*size),y:actor.top-stage.top+actor.height*(1-size+(644-b.y0)/h*size)};
  }
  function transform(i,point,scale=.72,angle=0){
    const g=geometry(),a=builderForms[session.target].pieces[i].anchor;
    return `translate(${point.x-g.formX-a[0]/1254*g.size}px,${point.y-g.formY-a[1]/1254*g.size}px) rotate(${angle}deg) scale(${scale})`;
  }
  function makePieces(form){
    parts.replaceChildren();pieces=[];const cfg=builderForms[form];
    cfg.pieces.forEach((p,i)=>{
      const el=document.createElement('span');el.className='builder-piece';el.dataset.piece=p.id;el.style.transformOrigin=`${p.anchor[0]/1254*100}% ${p.anchor[1]/1254*100}%`;
      const clip=`bu-${form}-${i}`;
      el.innerHTML=`<svg viewBox="0 0 1254 1254" aria-hidden="true"><defs><clipPath id="${clip}"><polygon points="${p.points}"/></clipPath></defs><image href="${builderAssets[cfg.asset]}" width="1254" height="1254" clip-path="url(#${clip})"/></svg>`;
      parts.append(el);pieces.push(el);el.style.transform=transform(i,trayPoint(i),.68,(i%3-1)*8);
    });
  }
  function attachFirst(){
    held=pieces[0];cancelNode(held);const point=handPoint(),actor=character.getBoundingClientRect(),stage=hero.getBoundingClientRect(),g=geometry(),a=builderForms[session.target].pieces[0].anchor;
    character.querySelector('.character-image-box').append(held);
    held.style.width=g.size+'px';held.style.height=g.size+'px';held.style.left=(actor.width-(point.x-(actor.left-stage.left))-a[0]/1254*g.size)+'px';held.style.top=(point.y-(actor.top-stage.top)-a[1]/1254*g.size)+'px';held.style.transform='scale(-.72,.72)';
    handOverlay.style.cssText=image.style.cssText;handOverlay.hidden=false;
  }
  function detachFirst(){
    if(!held)return;
    const point=handPoint();parts.append(held);held.style.left='';held.style.top='';held.style.width='';held.style.height='';held.style.transform=transform(0,point,.72);held=null;handOverlay.hidden=true;
  }
  function sparks(x,y,kind='star',count=4){
    if(reduced())return;
    for(let i=0;i<count;i++){
      const node=document.createElement('i');node.className='builder-particle '+kind;node.textContent=kind==='heart'?'♥':'✦';node.style.left=x+'px';node.style.top=y+'px';effects.append(node);
      const dx=(i-(count-1)/2)*17,dy=-20-i%3*12;
      animate(node,[{opacity:0,transform:'translate(0,0) scale(.4)'},{opacity:.8,transform:`translate(${dx*.4}px,${dy*.4}px) scale(1)`,offset:.3},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.4)`}],850,'ease-out',()=>node.remove());
    }
  }
  function labels(){
    const busy=!['idle','complete'].includes(session.phase);
    pile.disabled=session.phase!=='idle';pile.tabIndex=isStage()&&session.phase==='idle'?0:-1;
    pile.setAttribute('aria-expanded',String(isActive()&&revealed));pile.setAttribute('aria-label',text('點積木，選擇要組裝的構想','Choose an idea to build'));
    picker.setAttribute('aria-label',text('選擇組裝目標','Choose an assembly target'));
    root.lang=language==='en'?'en':'zh-Hant';root.setAttribute('aria-busy',String(busy));
    picker.querySelectorAll('.builder-target').forEach(n=>{const f=n.dataset.form;n.disabled=busy;n.setAttribute('aria-pressed',String(session.target===f));n.querySelector('span').textContent=builderForms[f].label[language];n.querySelector('i').textContent=session.completedForms.has(f)?'✓':'';n.title=builderForms[f].label[language];n.setAttribute('aria-label',builderForms[f].label[language]+(session.completedForms.has(f)?text('，已完成',' — completed'):''));});
    dismantleButton.hidden=session.phase!=='complete';dismantleButton.disabled=session.phase!=='complete';dismantleButton.textContent=text('拆解','Dismantle');dismantleButton.setAttribute('aria-label',text('拆解目前的造型','Dismantle the current form'));
    launchButton.hidden=session.phase!=='complete'||session.target!=='rocket';launchButton.setAttribute('aria-label',text('發射火箭','Launch rocket'));
    launchButton.replaceChildren(Object.assign(document.createElement('span'),{className:'builder-launch-label',textContent:text('點火發射 ↗','Launch ↗')}));
    if(isActive()){
      document.getElementById('detail-description').textContent=text('Turning ideas into working systems. 將零碎的想法組成可成立、可運行的系統。','Turning ideas into working systems. Assemble scattered ideas into systems that work.');
      setAction(busy?text('正在把構想搭起來…','Building an idea…'):text('搭起下一個構想','Build the next idea'));
      character.setAttribute('aria-label',text('Mercury：搭起下一個構想','Mercury: build the next idea'));
      if(session.target&&['celebrating','complete'].includes(session.phase))line(builderForms[session.target].copy[language]);
      else if(launched)line(text('啟動成功，構想開始運行！','Launched. The idea is in motion!'));
      else if(session.phase==='idle')line(text('Turning ideas into working systems.<br>選一個構想，一起把它搭起來。','Turning ideas into working systems.<br>Choose an idea. Let’s build it.'));
    }
    feedback.hidden=!isActive()||(!launched&&!['celebrating','complete'].includes(session.phase));
    const currentForm=session.target||'rocket';
    feedback.querySelector('h4').textContent=builderForms[currentForm].label[language]+' · '+builderMeanings[currentForm][language];
    feedback.querySelector('.builder-caption-copy').textContent=launched?text('啟動成功，構想開始運行！','Launched. The idea is in motion!'):builderForms[currentForm].copy[language];
    ending.hidden=feedback.hidden||session.completedForms.size!==3;ending.textContent=text('從構想到結構，從結構到行動。','From idea to structure. From structure to action.');
    hero.dataset.builderCard=String(!feedback.hidden);
    hero.dataset.builderCompleted=String(session.completedForms.size);
  }
  function setLanguage(value){language=value?.startsWith('en')?'en':'zh';labels();}
  const observer=new MutationObserver(()=>setLanguage(document.documentElement.lang));observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const session=createBuilderSession({reduced,emit(type,value){
    if(type==='phase'){root.dataset.phase=value;hero.dataset.builderPhase=value;labels();}
    else if(type==='outline'){
      clearMotion();launched=false;carryOffset=0;layout();outline.src=builderAssets[builderForms[value].asset];outline.hidden=false;outline.style.opacity='.13';parts.style.opacity='1';makePieces(value);
      animate(outline,[{opacity:0},{opacity:.13}],240);animate(pile,[{opacity:1},{opacity:0}],220);animate(parts,[{opacity:0},{opacity:1}],220);setPose(19);announce(text('開始組裝：','Building: ')+builderForms[value].label[language]);
    }else if(type==='pickup'){
      setPose(20);layout();const el=pieces[0];animate(el,[{transform:el.style.transform},{transform:transform(0,handPoint(),.72)}],600);
    }else if(type==='carry'){
      attachFirst();const from=character.style.transform;const g=geometry();carryOffset=-(g.phone?Math.min(28,Math.max(12,g.actorX-(g.formX+g.size/2)-120)):35);layout();const to=character.style.transform;animate(character,[{transform:from},{transform:to}],540,'ease-in-out');
    }else if(type==='install'){
      if(value===0)detachFirst();setPose(21);layout();const el=pieces[value];
      const base=character.style.transform,push=geometry().phone?8:11;
      // Move the actor in stage coordinates; image mirroring must not reverse the push.
      animate(character,[{transform:base},{transform:base+' translateX(2px)',offset:.14},{transform:base+` translateX(${-push}px)`,offset:.82},{transform:base+` translateX(${-push*.35}px)`,offset:.94},{transform:base}],430,'cubic-bezier(.22,.61,.36,1)');
      animate(el,[{transform:el.style.transform},{transform:'translate(0,-3px) rotate(0deg) scale(1.025)',offset:.85},{transform:'translate(0,0) rotate(0deg) scale(1)'}],430);
    }else if(type==='land'){
      pieces[value].dataset.installed='true';const g=geometry(),a=builderForms[session.target].pieces[value].anchor;sparks(g.formX+a[0]/1254*g.size,g.formY+a[1]/1254*g.size);
    }else if(type==='complete'){
      outline.hidden=true;handOverlay.hidden=true;setPose(22);labels();
      const base=character.style.transform;animate(character,[{transform:base},{transform:base+' translateY(-5px) scale(1.035)',offset:.3},{transform:base+' translateY(1px) scale(.99)',offset:.65},{transform:base}],740);
      const g=geometry();
      if(value.form==='heart'){
        animate(workspace,[{transform:'scale(1)'},{transform:'scale(1.055)',offset:.2},{transform:'scale(1)',offset:.42},{transform:'scale(1.045)',offset:.65},{transform:'scale(1)'}],1000);sparks(g.formX+g.size*.5,g.formY+g.size*.35,'heart',5);
      }else if(value.form==='house'){
        scan.hidden=false;animate(scan,[{opacity:0,transform:'translateY(0)'},{opacity:.65,transform:`translateY(${-g.size*.5}px)`,offset:.5},{opacity:0,transform:`translateY(${-g.size}px)`}],1000,'ease-out',()=>scan.hidden=true);
      }else sparks(g.formX+g.size*.5,g.formY+g.size*.3);
      if(value.all)sparks(g.left+g.panel*.5,g.floor-220,'gold',7);
      announce(builderForms[value.form].copy[language]+(value.all?' '+text('從構想到結構，從結構到行動。','From idea to structure. From structure to action.'):''));
    }else if(type==='settled')labels();
    else if(type==='disassemble'){
      clearMotion();outline.hidden=true;feedback.hidden=true;handOverlay.hidden=true;pieces.forEach(n=>delete n.dataset.installed);setPose(21);layout();
    }else if(type==='return'){
      const el=pieces[value];animate(el,[{transform:el.style.transform},{transform:transform(value,trayPoint(value),.68,(value%3-1)*8)}],650,'ease-in-out');
    }else if(type==='cleared'){
      pieces=[];parts.replaceChildren();animate(pile,[{opacity:0},{opacity:1}],150);carryOffset=0;layout();setPose(19);
    }else if(type==='launch'){
      clearMotion();setPose(22);exhaust.hidden=false;const g=geometry();
      animate(workspace,[{transform:'translate(0,0)'},{transform:'translate(-1px,0)',offset:.1},{transform:'translate(2px,-1px)',offset:.18},{transform:'translate(-2px,0)',offset:.25},{transform:'translate(0,-8px)',offset:.35},{transform:'translate(0,-45px)',offset:.5},{transform:`translate(0,${-g.formY-g.size-30}px)`}],1550,'cubic-bezier(.5,0,.95,.45)');
      if(!reduced())for(let i=0;i<6;i++){const smoke=document.createElement('i');smoke.className='builder-smoke';smoke.style.left=g.formX+g.size*.5+'px';smoke.style.top=g.formY+g.size*.81+'px';effects.append(smoke);animate(smoke,[{opacity:0,transform:'translate(0,0) scale(.3)'},{opacity:.35,transform:`translate(${(i-2.5)*11}px,14px) scale(1)`,offset:.45},{opacity:0,transform:`translate(${(i-2.5)*19}px,24px) scale(1.8)`}],1000+i*50,'ease-out',()=>smoke.remove());}
      line(text('建構完成，準備啟動！','Built. Ready for launch!'));
    }else if(type==='launched'){
      clearMotion();parts.replaceChildren();pieces=[];outline.hidden=true;pile.style.opacity='1';carryOffset=0;launched=true;setPose(22);layout();labels();announce(text('啟動成功，構想開始運行！','Launch successful. The idea is in motion!'));
    }else if(type==='reset'){
      clearMotion();held?.remove();held=null;handOverlay.hidden=true;pieces=[];parts.replaceChildren();pile.style.opacity='1';outline.hidden=true;feedback.hidden=true;ending.hidden=true;launchButton.hidden=true;carryOffset=0;launched=false;revealed=false;arrived=false;character.style.transform='';delete hero.dataset.builderArrival;layout();
    }
  }});
  function reveal(){
    if(!ready||!isActive()||!['idle','complete'].includes(session.phase))return false;
    const first=!revealed;revealed=true;layout();labels();
    if(first)animate(picker,[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],200);
    return true;
  }
  pile.addEventListener('click',e=>{if(requestAction(reveal)&&e.detail===0)picker.querySelector('button').focus({preventScroll:true});});
  function perform(action){
    return requestAction(action);
  }
  picker.querySelectorAll('.builder-target').forEach(n=>n.addEventListener('click',()=>perform(()=>session.start(n.dataset.form))));
  dismantleButton.addEventListener('click',()=>perform(()=>session.dismantle()));
  launchButton.addEventListener('click',()=>requestAction(()=>session.launch()));
  picker.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();const choices=[...picker.querySelectorAll('button:not(:disabled)')];if(!choices.length)return;
    const index=choices.indexOf(document.activeElement),next=e.key==='Home'?0:e.key==='End'?choices.length-1:(index+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+choices.length)%choices.length;
    choices[next].focus({preventScroll:true});
  });
  async function preloadInitial(){
    await Promise.all(loose.map((node,i)=>measure(stageArt(builderAssets[i+5]),38+i,node.querySelector('img'))));
    loose.forEach(node=>delete node.querySelector('img').dataset.src);
    loose.forEach((n,i)=>{const b=bounds.get(38+i),w=b.x1-b.x0+1,h=b.y1-b.y0+1,img=n.querySelector('img');n.style.aspectRatio=`${w}/${h}`;img.style.width=b.width/w*100+'%';img.style.left=-b.x0/w*100+'%';img.style.top=-b.y0/w*100+'%';});
    initialReady=true;layout();
  }
  async function preload(){
    await preloadInitial();
    await Promise.all(builderAssets.map((src,i)=>measure(src,33+i,i===4?handOverlay:undefined)));
    ready=true;hero.dataset.builderReady='true';layout();labels();
  }
  return {preloadInitial,preload,layout,setLanguage,get phase(){return session.phase;},activate(){if(!ready)return false;reveal();return session.start();},reset:options=>session.reset(options),resize(){if(!['idle','complete'].includes(session.phase)){session.reset();arrived=true;}clearMotion();layout();if(isActive()&&session.phase==='complete')setPose(22);labels();},arrive(){arrived=true;hero.dataset.builderArrival='true';setPose(ready?(session.phase==='complete'?22:19):1);layout();labels();}};
}

