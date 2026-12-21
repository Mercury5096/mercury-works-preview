import {createBuilderTheatre,builderAssets} from './builder.js';
import {createArrivalGate} from './arrival-gate.js';
import {createWorldTheatre,worldAssets} from './world-weaver.js';
import {createGameSession,jumpPoint} from './game-maker.js';
import { createIdeaSequence } from './idea-catcher.js';
import { createProducerSession } from './producer.js';
import {initTypographyMotion} from './typography-motion.js';
import {preferredLanguage,onSiteLanguage} from './portfolio/site-language.js';
const $ = id => document.getElementById(id);
const hero=$('hero'),track=$('character-track'),character=$('character'),image=$('character-image');
const introSrcset=image.getAttribute('srcset'),introSizes=image.getAttribute('sizes');
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)'),mobileQuery=matchMedia('(max-width: 700px)');
const names=['MC-001.webp','MC-002.webp','MC-003-Run01.png','MC-004-Run02.png','MC-005-Run03.png','MC-006-Run04.png','MC-007.webp'];
const assets=names.map(name=>`/mercury-works-preview/assets/characters/${name}`);
const ideaNames=['IC-01-look.webp','IC-02-jump.webp','IC-03-hug.webp','IC-Cloud-01.webp','IC-Cloud-02.webp','IC-Cloud-03.webp'];
const ideaAssets=ideaNames.map(name=>`/mercury-works-preview/web-assets/characters/MercuryPic/Idea-Catcher/${name}`);
const producerNames=['PR-01-crouch.webp','PR-02-pet.webp','PR-03-proud.webp','PR-Sprite-01-hengjing.webp','PR-Sprite-02-dengxuan.webp','PR-Sprite-03-codex.webp'];
const producerAssets=producerNames.map(name=>`/mercury-works-preview/web-assets/characters/MercuryPic/Producer/${name}`);
const gameNames=['GM-01-jump.webp','GM-02-balance.webp','GM-03-victory.webp','GM-Btn-01-pause.webp','GM-Btn-02-play.webp','GM-Btn-03-star.webp'];
const gameAssets=gameNames.map(n=>'/mercury-works-preview/web-assets/characters/MercuryPic/Game-Maker/'+n);
const poseAssets=[...assets,...ideaAssets.slice(0,3),...producerAssets.slice(0,3),...gameAssets.slice(0,3),...worldAssets.slice(0,3),...builderAssets.slice(0,4)];
const stageArt=src=>'/mercury-works-preview/web-assets/characters/stage/'+src.split('/').at(-1).replace(/\.[^.]+$/,'.webp');
const gameBoard=$('game-board'),gameScore=$('game-score'),gameReaction=$('game-reaction'),gameEffects=$('game-effects'),gameKeys=[...gameBoard.querySelectorAll('.game-key')];
let gameReady=false,gameInitialReady=false,gameFrame,gameMotion=[],gamePosition={x:0,y:0},gameTarget=null;
const friends=$('producer-friends'),reaction=$('producer-reaction'),sprites=[...friends.querySelectorAll('.producer-sprite')];
const aiNames=['Gemini・衡鏡','GPT・燈玄','Codex・序舟'],aiPhrases=['互動狀態機已接通！','色票與留白已校準！','首頁版面已就位！'];
let producerReady=false,producerInitialReady=false,producerOrbits=[];
const sky=$('idea-sky'),heldAnchor=$('held-cloud-anchor'),hugHands=$('hug-hands');
const cloudNodes=[...sky.querySelectorAll('.idea-cloud')];
let ideaReady=false;
const scenes=[
  {id:'idea',name:'Idea Catcher',label:'捕捉靈感',description:'先抓住靈感，再替它找到能實現的路徑。',line:'好點子很多。<br>先抓住一個，再把它做完。',action:'抓住一朵靈感',reply:'抓到了。接下來，替它排個時程。',targets:['U4','U5']},
  {id:'producer',name:'Producer',label:'創意製作',description:'把企劃、分工與製作節奏接起來，讓每個人都知道下一步。',line:'各有所長，才好一起上場。<br>摸摸我的 AI 小夥伴。',action:'全員協作，開工！',reply:'各就各位。好的交付，從清楚的分工開始。',targets:['U4','U3','U5']},
  {id:'game',name:'Game Maker',label:'互動探索',description:'讓觀看變成參與，讓一個動作帶出下一段體驗。',line:'看懂是一回事，<br>親手玩一下，又是另一回事。',action:'踩一下互動按鍵',reply:'觸發成功！你的動作，就是故事的下一步。',targets:['U6','U3']},
  {id:'world',name:'World Weaver',label:'原創敘事',description:'從人物、關係到世界規則，把想像編成可以走進去的故事。',line:'世界可以很大，<br>故事要先讓人想留下來。',action:'翻開想像的那一頁',reply:'新的一頁打開了。角色的選擇，才讓世界有重量。',targets:['U2','U1']},
  {id:'builder',name:'Builder',label:'系統建構',description:'Turning ideas into working systems. 將零碎的想法，搭成可以運行的系統。',line:'選一個構想，<br>一起把它搭起來。',action:'搭起下一個構想',reply:'構想已經搭起來了。',targets:['U6','U4']}
];
let mode='intro',current=0,position=14,frameTimer,actionTimer,moveTimer,zoomTimer,runToken=0,userReduced=motionQuery.matches;
const props=[...document.querySelectorAll('.prop')];
const arrival=createArrivalGate();let pointerIntent=null,keyboardIntent=null,cueAnimations=[];
const reduced=()=>motionQuery.matches||userReduced;
const idleLine='創意可以天馬行空，<br>但交付不能靠運氣。';
const runtimeCopy={
  "一個人，可以不只一種可能。": "One person. More possibilities than one.",
  "我是 Mercury。從出版、敘事到跨媒介製作，": "I’m Mercury. From publishing and storytelling to cross-media production,",
  "把散落的想法，整理成能準時交付的成果。": "I turn scattered ideas into work that gets delivered on time.",
  "先抓住靈感，再替它找到能實現的路徑。": "Catch an idea first, then find a way to make it real.",
  "把企劃、分工與製作節奏接起來，讓每個人都知道下一步。": "Connect planning, responsibilities and production rhythm so everyone knows what comes next.",
  "讓觀看變成參與，讓一個動作帶出下一段體驗。": "Turn watching into participation, where each action unlocks the next experience.",
  "從人物、關係到世界規則，把想像編成可以走進去的故事。": "Weave characters, relationships and world rules into stories people can step into.",
  "Turning ideas into working systems. 將零碎的想法，搭成可以運行的系統。": "Turning ideas into working systems. Assemble scattered thoughts into systems that work.",
  "抓住一朵靈感": "Catch an idea",
  "全員協作，開工！": "Everyone’s here. Let’s make it happen!",
  "踩一下互動按鍵": "Tap a game key",
  "翻開想像的那一頁": "Turn the page",
  "搭起下一個構想": "Build the next idea",
  "好點子很多。<br>先抓住一個，再把它做完。": "There are plenty of good ideas.<br>Catch one, then see it through.",
  "各有所長，才好一起上場。<br>摸摸我的 AI 小夥伴。": "Different strengths make a great team.<br>Say hello to my AI collaborators.",
  "看懂是一回事，<br>親手玩一下，又是另一回事。": "Understanding is one thing.<br>Trying it yourself is another.",
  "世界可以很大，<br>故事要先讓人想留下來。": "A world can be vast.<br>A story must first make people want to stay.",
  "選一個構想，<br>一起把它搭起來。": "Choose an idea.<br>Let’s build it together.",
  "創意可以天馬行空，<br>但交付不能靠運氣。": "Creativity can roam freely,<br>but delivery should never rely on luck.",
  "走吧，帶你看看。<br>好奇心，請自備。": "Come along. I’ll show you around.<br>Bring your curiosity.",
  "這朵不錯。<br>等我把它抓下來。": "This one looks promising.<br>Let me catch it.",
  "抓到了。<br>好點子，要抱緊一點。": "Got it.<br>Good ideas are worth holding on to.",
  "來吧，集合！<br>一起把好點子做出來。": "Come on, team!<br>Let’s bring this good idea to life.",
  "各有所長，全員就位。<br>好啦，這一局一起完成！": "Everyone brings something different.<br>All set — let’s make this happen together!",
  "遊戲按鍵就位，準備起跳！": "Game controls are ready. Time to jump!",
  "故事線啟動！下一關準備。": "Story sequence activated. Ready for the next level.",
  "先暫停一下，讓我調整節奏。": "Let’s pause for a moment and reset the pace.",
  "抓到了。接下來，替它排個時程。": "Caught it. Now let’s give the idea a timeline.",
  "各就各位。好的交付，從清楚的分工開始。": "Everyone, take your places. Great delivery starts with clear ownership.",
  "觸發成功！你的動作，就是故事的下一步。": "Triggered! Your move becomes the next step in the story.",
  "新的一頁打開了。角色的選擇，才讓世界有重量。": "A new page opens. Character choices are what give a world its weight.",
  "構想已經搭起來了。": "The idea is taking shape.",
  "召集 AI 小夥伴": "Call in the AI team",
  "抬頭仰望，選中第 朵雲。": "Look up and choose a cloud.",
  "互動狀態機已接通！": "The interaction state machine is connected!",
  "色票與留白已校準！": "The palette and spacing are calibrated!",
  "首頁版面已就位！": "The homepage layout is in place!",
  "已摸過 位小夥伴。": "Collaborators greeted: ",
  "三位 AI 小夥伴全員協作！": "All three AI collaborators are working together!",
  "AI 小夥伴正降下來，準備一起合作。": "The AI team is coming down to join the collaboration.",
  "已抵達 。": "Arrived at ",
  "選一位小夥伴，<br>叫大家下來一起合作。": "Choose a collaborator.<br>Call everyone down to work together.",
  "落地抱住選中的雲朵，兩秒後歸位。": "The selected cloud is held close. Returning to the starting point in two seconds.",
    "點一朵雲，<br>看看會抓到什麼靈感。": "Choose a cloud.<br>See what inspiration you catch.",
  "小夥伴在等我們。<br>點一位，叫大家下來合作。": "The team is waiting.<br>Choose one collaborator to call everyone down.",
  "準備好了。<br>點一顆按鍵，開始這一關。": "Ready when you are.<br>Choose a key to start this level.",
  "故事還在書裡。<br>點一下書本，喚醒世界。": "The story is still in the book.<br>Open it to awaken the world.",
  "點一下積木，<br>一起把構想搭起來。": "Tap the blocks.<br>Let’s build an idea together.",
  "已啟用減少動態，所有場景功能仍可使用。": "Reduced motion is enabled. All scene features remain available.",
  "已恢復舞台動態。": "Stage motion has been restored.",
  "Mercury：走吧，帶你看看探索舞台。": "Mercury: Come along. I’ll show you the creative stage.",
  "Creative Playground 創意探索舞台": "Creative Playground",
  "Gemini・衡鏡": "Gemini · Hengjing",
  "GPT・燈玄": "GPT · Dengxuan",
  "Codex・序舟": "Codex · Zhouzhou",
  "已抵達 ": "Arrived at ",
  "正在前往劇場，抵達後再點圖標開始。": "Heading to the theatre. Select its icon when Mercury arrives.",
  "探索舞台已開啟。使用上一個、下一個或五個小劇場按鈕探索。": "The creative stage is open. Use Previous, Next, or any of the five theatre buttons to explore.",
  "已回到人物登場。": "Back to the introduction.",
  "雲朵正在就位，請稍候再點一次。": "The clouds are still getting ready. Please try again in a moment.",
  "落地抱住選中的雲朵，兩秒後歸位。": "Cloud secured. Returning to the starting point in two seconds.",
  "AI 小夥伴正降下來，準備一起合作。": "The AI team is arriving and getting ready to collaborate.",
  "三位 AI 小夥伴全員協作！": "All three AI collaborators are working together!",
  "遊戲按鍵就位，準備起跳！": "Game controls are ready. Time to jump!",
  "Mercury：搭起下一個構想": "Mercury: Build the next idea",
  "Mercury：走吧，帶你看看探索舞台。": "Mercury: Come along. I’ll show you the creative stage.",
  "開始組裝：": "Building: ",
  "隱藏彩蛋觸發！": "Hidden bonus unlocked!",
  "再選一顆，接著連跳": "Choose another key to keep the combo going",
  "探索舞台已開啟。使用上一個、下一個或五個小劇場按鈕探索。": "The creative stage is open. Use Previous, Next or the five theatre buttons to explore.",
  "已回到人物登場。": "Back to the introduction.",
  "雲朵正在就位，請稍候再點一次。": "The clouds are still getting ready. Please try again in a moment.",
  "正在前往劇場，抵達後再點圖標開始。": "Moving to the theatre. Select its icon once Mercury arrives.",
  "World Weaver 素材未能載入，請重新整理。": "World Weaver assets could not be loaded. Please refresh the page.",
  "Builder 素材未能載入，請重新整理預覽。": "Builder assets could not be loaded. Please refresh the preview.",
  "Game Maker 素材載入失敗，請重新整理。": "Game Maker assets failed to load. Please refresh the page.",
  "Producer 素材未能載入，請重新啟動預覽。": "Producer assets could not be loaded. Restart the preview and try again.",
  "Producer 素材未能載入，請重新啟動預覽服務後再試。": "Producer assets could not be loaded. Restart the preview server and try again.",
  "部分角色素材載入失敗，請重新整理頁面。": "Some character assets failed to load. Please refresh the page.",
  "Idea Catcher 素材未能載入，請重新啟動預覽服務後再試。": "Idea Catcher assets could not be loaded. Restart the preview server and try again."
};
let siteLocale=preferredLanguage();
const tx=value=>{
  if(siteLocale!=='en')return value;
  if(runtimeCopy[value])return runtimeCopy[value];
  const gameMatch=value.match(/^(故事線啟動！下一關準備。|先暫停一下，讓我調整節奏。|隱藏彩蛋觸發！)(?:連跳 (\d+) 次。)?$/);
  if(gameMatch){const phrase=runtimeCopy[gameMatch[1]]||'Game action complete.';return phrase+(gameMatch[2]?' Combo: '+gameMatch[2]+' jumps.':'');}
  const translated=value
    .replace(/抬頭仰望，選中第 (\d+) 朵雲。/,'Look up and select cloud $1.')
    .replace(/抓到第 (\d+) 朵雲，天空剩下兩朵。/,'Caught cloud $1. Two clouds remain.')
    .replace(/已摸過 (\d+) 位小夥伴。/,'Collaborators greeted: $1.')
    .replace(/連跳 (\d+) 次。/,'Combo: $1 jumps.')
    .replace(/^已抵達 (Idea Catcher|Producer|Game Maker|World Weaver|Builder)。/,'Arrived at $1. ')
    .replace(/已抵達 (.+?)。/,'Arrived at $1.');
  if(/[\u3400-\u9fff]/.test(translated)){hero.dataset.englishFallback='true';return 'Explore the creative process.';}
  return translated;
};
const announce=value=>{$('status').textContent=tx(value);};
// Read-only presentation calibration. Files stay byte-for-byte identical to the originals.
// Alpha bounds normalize scale and floor; no canvas is ever exported or used as a replacement image.
const bounds=new Map(),measurements=new Map(),runFrames=new Map(),decodedPoses=new Map();
const poseMeasurementIndexes=[0,1,2,3,4,5,6,7,8,9,13,14,15,19,20,21,25,26,27,33,34,35,36];
let visibleRunFrame,poseVersion=0;
function measure(src,index,node){
  if(!measurements.has(index)){
    const pending=measureImage(src,index,node).then(img=>index>=2&&index<=5?img:undefined).catch(error=>{measurements.delete(index);throw error;});
    measurements.set(index,pending);
  }
  return measurements.get(index);
}
async function measureImage(src,index,node){
  const img=node||new Image();img.loading='eager';
  // Other character poses also need their decoded resource at the first interaction.
  // Blob URLs share the fetched bytes with the main image even with HTTP caching disabled.
  let objectURL;
  if(!node&&index!==0&&!(index>=2&&index<=5)&&poseMeasurementIndexes.includes(index)){
    const response=await fetch(src);if(!response.ok)throw Error('Could not load character pose');
    objectURL=URL.createObjectURL(await response.blob());
  }
  try{
    if(!img.getAttribute('src'))img.src=objectURL||src;
    await img.decode();
    const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let x0=canvas.width,y0=canvas.height,x1=0,y1=0;
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(pixels[(y*canvas.width+x)*4+3]>32){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    if(x1<x0||y1<y0)throw Error('Empty image');
    bounds.set(index,{x0,y0,x1,y1,width:canvas.width,height:canvas.height});
    if(objectURL)decodedPoses.set(index,{url:objectURL,img});
    return img;
  }catch(error){if(objectURL)URL.revokeObjectURL(objectURL);throw error;}
}
// Keep the responsive intro independent of the stage's essential assets.
async function preloadHero(){if(!image.complete)await new Promise(r=>{image.addEventListener('load',r,{once:true});image.addEventListener('error',r,{once:true});});await measure(image.currentSrc||assets[0],0,image);if(mode==='intro')setPose(0);}
async function preloadRest(){
  await Promise.all(assets.slice(1).map(async(src,i)=>{
    const index=i+1,frame=await measure(index>=2&&index<=5?stageArt(src):src,index);
    if(index>=2&&index<=5&&!runFrames.has(index)){
      frame.className='run-frame';frame.alt='';frame.setAttribute('aria-hidden','true');frame.style.visibility='hidden';
      image.after(frame);runFrames.set(index,frame);
    }
  }));
}
async function preloadIdeaInitial(){
  await Promise.all(cloudNodes.map((node,i)=>measure(stageArt(ideaAssets[i+3]),i+10,node.querySelector('img'))));
  cloudNodes.forEach((node,i)=>{
    const b=bounds.get(i+10),w=b.x1-b.x0+1,h=b.y1-b.y0+1,img=node.querySelector('img');
    node.style.aspectRatio=`${w} / ${h}`;
    img.style.width=`${b.width/w*100}%`;img.style.left=`${-b.x0/w*100}%`;img.style.top=`${-b.y0/w*100}%`;
  });
}
async function preloadIdea(){
  await preloadIdeaInitial();
  await Promise.all(ideaAssets.slice(0,3).map((src,i)=>measure(src,i+7)));
  ideaReady=true;hero.dataset.ideaReady='true';
}
function setPose(index){
  const version=++poseVersion,frame=runFrames.get(index);
  if(index!==0&&image.hasAttribute('srcset')){image.removeAttribute('srcset');image.removeAttribute('sizes');}
  if(index===0&&mode==='intro'&&introSrcset){image.setAttribute('srcset',introSrcset);if(introSizes)image.setAttribute('sizes',introSizes);}
  if(index>=20)hero.dataset.builderFacing='left';else delete hero.dataset.builderFacing;
  if(![7,8,13,14].includes(index))delete hero.dataset.jumpFacing;
  if(index>=2&&index<=5&&!frame)return;
  const measurementIndex=poseMeasurementIndexes[index],source=decodedPoses.get(measurementIndex)?.url||poseAssets[index];
  if(!frame&&image.getAttribute('src')!==source)image.src=source;
  image.dataset.poseIndex=String(index);image.dataset.pose=index<7?String(index+1):['IC-01','IC-02','IC-03','PR-01','PR-02','PR-03','GM-01','GM-02','GM-03','WW-01','WW-02','WW-03','BU-01','BU-02','BU-03','BU-04'][index-7];
  const poseAltZh=['Mercury 抱胸微笑的半身登場','Mercury 插袋待機','Mercury 向前跑步，第一幀','Mercury 向前跑步，第二幀','Mercury 向前跑步，第三幀','Mercury 向前跑步，第四幀','Mercury 跳躍伸手','Mercury 抬頭仰望雲朵','Mercury 起跳伸手抓雲','Mercury 得意地雙手環抱剛抓到的雲朵','Mercury 蹲下看著 AI 小精靈','Mercury 挑眉伸手摸摸小精靈','Mercury 得意地與三隻精靈一起慶祝','Mercury 拋物線跳躍','Mercury 站在按鍵上保持平衡','Mercury 比出勝利手勢','Mercury 背對訪客，張開雙手喚醒故事','Mercury 引導訪客探索故事世界','Mercury 閉眼微笑擁抱故事書','Mercury 觀察積木','Mercury 搬運積木','Mercury 安裝積木','Mercury 滿意拍手慶祝'];
  const poseAltEn=['Mercury smiling with arms folded','Mercury standing with hands in pockets','Mercury running forward, frame one','Mercury running forward, frame two','Mercury running forward, frame three','Mercury running forward, frame four','Mercury jumping with one hand reaching out','Mercury looking up at a cloud','Mercury jumping to catch a cloud','Mercury proudly hugging a captured cloud','Mercury crouching to look at an AI sprite','Mercury raising an eyebrow while greeting an AI sprite','Mercury celebrating with three AI sprites','Mercury jumping along a curved path','Mercury balancing on a game key','Mercury making a victory gesture','Mercury opening both arms to awaken a story','Mercury guiding a visitor through a story world','Mercury smiling with eyes closed while embracing a storybook','Mercury examining building blocks','Mercury carrying a building block','Mercury installing a building block','Mercury clapping with satisfaction'];
  image.alt=(siteLocale==='en'?poseAltEn:poseAltZh)[index]||'Mercury character pose';
  const b=bounds.get(measurementIndex);
  const display=frame||image;
  if(b){const height=b.y1-b.y0+1,size=index>=19?1:index>=16?.9:index>=13?.72:index>=10?.78:1,scale=(index>=19?b.width:b.height)/height*size;display.style.width=`${scale*100}%`;display.style.left=`${(50-(b.x0+b.x1)/2/height*size*100)}%`;display.style.top=`${(1-size-b.y0/height*size)*100}%`;}
  if(frame){
    if(visibleRunFrame&&visibleRunFrame!==frame)visibleRunFrame.style.visibility='hidden';
    frame.style.visibility='visible';image.style.visibility='hidden';visibleRunFrame=frame;
  }else if(visibleRunFrame){
    // The last decoded running frame stays painted while the arrival pose decodes.
    image.decode().then(()=>{
      if(version!==poseVersion)return;
      visibleRunFrame.style.visibility='hidden';visibleRunFrame=null;image.style.visibility='';
    }).catch(()=>{});
  }
  // Running images face right. Mirroring is set only by the travel direction.
}
function stop(preserveBuilder=false){
  pendingSceneAction=null;
  delete hero.dataset.jumpFacing;
  hideArrivalHint();world.reset();if(!preserveBuilder)builder.reset();
  gameSession.reset();
  ideaSequence.reset();
  producerSession.reset();
  ++runToken;clearInterval(frameTimer);clearTimeout(moveTimer);clearTimeout(actionTimer);clearTimeout(zoomTimer);
  track.classList.remove('is-moving','is-jumping');props.forEach(p=>p.classList.remove('is-interacting'));character.style.transform='';
}
function line(text){$('character-line').innerHTML=tx(text);}
var sceneLoaders,prepareStage;
let pendingSceneAction=null;
function ensureScene(i){if(!sceneLoaders)return;const n=sceneLoaders.length;return sceneLoaders[((i%n)+n)%n]();}
function ensureAround(i){ensureScene(i);ensureScene(i+1);}
function renderScene(){
  ensureAround(current);
  const scene=scenes[current];
  hero.dataset.scene=scene.id;
  props.forEach((p,i)=>{p.dataset.active=String(i===current);if(p.tagName==='BUTTON')p.setAttribute('aria-pressed',String(i===current));p.tabIndex=p.tagName==='BUTTON'&&(!mobileQuery.matches||i===current)?0:-1;p.inert=mobileQuery.matches&&i!==current;});
  document.querySelector('.idea-scene-entry').setAttribute('aria-pressed',String(current===0));
  $('detail-title').textContent=scene.name;$('detail-description').textContent=tx(scene.description);$('interaction-label').textContent=tx(scene.action);
  $('scene-position').textContent=`${current+1} / 5`;
  character.setAttribute('aria-label',siteLocale==='en'?`Mercury: ${tx(scene.action)}`:`Mercury：${scene.action}`);
  line(scene.line);layoutProducerFriends();layoutGameBoard();world.layout();builder.layout();
}
const arrivalHints=[
  '點一朵雲，<br>看看會抓到什麼靈感。',
  '小夥伴在等我們。<br>點一位，叫大家下來合作。',
  '準備好了。<br>點一顆按鍵，開始這一關。',
  '故事還在書裡。<br>點一下書本，喚醒世界。',
  '點一下積木，<br>一起把構想搭起來。'
];
function hideArrivalHint(){
  cueAnimations.forEach(a=>a.cancel());cueAnimations=[];
  if(hero.dataset.arrivalHint){delete hero.dataset.arrivalHint;if(mode==='stage')line(scenes[current].line);}
}
function showArrivalHint(){
  if(mode!=='stage'||!arrival.ready||arrival.started)return;
  hideArrivalHint();hero.dataset.arrivalHint=scenes[current].id;line(arrivalHints[current]);
  announce(siteLocale==='en'?`Arrived at ${scenes[current].name}. ${tx(arrivalHints[current]).replace('<br>',' ')}`:`已抵達 ${scenes[current].name}。${arrivalHints[current].replace('<br>','')}`);
  if(reduced())return;
  const selectors=['.idea-cloud img','.producer-sprite-art','.game-key-art','.ww-book-closed img','.builder-loose'];
  document.querySelectorAll(selectors[current]).forEach(node=>cueAnimations.push(node.animate([
    {opacity:.58,filter:'drop-shadow(0 0 4px #db893d66)'},
    {opacity:1,filter:'drop-shadow(0 0 7px #df873dcc) drop-shadow(0 0 14px #e6a65099)',offset:.5},
    {opacity:.58,filter:'drop-shadow(0 0 4px #db893d66)'}
  ],{duration:1100,iterations:Infinity,easing:'ease-in-out'})));
}
function settleScene(token=arrival.version){
  if(mode!=='stage'||!arrival.arrive(current,token))return;
  hero.dataset.navigationState='ready';arrivePose();showArrivalHint();
}
function runSceneAction(target,action){
  if(mode!=='stage')return false;
  if(target!==current){moveTo(target);return false;}
  if(track.classList.contains('is-moving')||!arrival.allows(target)){
    announce('正在前往劇場，抵達後再點圖標開始。');return false;
  }
  const readyKey=scenes[target].id+'Ready';
  if(hero.dataset[readyKey]!=='true'){
    const version=arrival.version;
    if(pendingSceneAction?.version===version)return false;
    const pending={version};pendingSceneAction=pending;
    announce(siteLocale==='en'?'Preparing theatre assets…':'正在準備劇場素材…');
    ensureScene(target).then(()=>{
      if(pendingSceneAction!==pending)return;
      pendingSceneAction=null;
      if(hero.dataset[readyKey]==='true'&&mode==='stage'&&current===target&&arrival.version===version)runSceneAction(target,action);
    });
    return false;
  }
  hideArrivalHint();const result=action();
  if(result===false){if(!arrival.started)showArrivalHint();}else arrival.markStarted();
  return result;
}
function eventScene(event){
  const node=event.target;if(!node?.closest)return null;
  if(node.closest('.idea-cloud'))return 0;
  if(node.closest('.producer-sprite'))return 1;
  if(node.closest('.game-key'))return 2;
  if(node.closest('.ww-book,.ww-element,.ww-card,.ww-controls'))return 3;
  if(node.closest('.builder-pile,.builder-target,.builder-disassemble,.builder-launch'))return 4;
  const prop=node.closest('.prop');if(prop)return scenes.findIndex(s=>s.id===prop.dataset.scene);
  if(mode==='stage'&&node.closest('#character,#interact'))return current;
  return null;
}
document.addEventListener('pointerdown',event=>{const target=eventScene(event);pointerIntent=target===null?null:arrival.capture(target);keyboardIntent=null;},true);
document.addEventListener('pointercancel',()=>{pointerIntent=null;},true);
document.addEventListener('keydown',event=>{
  if(event.key!=='Enter'&&event.key!==' ')return;
  const target=eventScene(event);keyboardIntent=target===null?null:arrival.capture(target);pointerIntent=null;
},true);
document.addEventListener('click',event=>{
  const target=eventScene(event),intent=pointerIntent||keyboardIntent;pointerIntent=null;keyboardIntent=null;
  if(mode!=='stage'||target===null||target<0)return;
  if(track.classList.contains('is-moving')||!arrival.allows(target,intent)){
    event.preventDefault();event.stopImmediatePropagation();
    if(target!==current)moveTo(target);
    else if(!arrival.ready)announce('正在前往劇場，抵達後再點圖標開始。');
    else showArrivalHint();
  }
},true);
function moveTo(next){
  if(mode!=='stage')return;
  const actualPosition=parseFloat(getComputedStyle(track).left)/hero.clientWidth*100;
  stop();position=actualPosition;current=(next+scenes.length)%scenes.length;const navigationToken=arrival.begin(current);hero.dataset.navigationState='moving';renderScene();
  track.style.transition='none';track.style.left=`${position}%`;track.getBoundingClientRect();track.style.transition='';
  const target=mobileQuery.matches?50:14+current*18;
  const travel=Math.abs(target-position);
  const token=runToken;
  if(reduced()||travel<.5){position=target;track.style.left=`${target}%`;settleScene(navigationToken);return;}
  character.style.transform=target<position?'scaleX(-1)':'';
  track.classList.add('is-moving');let frame=0;setPose(2);
  frameTimer=setInterval(()=>{frame=(frame+1)%4;setPose(2+frame);},110);
  track.style.left=`${target}%`;position=target;
  moveTimer=setTimeout(()=>{if(token!==runToken)return;clearInterval(frameTimer);track.classList.remove('is-moving');character.style.transform='';settleScene(navigationToken);},mobileQuery.matches?660:1110);
}
function enter(){
  if(mode==='stage')return;
  if(enter.pending)return;
  $('explore').setAttribute('aria-busy','true');
  const revision=enter.revision;
  const pending=prepareStage().then(()=>{if(revision===enter.revision)enterNow();}).catch(()=>{
    announce(siteLocale==='en'?'Stage assets could not load. Please try again.':'探索舞台素材未能載入，請再試一次。');
  }).finally(()=>{if(enter.pending===pending){enter.pending=null;$('explore').removeAttribute('aria-busy');}});
  enter.pending=pending;
}
function enterNow(){
  if(mode==='stage')return;
  stop();mode='stage';current=0;arrival.begin(0);hero.dataset.navigationState='moving';position=mobileQuery.matches?50:14;
  hero.dataset.mode='stage';$('scene-heading').hidden=false;$('playground').hidden=false;$('scene-controls').hidden=false;$('scene-detail').hidden=false;
  $('intro-copy').inert=true;$('intro-copy').setAttribute('aria-hidden','true');$('hero-title').id='intro-title';hero.setAttribute('aria-label',siteLocale==='en'?'Creative Playground':'創意探索舞台');hero.removeAttribute('aria-labelledby');
  $('intro-nav').classList.remove('active');$('stage-nav').classList.add('active');$('intro-nav').setAttribute('aria-pressed','false');$('stage-nav').setAttribute('aria-pressed','true');
  track.style.left=`${position}%`;setPose(0);renderScene();
  const token=runToken;
  zoomTimer=setTimeout(()=>{
    if(token!==runToken)return;
    if(reduced()){settleScene();announce('探索舞台已開啟。使用上一個、下一個或五個小劇場按鈕探索。');return;}
    // A short, real rightward journey after zoom-out, then four-frame travel on selection.
    const start=mobileQuery.matches?23:7;position=start;track.style.transition='none';track.style.left=`${start}%`;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(token!==runToken||mode!=='stage')return;track.style.transition='';moveTo(0);}));
  },reduced()?0:620);
  $('next').focus({preventScroll:true});
  if(hero.getBoundingClientRect().bottom<80)window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
}
function restart(){
  enter.revision=(enter.revision||0)+1;
  enter.pending=null;$('explore').removeAttribute('aria-busy');
  stop();builder.reset({clearCompleted:true});arrival.reset();delete hero.dataset.navigationState;mode='intro';current=0;position=14;hero.dataset.mode='intro';
    $('scene-heading').hidden=true;$('playground').hidden=true;$('scene-controls').hidden=true;$('scene-detail').hidden=true;friends.hidden=true;gameBoard.hidden=true;world.layout();builder.layout();
  $('intro-copy').inert=false;$('intro-copy').removeAttribute('aria-hidden');if($('intro-title'))$('intro-title').id='hero-title';hero.setAttribute('aria-labelledby','hero-title');hero.removeAttribute('aria-label');
  $('intro-nav').classList.add('active');$('stage-nav').classList.remove('active');$('intro-nav').setAttribute('aria-pressed','true');$('stage-nav').setAttribute('aria-pressed','false');
  track.style.left='';track.style.transition='';character.style.transform='';setPose(0);line(idleLine);character.setAttribute('aria-label',siteLocale==='en'?'Mercury: Come along. I’ll show you the creative stage.':'Mercury：走吧，帶你看看探索舞台。');$('explore').focus({preventScroll:true});announce('已回到人物登場。');
  if(hero.getBoundingClientRect().bottom<80)window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
}
function interact(requestedCloud=1,target=current){
  if(mode!=='stage')return enter();
  return runSceneAction(target,()=>{
  if(current===4)return builder.activate();
  if(current===3)return world.activate();
  if(current===2)return gameReady?gameSession.jump('play'):false;
  if(current===1){if(producerReady)return producerSession.summoned?producerSession.celebrate():producerSession.pet(1);return false;}
  if(current===0){
    if(ideaSequence.phase!=='idle')return false;
    if(!ideaReady){announce('雲朵正在就位，請稍候再點一次。');return false;}
    stop();return ideaSequence.start(requestedCloud);
  }
  stop();track.style.left=`${position}%`;setPose(6);line(scenes[current].reply);props[current].classList.add('is-interacting');track.classList.add('is-jumping');
  announce(scenes[current].reply);const token=runToken;
  actionTimer=setTimeout(()=>{if(token!==runToken)return;track.classList.remove('is-jumping');props[current].classList.remove('is-interacting');setPose(1);},reduced()?900:700);
  });
}
$('explore').addEventListener('click',enter);$('stage-nav').addEventListener('click',enter);$('intro-nav').addEventListener('click',()=>{if(mode==='stage')restart();});$('restart')?.addEventListener('click',restart);
document.querySelector('.wordmark').addEventListener('click',e=>{e.preventDefault();if(mode==='stage')restart();else $('explore').focus({preventScroll:true});});
character.addEventListener('click',()=>{if(mode==='stage'&&current===1&&['petting','summoning'].includes(producerSession.phase))return;mode==='intro'?enter():interact();});
$('interact').addEventListener('click',()=>interact(1));$('previous').addEventListener('click',()=>moveTo(current-1));$('next').addEventListener('click',()=>moveTo(current+1));
props.forEach((p,i)=>p.addEventListener('click',()=>{if(i!==current)moveTo(i);else if(arrival.ready&&!arrival.started)showArrivalHint();}));
cloudNodes.forEach((node,index)=>{
  function selectCloud(event){
    event.stopPropagation();
    if(node.classList.contains('is-held')||ideaSequence.phase!=='idle')return;
    interact(index,0);
  }
  node.addEventListener('click',selectCloud);
  node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();selectCloud(event);}});
});
for(const node of [character,$('explore')]){
  for(const event of ['mouseenter','focus'])node.addEventListener(event,()=>{if(mode==='intro')line('走吧，帶你看看。<br>好奇心，請自備。');});
  for(const event of ['mouseleave','blur'])node.addEventListener(event,()=>{if(mode==='intro')line(idleLine);});
}
hero.addEventListener('keydown',e=>{
  if(mode!=='stage')return;
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();moveTo(e.key==='Home'?0:e.key==='End'?4:current+(e.key==='ArrowLeft'?-1:1));if(!mobileQuery.matches)props[current].focus({preventScroll:true});}
  if(e.key==='Escape')restart();
});
const reduceControl=$('reduce-motion');
if(reduceControl){
  reduceControl.checked=motionQuery.matches;
  reduceControl.addEventListener('change',e=>{userReduced=e.target.checked;updateMotion();});
}
function updateMotion(){document.documentElement.classList.toggle('reduce-motion',reduced());if(reduced()&&mode==='stage'){stop();arrival.begin(current);track.style.left=`${mobileQuery.matches?50:14+current*18}%`;settleScene();}announce(reduced()?'已啟用減少動態，所有場景功能仍可使用。':'已恢復舞台動態。');}
motionQuery.addEventListener('change',()=>{if(reduceControl)reduceControl.checked=reduced();updateMotion();});
mobileQuery.addEventListener('change',()=>{if(mode==='stage'){stop(current===4&&builder.phase==='complete');position=mobileQuery.matches?50:14+current*18;track.style.transition='none';track.style.left=`${position}%`;track.getBoundingClientRect();renderScene();arrival.begin(current);settleScene();track.style.transition='';}});
window.addEventListener('resize',()=>{if(producerSession.phase==='idle')layoutProducerFriends();if(mode==='stage'){if(current===2){gameSession.reset();setPose(1);}if(current===3){world.reset();world.arrive();}if(current===4)builder.resize();layoutGameBoard();world.layout();builder.layout();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='stage'){stop();arrival.begin(current);settleScene();}});
// M3 container lifecycle only: retain the approved theatre presentation and state machines.
document.addEventListener('mercury:reading',event=>{
  if(mode!=='stage')return;
  if(event.detail.open){stop(current===4&&builder.phase==='complete');arrival.begin(current);}
  else settleScene();
});
const ideaSequence=createIdeaSequence({
  onLook(index){
    hero.dataset.ideaPhase='looking';hero.dataset.selectedCloud=String(index+1);
    setPose(7);hero.dataset.jumpFacing=index===0?'left':'right';cloudNodes[index].classList.add('is-selected');
    line('這朵不錯。<br>等我把它抓下來。');announce(`抬頭仰望，選中第 ${index+1} 朵雲。`);
  },
  onJump(index){
    hero.dataset.ideaPhase='jumping';setPose(8);
    const facing=index===0?-1:1;hero.dataset.jumpFacing=facing<0?'left':'right';
    const b=bounds.get(8),h=b.y1-b.y0+1,actor=character.getBoundingClientRect(),cloud=cloudNodes[index].getBoundingClientRect(),stage=hero.getBoundingClientRect();
    // The raised palm in IC-02, measured in original 1254px artwork coordinates.
    const palmX=actor.left+(0.5+facing*(815-(b.x0+b.x1)/2)/h)*actor.width;
    const palmY=actor.top+(230-b.y0)/h*actor.height;
    const dx=Math.max(stage.left+8-actor.left,Math.min(stage.right-8-actor.right,cloud.left+cloud.width/2-palmX));
    track.style.setProperty('--catch-x',`${dx}px`);
    track.style.setProperty('--catch-y',`${Math.max(-160,Math.min(-30,cloud.top+cloud.height/2-palmY))}px`);
    track.classList.add('idea-jumping');
  },
  onCatch(index){
    hero.dataset.ideaPhase='caught';cloudNodes[index].classList.add('is-caught');
    announce(`抓到第 ${index+1} 朵雲，天空剩下兩朵。`);
  },
  onHold(index){
    hero.dataset.ideaPhase='holding';track.classList.remove('idea-jumping');setPose(9);
    const node=cloudNodes[index];node.classList.remove('is-caught','is-selected');node.classList.add('is-held');
    // Move this exact cloud element from sky to arms. No clone or replacement image.
    heldAnchor.append(node);heldAnchor.hidden=false;
    const b=bounds.get(9),h=b.y1-b.y0+1;
    // Gap between the two palms in IC-03, in original artwork coordinates.
    heldAnchor.style.left=`${(0.5+(438-(b.x0+b.x1)/2)/h)*100}%`;
    heldAnchor.style.top=`${(545-b.y0)/h*100}%`;
    heldAnchor.style.width=`${300/h*100}%`;
    node.removeAttribute('role');node.tabIndex=-1;node.setAttribute('aria-hidden','true');
    hugHands.style.cssText=image.style.cssText;hugHands.hidden=false;
    line('抓到了。<br>好點子，要抱緊一點。');announce('落地抱住選中的雲朵，兩秒後歸位。');
  },
  onReset(){
    cloudNodes.forEach(node=>{node.classList.remove('is-selected','is-caught','is-held');node.setAttribute('role','button');node.tabIndex=0;node.removeAttribute('aria-hidden');sky.append(node);});
    heldAnchor.hidden=true;hugHands.hidden=true;track.classList.remove('idea-jumping');
    delete hero.dataset.selectedCloud;hero.dataset.ideaPhase='idle';
    if(mode==='stage'&&current===0){setPose(1);line(scenes[0].line);}
  }
});
function clearProducerEffects(){
  producerOrbits.forEach(a=>a.cancel());producerOrbits=[];reaction.hidden=true;
  friends.classList.remove('is-celebrating');sprites.forEach(s=>{s.classList.remove('is-petted');s.setAttribute('aria-pressed','false');s.style.transform='';});
}
function layoutProducerFriends(){
  const wasHidden=friends.hidden;
  friends.hidden=mode!=='stage'||!producerInitialReady||(mobileQuery.matches&&current!==1);
  if(friends.hidden)return;
  if(wasHidden)friends.style.transition='none';
  // Anchor to Producer's destination, never to Mercury's current travelling position.
  // These dimensions match the stage actor and floor rules in styles.css.
  const phone=mobileQuery.matches,size=phone?170:190,floor=phone?120:106;
  const low=producerSession.summoned||producerSession.phase==='summoning';
  const stage=hero.getBoundingClientRect(),space=props[1].querySelector('.producer-space').getBoundingClientRect();
  const skyWidth=164;
  const left=low?hero.clientWidth*(phone?.5:.32)+size*(phone?.26:.4):space.left-stage.left+space.width/2-skyWidth/2;
  // Ground standby: float 10–30px above Mercury's foot baseline, clear of her face.
  const top=low?hero.clientHeight-floor-(phone?74:78):space.top-stage.top+(phone?22:6);
  friends.dataset.level=low?'ground':'sky';
  friends.style.left=`${left}px`;friends.style.top=`${top}px`;
  friends.style.width=`${Math.min(low?(phone?120:144):skyWidth,hero.clientWidth-left-16)}px`;
  if(wasHidden){friends.getBoundingClientRect();friends.style.transition='';}
}
function arrivePose(){
  if(mode==='stage'&&current===4){builder.arrive();return;}
  if(mode==='stage'&&current===3){world.arrive();return;}
  if(mode==='stage'&&current===1&&producerReady){friends.hidden=false;hero.dataset.producerState='ready';setPose(producerSession.summoned?10:1);$('interaction-label').textContent=tx(producerSession.summoned?'全員協作，開工！':'召集 AI 小夥伴');if(!producerSession.summoned)line('選一位小夥伴，<br>叫大家下來一起合作。');layoutProducerFriends();}
  else {setPose(1);if(mode==='stage'&&current===2){hero.dataset.gameState=gameReady?'ready':'loading';layoutGameBoard();}}
}
function petSprite(index){return runSceneAction(1,()=>producerSession.pet(index));}
sprites.forEach((sprite,index)=>{
  sprite.addEventListener('click',()=>petSprite(index));
  sprite.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&current===1&&producerSession.summoned)petSprite(index);});
  sprite.addEventListener('focus',()=>{if(current===1&&producerSession.summoned)petSprite(index);});
});
const producerSession=createProducerSession({
  summonDuration:()=>reduced()?0:700,
  onSummon(){
    clearProducerEffects();hero.dataset.producerGathered='true';hero.dataset.producerState='summoning';setPose(10);layoutProducerFriends();
    $('interaction-label').textContent=tx('全員協作，開工！');
    line('來吧，集合！<br>一起把好點子做出來。');announce('AI 小夥伴正降下來，準備一起合作。');
  },
  onPet(index,count){
    clearProducerEffects();setPose(11);hero.dataset.producerState='petting';hero.dataset.producerCount=String(count);hero.dataset.producerSelected=String(index);
    const sprite=sprites[index];sprite.classList.add('is-petted');sprite.setAttribute('aria-pressed','true');
    $('producer-speaker').textContent=tx(aiNames[index]);$('producer-phrase').textContent=siteLocale==='en'?`“${tx(aiPhrases[index])}”`:`「${tx(aiPhrases[index])}」`;
    const box=sprite.getBoundingClientRect(),stage=hero.getBoundingClientRect(),actor=character.getBoundingClientRect(),w=Math.min(200,stage.width-32);
    // Original PR-02 palm underside. Same image-space anchor on desktop and phone.
    const b=bounds.get(14),h=b.y1-b.y0+1,size=.78;
    const palmX=actor.left+actor.width*(.5+(740-(b.x0+b.x1)/2)/h*size);
    const palmY=actor.top+actor.height*(1-size+(755-b.y0)/h*size);
    sprite.style.transform=`translate(${palmX-box.left-box.width/2}px,${palmY-4-box.top}px)`;
    hero.dataset.producerPalmX=String(palmX-stage.left);hero.dataset.producerPalmY=String(palmY-stage.top);
    reaction.style.width=`${w}px`;reaction.style.left=`${Math.max(16,Math.min(stage.width-w-16,palmX-stage.left+28))}px`;reaction.style.top=`${actor.top-stage.top-48}px`;reaction.hidden=false;
    announce(siteLocale==='en'?`${tx(aiNames[index])}: ${tx(aiPhrases[index])} Collaborators greeted: ${count}.`:`${aiNames[index]}：${aiPhrases[index]}，已摸過 ${count} 位小夥伴。`);
  },
  onIdle(){clearProducerEffects();hero.dataset.producerCount=String(producerSession.count);delete hero.dataset.producerSelected;arrivePose();},
  onCelebrate(){
    clearProducerEffects();friends.hidden=false;setPose(12);hero.dataset.producerState='celebrating';friends.classList.add('is-celebrating');
    line('各有所長，全員就位。<br>好啦，這一局一起完成！');announce('三位 AI 小夥伴全員協作！');
    if(!reduced()){
      const actor=character.getBoundingClientRect(),cx=actor.left+actor.width/2,cy=actor.top+actor.height*.48;
      sprites.forEach((sprite,i)=>{
        const r=sprite.getBoundingClientRect(),sx=r.left+r.width/2,sy=r.top+r.height/2;
        const frames=[{transform:'translate(0,0)',offset:0}];
        for(let step=0;step<5;step++){const angle=(i/3+step/4)*Math.PI*2;frames.push({transform:`translate(${cx+Math.cos(angle)*actor.width*.68-sx}px,${cy+Math.sin(angle)*actor.height*.35-sy}px)`,offset:.12+step*.18});}
        frames.push({transform:'translate(0,0)',offset:1});producerOrbits.push(sprite.animate(frames,{duration:1800,easing:'ease-in-out'}));
      });
    }
  },
  onReset(){clearProducerEffects();delete hero.dataset.producerGathered;layoutProducerFriends();hero.dataset.producerState='off';hero.dataset.producerCount='0';delete hero.dataset.producerSelected;}
});
function layoutGameBoard(){
  const hidden=gameBoard.hidden;
  gameBoard.hidden=mode!=='stage'||!gameInitialReady||(mobileQuery.matches&&current!==2);
  if(gameBoard.hidden)return;
  const phone=mobileQuery.matches,stage=hero.getBoundingClientRect(),space=props[2].querySelector('.game-space').getBoundingClientRect();
  const active=current===2&&(gameSession.prepared||gameSession.phase==='preparing'),width=active?(phone?260:272):170;
  const left=Math.max(16,Math.min(hero.clientWidth-width-16,space.left-stage.left+space.width/2-width/2));
  gameBoard.dataset.active=String(active);
  if(hidden)gameBoard.style.transition='none';
  gameBoard.style.left=`${left}px`;gameBoard.style.width=`${width}px`;
  gameBoard.style.top=`${active?hero.clientHeight-(phone?120:106)-84:space.top-stage.top+(phone?10:4)}px`;
  if(hidden){gameBoard.getBoundingClientRect();gameBoard.style.transition='';}
}
function clearGameEffects(){
  gameEffects.replaceChildren();gameReaction.querySelector('.game-pause-progress')?.remove();gameEffects.hidden=true;delete gameEffects.dataset.kind;
}
function showGameEffects(key,node){
  clearGameEffects();gameEffects.dataset.kind=key;gameEffects.dataset.reduced=String(reduced());gameEffects.hidden=false;
  const stage=hero.getBoundingClientRect(),button=node.querySelector('.game-key-art').getBoundingClientRect();
  const cx=button.left-stage.left+button.width/2,base=button.top-stage.top;
  function layer(className,x,y){const el=document.createElement('span');el.className=className;el.style.left=x+'px';el.style.top=y+'px';gameEffects.append(el);return el;}
  if(key==='star'){
    if(reduced())return;
    const origin=layer('game-star-burst',cx,base+button.height*.25),scale=mobileQuery.matches?.75:1;
    for(let i=0;i<14;i++){
      const angle=(-166+i*12.6)*Math.PI/180,radius=(72+(i*29)%70)*scale;
      const star=document.createElement('i');star.className='burst-star';star.textContent='★';
      star.style.setProperty('--star-x',Math.cos(angle)*radius+'px');star.style.setProperty('--star-y',Math.sin(angle)*radius-18+'px');
      star.style.setProperty('--star-rotation',((i%2?-1:1)*(80+i*19))+'deg');
      star.style.fontSize=(9+i%4*3)+'px';star.style.animationDelay=(i%3*25)+'ms';
      origin.append(star);
    }
  }else if(key==='play'){
    const actor=character.getBoundingClientRect(),head=actor.top-stage.top+actor.width*.28;
    const gears=layer('game-gears',0,0);
    function gearSVG(count,toothWidth){
      const teeth=Array.from({length:count},(_,i)=>'<rect x="'+(32-toothWidth/2)+'" y="1" width="'+toothWidth+'" height="13" rx="1" transform="rotate('+i*360/count+' 32 32)"/>').join('');
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><g>'+teeth+'<circle cx="32" cy="32" r="22"/><circle class="gear-hole" cx="32" cy="32" r="8"/></g></svg>';
    }
    // 12:8 teeth and 48:32 diameter share one tooth pitch. The pinion turns -1.5x.
    const pair='<span class="game-gear gear-large">'+gearSVG(12,7)+'</span><span class="game-gear gear-small">'+gearSVG(8,10.5)+'</span>';
    gears.innerHTML='<span class="gear-assembly gear-pair-main">'+pair+'</span><span class="gear-assembly gear-pair-upper">'+pair+'</span>';
    const big=gears.querySelector('.gear-pair-main'),small=gears.querySelector('.gear-pair-upper');
    big.style.left=`${Math.max(16,cx-actor.width*.46-24)}px`;
    big.style.top=`${head+actor.width*.19-24}px`;
    small.style.left=`${Math.min(hero.clientWidth-70,cx+actor.width*.13-18.72)}px`;
    small.style.top=`${head-actor.width*.22-18.72}px`;
  }else{
    const x=Math.max(16,Math.min(hero.clientWidth-136,cx-60));
    const progress=layer('game-pause-progress',x,base+button.height+24);
    progress.innerHTML='<span class="game-progress-track"><i></i></span><b>Ⅱ</b><small>PAUSED</small>';
    progress.dataset.reduced=String(reduced());progress.style.left='';progress.style.top='';gameReaction.append(progress);
  }
}

function gameTransform(point,pose){
  const b=bounds.get(pose+6),h=b.y1-b.y0+1,size=.72,raw=pose===13?[156,1176]:pose===14?[598,1202]:[592,1200];
  const w=track.getBoundingClientRect().width;
  const rawFx=w*(.5+(raw[0]-(b.x0+b.x1)/2)/h*size),fy=w*(1-size+(raw[1]-b.y0)/h*size);
  // Mirror the foot anchor with the artwork so a leftward jump lands at the same point.
  const fx=(pose===13||pose===14)&&hero.dataset.jumpFacing==='left'?w-rawFx:rawFx;
  return `translate(${point.x+w/2-fx}px,${point.y+w-fy}px)`;
}
function applyGamePoint(point,pose){gamePosition=point;character.style.transform=gameTransform(point,pose);}
function clearGameMotion(){cancelAnimationFrame(gameFrame);gameMotion.forEach(a=>a.cancel());gameMotion=[];}
function startGameJump(key){return runSceneAction(2,()=>gameSession.jump(key));}
gameKeys.forEach(node=>node.addEventListener('click',()=>startGameJump(node.dataset.key)));
const gameSession=createGameSession({
  prepareDuration:()=>reduced()?0:700,
  onPrepare(){hero.dataset.gameState='preparing';layoutGameBoard();announce('遊戲按鍵就位，準備起跳！');},
  duration:()=>reduced()?0:760,
  onJump(key,from,combo){
    clearGameMotion();clearGameEffects();gameScore.hidden=true;gameReaction.hidden=true;hero.dataset.gameState='jumping';hero.dataset.gameCombo=String(combo);
    gameBoard.dataset.paused='false';
    gameKeys.forEach(n=>{n.classList.remove('is-target');n.setAttribute('aria-pressed','false');});
    const node=gameKeys.find(n=>n.dataset.key===key);node.classList.add('is-target');
    const stage=track.getBoundingClientRect(),button=node.querySelector('.game-key-art').getBoundingClientRect();
    // Contact on the upper surface, not at the bottom rim of the 3D artwork.
    gameTarget={x:button.left+button.width/2-(stage.left+stage.width/2),y:button.top+button.height*.2-stage.bottom};
    const origin={...gamePosition},start=performance.now();setPose(13);
    hero.dataset.jumpFacing=gameTarget.x<origin.x-.5?'left':'right';applyGamePoint(origin,13);
    function frame(now){
      const t=Math.min(1,(now-start)/760);
      applyGamePoint(jumpPoint(origin,gameTarget,t,from?70:105),13);
      if(t<1)gameFrame=requestAnimationFrame(frame);
    }
    if(!reduced())gameFrame=requestAnimationFrame(frame);
  },
  onLand(key,combo,paused){
    cancelAnimationFrame(gameFrame);hero.dataset.gameState='perched';hero.dataset.gameKey=key;
    const pose=key==='star'?15:14;setPose(pose);applyGamePoint(gameTarget,pose);
    gameBoard.dataset.paused=String(paused);
    const node=gameKeys.find(n=>n.dataset.key===key);node.setAttribute('aria-pressed','true');
    const base=gameTransform(gameTarget,pose);
    if(!reduced()){
      gameMotion.push(node.animate([{transform:'translateY(0) scaleY(1)'},{transform:'translateY(6px) scaleY(.88)',offset:.24},{transform:'translateY(-2px) scaleY(1.03)',offset:.64},{transform:'translateY(0) scaleY(1)'}],{duration:360,easing:'ease-out'}));
      gameMotion.push(character.animate([{transform:base},{transform:base+' translateY(6px)',offset:.24},{transform:base+' translateY(-2px)',offset:.64},{transform:base}],{duration:360,easing:'ease-out'}));
    }
    const phrase={play:'故事線啟動！下一關準備。',pause:'先暫停一下，讓我調整節奏。',star:'隱藏彩蛋觸發！'}[key];
    gameReaction.dataset.key=key;$('game-phrase').textContent=siteLocale==='en'?'“'+tx(phrase)+'”':'「'+tx(phrase)+'」';
    $('game-combo').textContent=combo>1?'COMBO ×'+combo:tx('再選一顆，接著連跳');
    const actor=character.getBoundingClientRect(),stage=hero.getBoundingClientRect(),head=actor.top-stage.top+actor.width*.28;
    const phone=mobileQuery.matches,bubbleWidth=phone?(key==='play'?116:180):222;
    let bubbleLeft=actor.right-stage.left-12,bubbleTop=head+12;
    if(phone){if(key==='play'){bubbleLeft=hero.clientWidth-bubbleWidth-16;bubbleTop=head+12;}else{bubbleLeft=key==='pause'?hero.clientWidth-bubbleWidth-16:16;bubbleTop=head+8;}}
    else if(bubbleLeft+bubbleWidth>hero.clientWidth-16)bubbleLeft=actor.left-stage.left-bubbleWidth+12;
    gameReaction.style.width=`${bubbleWidth}px`;
    gameReaction.style.left=`${Math.max(16,Math.min(hero.clientWidth-bubbleWidth-16,bubbleLeft))}px`;
    gameReaction.style.top=`${Math.max(170,bubbleTop)}px`;gameReaction.hidden=false;
    if(key==='star'){
      const r=character.getBoundingClientRect(),h=hero.getBoundingClientRect();
      gameScore.textContent=key==='star'?'+100 PTS':`COMBO ×${combo}`;
      gameScore.style.left=`${Math.max(60,Math.min(hero.clientWidth-80,r.left-h.left+r.width/2))}px`;
      gameScore.style.top=`${Math.max(150,r.top-h.top+r.width*.28-36)}px`;gameScore.hidden=false;
    }
    showGameEffects(key,node);
    announce(`${phrase}${combo>1?'連跳 '+combo+' 次。':''}`);
  },
  onReset(){
    delete hero.dataset.jumpFacing;
    clearGameMotion();clearGameEffects();gamePosition={x:0,y:0};gameTarget=null;character.style.transform='';gameScore.hidden=true;gameReaction.hidden=true;
    gameBoard.dataset.paused='false';hero.dataset.gameState='off';delete hero.dataset.gameKey;delete hero.dataset.gameCombo;
    gameKeys.forEach(n=>{n.classList.remove('is-target');n.setAttribute('aria-pressed','false');});
  }
});
async function preloadGameInitial(){
  await Promise.all(gameKeys.map((node,i)=>measure(stageArt(gameAssets[i+3]),22+i,node.querySelector('img'))));
  gameKeys.forEach((node,i)=>{
    const b=bounds.get(22+i),w=b.x1-b.x0+1,h=b.y1-b.y0+1,img=node.querySelector('img');
    node.style.aspectRatio=`${w}/${h}`;img.style.width=`${b.width/w*100}%`;img.style.left=`${-b.x0/w*100}%`;img.style.top=`${-b.y0/w*100}%`;
  });
  gameInitialReady=true;layoutGameBoard();
}
async function preloadGame(){
  await preloadGameInitial();
  await Promise.all(gameAssets.slice(0,3).map((src,i)=>measure(src,i+19)));
  gameReady=true;hero.dataset.gameReady='true';layoutGameBoard();
  if(mode==='stage'&&current===2&&!track.classList.contains('is-moving'))arrivePose();
}

async function preloadProducerInitial(){
  await Promise.all(sprites.map((node,i)=>measure(stageArt(producerAssets[i+3]),16+i,node.querySelector('img'))));
  sprites.forEach((sprite,i)=>{const b=bounds.get(16+i),w=b.x1-b.x0+1,h=b.y1-b.y0+1,img=sprite.querySelector('img');sprite.style.aspectRatio=`${w}/${h}`;img.style.width=`${b.width/w*100}%`;img.style.left=`${-b.x0/w*100}%`;img.style.top=`${-b.y0/w*100}%`;});
  producerInitialReady=true;layoutProducerFriends();
}
async function preloadProducer(){
  await preloadProducerInitial();
  await Promise.all(producerAssets.slice(0,3).map((src,i)=>measure(src,i+13)));
  producerReady=true;hero.dataset.producerReady='true';layoutProducerFriends();if(mode==='stage'&&current===1&&!track.classList.contains('is-moving'))arrivePose();
}
function requestWorld(){return runSceneAction(3,()=>world.activate());}
const world=createWorldTheatre({hero,track,character,image,bounds,measure,stageArt,setPose,reduced,isStage:()=>mode==='stage',isActive:()=>mode==='stage'&&current===3,requestAction:requestWorld,announce,setAction:text=>$('interaction-label').textContent=text,locale:siteLocale});
const loadWorld=()=>world.preload().catch(()=>{hero.dataset.worldReady='error';announce('World Weaver 素材未能載入，請重新整理。');});

const builder=createBuilderTheatre({hero,track,character,image,bounds,measure,stageArt,setPose,reduced,isStage:()=>mode==='stage',isActive:()=>mode==='stage'&&current===4,requestAction:action=>runSceneAction(4,action),announce,setAction:text=>$('interaction-label').textContent=text,line,locale:siteLocale});
const loadBuilder=()=>builder.preload().catch(()=>{hero.dataset.builderReady='error';announce('Builder 素材未能載入，請重新整理預覽。');});

const loadGame=()=>preloadGame().catch(()=>{hero.dataset.gameReady='error';announce('Game Maker 素材載入失敗，請重新整理。');});
const loadProducer=()=>preloadProducer().catch(()=>{hero.dataset.producerReady='error';announce('Producer 素材未能載入，請重新啟動預覽。');});
preloadHero().catch(()=>{});
const loadIdea=()=>preloadIdea().catch(()=>{hero.dataset.ideaReady='error';announce('Idea Catcher 素材未能載入，請重新啟動預覽服務後再試。');});
// Decode the visible art of all five theatres and the travel animation before entering.
// Full interaction variants are still fetched on arrival and for the next theatre.
const onceMemo=fn=>{let p;return()=>p||(p=fn().catch(error=>{p=null;throw error;}));};
sceneLoaders=[loadIdea,loadProducer,loadGame,loadWorld,loadBuilder].map(onceMemo);
prepareStage=onceMemo(()=>Promise.all([preloadRest(),preloadIdeaInitial(),preloadProducerInitial(),preloadGameInitial(),world.preloadInitial(),builder.preloadInitial()]));
function primeInteraction(){prepareStage().catch(()=>{});}
function warmStage(){setTimeout(()=>{if('requestIdleCallback' in window)requestIdleCallback(primeInteraction,{timeout:2000});else primeInteraction();},1000);}
if(document.readyState==='complete')warmStage();else window.addEventListener('load',warmStage,{once:true});
['explore','stage-nav','character'].forEach(id=>{const n=$(id);n?.addEventListener('pointerenter',primeInteraction,{once:true,passive:true});n?.addEventListener('focus',primeInteraction,{once:true});});
onSiteLanguage(next=>{
  siteLocale=next;
  delete hero.dataset.englishFallback;
  if(mode==='stage')hero.setAttribute('aria-label',siteLocale==='en'?'Creative Playground':'創意探索舞台');
  const scene=scenes[current];
  $('detail-description').textContent=tx(scene.description);
  $('interaction-label').textContent=tx(scene.action);
  character.setAttribute('aria-label',siteLocale==='en'?'Mercury: '+tx(scene.action):'Mercury：'+scene.action);
  const poseIndex=Number(image.dataset.poseIndex||0);
  const poseAltZh=['Mercury 抱胸微笑的半身登場','Mercury 插袋待機','Mercury 向前跑步，第一幀','Mercury 向前跑步，第二幀','Mercury 向前跑步，第三幀','Mercury 向前跑步，第四幀','Mercury 跳躍伸手','Mercury 抬頭仰望雲朵','Mercury 起跳伸手抓雲','Mercury 得意地雙手環抱剛抓到的雲朵','Mercury 蹲下看著 AI 小精靈','Mercury 挑眉伸手摸摸小精靈','Mercury 得意地與三隻精靈一起慶祝','Mercury 拋物線跳躍','Mercury 站在按鍵上保持平衡','Mercury 比出勝利手勢','Mercury 背對訪客，張開雙手喚醒故事','Mercury 引導訪客探索故事世界','Mercury 閉眼微笑擁抱故事書','Mercury 觀察積木','Mercury 搬運積木','Mercury 安裝積木','Mercury 滿意拍手慶祝'];
  const poseAltEn=['Mercury smiling with arms folded','Mercury standing with hands in pockets','Mercury running forward, frame one','Mercury running forward, frame two','Mercury running forward, frame three','Mercury running forward, frame four','Mercury jumping with one hand reaching out','Mercury looking up at a cloud','Mercury jumping to catch a cloud','Mercury proudly hugging a captured cloud','Mercury crouching to look at an AI sprite','Mercury raising an eyebrow while greeting an AI sprite','Mercury celebrating with three AI sprites','Mercury jumping along a curved path','Mercury balancing on a game key','Mercury making a victory gesture','Mercury opening both arms to awaken a story','Mercury guiding a visitor through a story world','Mercury smiling with eyes closed while embracing a storybook','Mercury examining building blocks','Mercury carrying a building block','Mercury installing a building block','Mercury clapping with satisfaction'];
  image.alt=(siteLocale==='en'?poseAltEn:poseAltZh)[poseIndex]||'Mercury character pose';
  if(mode==='intro'){line(idleLine);character.setAttribute('aria-label',siteLocale==='en'?'Mercury: Come along. I’ll show you the creative stage.':'Mercury：走吧，帶你看看探索舞台。');}
  else{
    line(scene.line);
    if(current===1&&producerReady&&!reaction.hidden){const selected=Number(hero.dataset.producerSelected||0);$('producer-speaker').textContent=tx(aiNames[selected]);$('producer-phrase').textContent=siteLocale==='en'?'“'+tx(aiPhrases[selected])+'”':'「'+tx(aiPhrases[selected])+'」';}
    if(current===2&&!gameReaction.hidden){const key=gameReaction.dataset.key,phrases={play:'故事線啟動！下一關準備。',pause:'先暫停一下，讓我調整節奏。',star:'隱藏彩蛋觸發！'},combo=Number(hero.dataset.gameCombo||1);$('game-phrase').textContent=siteLocale==='en'?'“'+tx(phrases[key])+'”':'「'+tx(phrases[key])+'」';$('game-combo').textContent=combo>1?'COMBO ×'+combo:tx('再選一顆，接著連跳');}
  }
  world.setLanguage(next);builder.setLanguage(next);
  $('status').textContent='';
});
character.setAttribute('aria-label',siteLocale==='en'?'Mercury: Come along. I’ll show you the creative stage.':'Mercury：走吧，帶你看看探索舞台。');
updateMotion();
initTypographyMotion();
document.dispatchEvent(new Event('mercury:stage-ready'));

