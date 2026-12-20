// Presentation only: no scene state, character geometry or prop animations.
export function initTypographyMotion(){
  const hero=document.getElementById('hero'),intro=hero.querySelector('.hero-intro');
  const heading=document.getElementById('scene-heading'),sign=heading.querySelector('h2 em');
  const footer=document.getElementById('contact'),contactTitle=footer?.querySelector('.sf-title');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let introVisible=false,headingVisible=false,contactVisible=false,lit=false;
  const reduced=()=>media.matches||document.documentElement.classList.contains('reduce-motion');
  function sync(){
    const stage=hero.dataset.mode==='stage',active=!document.hidden&&!reduced();
    intro.classList.toggle('type-motion-running',!stage&&introVisible&&active);
    heading.classList.toggle('type-motion-running',stage&&headingVisible&&active);
    footer?.classList.toggle('type-motion-running',contactVisible&&active);
    if(stage&&headingVisible&&!document.hidden&&!lit){
      lit=true;sign.classList.add('type-sign-lit');
    }
    sign.classList.toggle('type-sign-ignition',lit&&!reduced());
  }
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries){if(entry.target===intro)introVisible=entry.isIntersecting;else if(entry.target===heading)headingVisible=entry.isIntersecting;else contactVisible=entry.isIntersecting;}
    sync();
  });
  [intro,heading].forEach(n=>visibility.observe(n));
  if(contactTitle)visibility.observe(contactTitle);
  const mode=new MutationObserver(sync);mode.observe(hero,{attributes:true,attributeFilter:['data-mode']});
  const preference=new MutationObserver(sync);preference.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
}
