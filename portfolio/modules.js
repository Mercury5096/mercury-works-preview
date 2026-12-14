// Special interactions are explicit allowlisted imports, never arbitrary config URLs.
import {bindPhotoCollections} from './photo-collections.js';
import {bindInteractiveEmbeds} from './interactive-embeds.js';
import {bindPhotoStacks} from './photo-stack.js';
import {bindStackFans} from './stack-fan.js';
import {bindEvidenceGalleries} from './evidence-gallery.js';
import {bindEvidenceLightbox} from './evidence-lightbox.js';
import {bindProjectArchive} from './project-archive.js';
const extensions=new Map();
export function registerExtension(id,loader){if(extensions.has(id))throw Error('Duplicate extension');extensions.set(id,loader);}
export function bindMedia(root,c){
  const disposeCollections=bindPhotoCollections(root,c);
  const disposeInteractives=bindInteractiveEmbeds(root,c);
  const disposeStacks=bindPhotoStacks(root,c);
  const disposeFans=bindStackFans(root,c);
  const disposeEvidence=bindEvidenceGalleries(root,c),disposeEvidenceLightbox=bindEvidenceLightbox(root,c),archiveCtrl=bindProjectArchive(root);
  let lightbox=null,previous=null;const controllers=[],players=[];
  function close(){if(!lightbox)return;lightbox.close();lightbox.remove();lightbox=null;previous?.focus({preventScroll:true});}
  const en=document.documentElement.lang.startsWith('en');
  function onClick(event){
    const image=event.target.closest('[data-lightbox]');
    if(image){const a=c.assets.find(a=>a.id===image.dataset.lightbox);if(!a)return;previous=image;lightbox=document.createElement('dialog');lightbox.className='pf-lightbox';const button=document.createElement('button');button.type='button';button.textContent=en?'Close image':'關閉放大圖片';button.addEventListener('click',close);const img=document.createElement('img');img.src=a.full;img.alt=a.alt;img.style.maxWidth=`${a.width*1.25}px`;lightbox.append(button,img);document.body.append(lightbox);lightbox.addEventListener('cancel',e=>{e.preventDefault();close();});lightbox.showModal();button.focus();return;}
    const play=event.target.closest('[data-play]');if(play){const v=(c.videos||[]).find(v=>v.id===play.dataset.play);if(!v||!/^[-\w]{11}$/.test(v.youtubeId))return;if(v.screening){players.forEach(([old,button])=>{old.src='about:blank';old.replaceWith(button);});players.length=0;}const frame=document.createElement('iframe');frame.src=`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1`;frame.title=v.title;frame.allow='autoplay; encrypted-media; picture-in-picture';frame.allowFullscreen=true;play.replaceWith(frame);players.push([frame,play]);if(v.screening){frame.referrerPolicy='strict-origin-when-cross-origin';frame.tabIndex=0;frame.focus({preventScroll:true});}}
  }
  root.addEventListener('click',onClick);
  let disposed=false;
  if(c.extension&&extensions.has(c.extension))extensions.get(c.extension)().then(module=>{if(!disposed)controllers.push(module.mount(root.querySelector('[data-extension-host]'),c));});
  return ()=>{archiveCtrl.dispose();disposeCollections();disposeInteractives();disposeStacks();disposeEvidenceLightbox();disposeEvidence();disposeFans();disposed=true;close();root.removeEventListener('click',onClick);players.forEach(([frame,button])=>{frame.src='about:blank';frame.replaceWith(button);});controllers.forEach(cleanup=>cleanup?.());};
}
