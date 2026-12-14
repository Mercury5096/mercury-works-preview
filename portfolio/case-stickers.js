// Publishing & Content artwork, separate from historical case evidence.
export function bindCaseStickers(root,c){
  if(c.stickerUnit||c.id!=='MW-001'||!c.review)return {dispose(){}};
  const header=root.querySelector('.pf-case-header'),meta=header?.querySelector('.pf-meta')||root.querySelector('.pf-meta');
  if(!header||!meta)return {dispose(){}};
  const desktop=matchMedia('(min-width:1024px)');
  const base=document.querySelector('meta[name="mercury-base"]')?.content||'/';
  let host=null,disposed=false,generation=0;
  // Reach beside the review notice without growing the header.
  function place(){if(host)host.style.height=`${Math.max(0,meta.offsetTop+50)}px`;}
  const resize=new ResizeObserver(place);
  function unmount(){generation++;resize.disconnect();host?.remove();host=null;}
  function sync(){
    if(disposed)return;
    if(!desktop.matches){unmount();return;}
    if(host)return;
    host=document.createElement('div');host.className='mw-case-stickers';host.setAttribute('aria-hidden','true');
    const current=++generation,img=new Image();
    img.alt='';img.width=1254;img.height=1254;img.decoding='async';img.draggable=false;
    img.src=`${base}assets/case-decoration/MW-001/U1-Publishing%20%26%20Content.webp`;
    host.append(img);header.append(host);place();resize.observe(header);
    img.decode().then(()=>{if(!disposed&&current===generation)img.classList.add('is-active');}).catch(()=>{if(current===generation)unmount();});
  }
  desktop.addEventListener('change',sync);sync();
  return {dispose(){disposed=true;unmount();desktop.removeEventListener('change',sync);}};
}
