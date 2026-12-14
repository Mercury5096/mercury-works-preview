// Six stable centers in the existing SVG coordinate system; never resize the layout.
const centers=[[69.67,45],[110.33,45],[130.67,80],[110.33,115],[69.67,115],[49.33,80]];
export function bindGemDock(section){
  if(!section)return {enable(){},dispose(){}};
  const svg=section.querySelector('.gf-gem'),pieces=[...section.querySelectorAll('[data-gem-piece]')],media=matchMedia('(prefers-reduced-motion: reduce)');let enabled=false,frame=0,pending=null;
  const reset=()=>{if(frame)cancelAnimationFrame(frame);frame=0;pending=null;pieces.forEach(p=>{p.style.removeProperty('--dock-scale');p.style.removeProperty('--dock-x');p.style.removeProperty('--dock-y');delete p.dataset.dockNearest;});};
  function apply(x,y){
    if(!enabled||section.dataset.gemPhase!=='ready')return;
    const distances=centers.map(([cx,cy])=>Math.hypot(cx-x,cy-y)),nearest=distances.indexOf(Math.min(...distances)),reduce=media.matches||document.documentElement.classList.contains('reduce-motion');
    pieces.forEach((piece,i)=>{const weight=Math.max(0,1-distances[i]/72),[cx,cy]=centers[i],length=Math.hypot(cx-90,cy-80);piece.style.setProperty('--dock-scale',reduce?'1':String(1+.13*weight));piece.style.setProperty('--dock-x',reduce?'0px':`${(cx-90)/length*6*weight}px`);piece.style.setProperty('--dock-y',reduce?'0px':`${(cy-80)/length*6*weight}px`);piece.dataset.dockNearest=String(i===nearest&&distances[i]<72);});
  }
  function move(event){if(event.pointerType==='touch')return;pending={x:event.clientX,y:event.clientY};if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!enabled)return;const matrix=svg.getScreenCTM();if(!matrix)return;const p=new DOMPoint(pending.x,pending.y).matrixTransform(matrix.inverse());apply(p.x,p.y);});}
  function control(event){const node=event.target.closest('[data-gem-unit]');if(node&&section.contains(node)){const i=Number(node.dataset.gemUnit.slice(1))-1;apply(...centers[i]);}}
  function preference(){reset();}
  svg.addEventListener('pointermove',move);svg.addEventListener('pointerleave',reset);section.querySelector('.gf-labels').addEventListener('pointerover',control);section.querySelector('.gf-labels').addEventListener('pointerleave',reset);section.addEventListener('focusin',control);section.addEventListener('focusout',reset);section.addEventListener('click',control);media.addEventListener('change',preference);
  return {enable(value){enabled=value;section.classList.toggle('mw-gem-dock',value);if(!value)reset();},dispose(){enabled=false;if(frame)cancelAnimationFrame(frame);reset();section.classList.remove('mw-gem-dock');svg.removeEventListener('pointermove',move);svg.removeEventListener('pointerleave',reset);section.querySelector('.gf-labels').removeEventListener('pointerover',control);section.querySelector('.gf-labels').removeEventListener('pointerleave',reset);section.removeEventListener('focusin',control);section.removeEventListener('focusout',reset);section.removeEventListener('click',control);media.removeEventListener('change',preference);}};
}
