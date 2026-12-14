import {preferredLanguage,onSiteLanguage} from './site-language.js';

export function initEmailCopy(){
  const button=document.querySelector('[data-copy-email]');
  if(!button)return;
  const email=button.dataset.copyEmail,note=document.getElementById('sf-email-feedback'),manual=document.getElementById('sf-email-manual');
  const originalNote=note.innerHTML;
  let timer,busy=false;
  const english=()=>preferredLanguage()==='en';
  function restore(){
    clearTimeout(timer);note.innerHTML=originalNote;
    const isEn=english();
    note.querySelectorAll('.sf-i18n-zh').forEach(n=>{n.hidden=isEn;});
    note.querySelectorAll('.sf-i18n-en').forEach(n=>{n.hidden=!isEn;});
    note.style.minHeight='';manual.hidden=true;
  }
  function feedback(message){note.style.minHeight=note.getBoundingClientRect().height+'px';note.textContent=message;}
  function legacyCopy(){
    const input=document.createElement('textarea');
    input.value=email;input.readOnly=true;input.tabIndex=-1;input.setAttribute('aria-hidden','true');
    Object.assign(input.style,{position:'fixed',left:'-9999px',top:'0',fontSize:'16px'});
    document.body.append(input);
    const active=document.activeElement,selection=document.getSelection(),ranges=selection?[...Array(selection.rangeCount)].map((_,i)=>selection.getRangeAt(i).cloneRange()):[];
    try{input.focus({preventScroll:true});input.select();input.setSelectionRange(0,email.length);return document.execCommand('copy');}
    catch{return false;}
    finally{input.remove();if(selection){selection.removeAllRanges();for(const range of ranges)selection.addRange(range);}active?.focus({preventScroll:true});}
  }
  button.addEventListener('click',async()=>{
    if(busy)return;busy=true;clearTimeout(timer);manual.hidden=true;
    try{
      let copied=false;
      if(globalThis.isSecureContext&&navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(email);copied=true;}catch{}}
      if(!copied)copied=legacyCopy();
      if(copied){feedback(english()?'Email copied!':'已複製信箱！');timer=setTimeout(restore,2500);}
      else{feedback(english()?'Select the address below and copy it manually.':'請選取下方信箱，手動複製。');manual.hidden=false;manual.focus({preventScroll:true});manual.select();manual.setSelectionRange(0,email.length);}
    }finally{busy=false;}
  });
  onSiteLanguage(restore);
}
